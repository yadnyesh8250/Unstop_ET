import db from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { processDocumentIngestion } from '../services/ingestionService.js';
import redisClient from '../config/redis.js';

// Versioning and archiving MySQL helper
async function registerFileInDb(documentId, filename, mimetype, size, filepath, userId) {
  // 1. Get max version
  const [[{ maxVer }]] = await db.query(
    'SELECT MAX(version) as maxVer FROM file_metadata WHERE filename = ?',
    [filename]
  );
  const version = maxVer ? maxVer + 1 : 1;

  // 2. Archive previous versions
  if (maxVer) {
    await db.query(
      "UPDATE file_metadata SET status = 'Archived' WHERE filename = ?",
      [filename]
    );
  }

  // 3. Insert new metadata
  await db.query(
    'INSERT INTO file_metadata (id, filename, mime_type, size_bytes, s3_path, uploaded_by, version, status, nodes_added, relations_added) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)',
    [documentId, filename, mimetype, size, filepath, userId, version, 'Grounded']
  );

  // 4. Update Redis cache invalidation timestamp
  try {
    if (!redisClient.isOpen) await redisClient.connect();
    await redisClient.set('global:last_upload_time', Date.now().toString());
  } catch (err) {
    console.warn('Redis cache invalidation skip:', err.message);
  }

  return version;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function uploadDocument(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded.'
    });
  }

  const { filename, mimetype, size, path: tempPath } = req.file;
  const userId = req.user ? req.user.id : null;

  try {
    const documentId = uuidv4();
    
    // Register metadata and manage version lifecycle
    const version = await registerFileInDb(documentId, filename, mimetype, size, tempPath, userId);

    // Trigger the real parsing pipeline (OCR -> Chunk -> Embedding -> Graph RAG)
    await processDocumentIngestion(documentId, filename, tempPath, mimetype);
    
    // Fetch newly calculated evolution counts
    const [[evolution]] = await db.query('SELECT nodes_added, relations_added FROM file_metadata WHERE id = ?', [documentId]);

    return res.status(201).json({
      success: true,
      message: 'Document uploaded and registered successfully.',
      data: {
        id: documentId,
        filename,
        mimeType: mimetype,
        sizeBytes: size,
        status: 'Processed',
        version,
        nodesAdded: evolution?.nodes_added || 0,
        relationsAdded: evolution?.relations_added || 0,
        uploadedBy: userId,
        createdAt: new Date()
      }
    });
  } catch (error) {
    console.error('Document upload database error:', error);
    
    // Clean up uploaded file if DB insert fails
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    
    return res.status(500).json({
      success: false,
      message: 'Internal server error saving document metadata.'
    });
  }
}

export async function listDocuments(req, res) {
  try {
    const [documents] = await db.query(`
      SELECT f.*, u.username as uploaded_by_username 
      FROM file_metadata f 
      LEFT JOIN users u ON f.uploaded_by = u.id 
      ORDER BY f.created_at DESC
    `);
    
    return res.status(200).json({
      success: true,
      data: documents.map(doc => ({
        id: doc.id,
        filename: doc.filename,
        mimeType: doc.mime_type,
        sizeBytes: doc.size_bytes,
        version: doc.version,
        status: doc.status,
        nodesAdded: doc.nodes_added,
        relationsAdded: doc.relations_added,
        uploadedBy: doc.uploaded_by_username || 'System',
        createdAt: doc.created_at
      }))
    });
  } catch (error) {
    console.error('List documents error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error listing documents.'
    });
  }
}

export async function getDocument(req, res) {
  const { id } = req.params;

  try {
    const [documents] = await db.query(`
      SELECT f.*, u.username as uploaded_by_username 
      FROM file_metadata f 
      LEFT JOIN users u ON f.uploaded_by = u.id 
      WHERE f.id = ?
    `, [id]);

    if (documents.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.'
      });
    }

    const doc = documents[0];
    return res.status(200).json({
      success: true,
      data: {
        id: doc.id,
        filename: doc.filename,
        mimeType: doc.mime_type,
        sizeBytes: doc.size_bytes,
        uploadedBy: doc.uploaded_by_username || 'System',
        createdAt: doc.created_at
      }
    });
  } catch (error) {
    console.error('Get document error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error retrieving document.'
    });
  }
}

export async function downloadDocument(req, res) {
  const { id } = req.params;

  try {
    const [documents] = await db.query('SELECT * FROM file_metadata WHERE id = ?', [id]);
    if (documents.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.'
      });
    }

    const doc = documents[0];
    const filePath = path.resolve(doc.s3_path);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Physical document file not found on disk.'
      });
    }

    return res.download(filePath, doc.filename);
  } catch (error) {
    console.error('Download document error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error downloading document.'
    });
  }
}

export async function ingestDemoDocument(req, res) {
  const { filename } = req.body;
  const userId = req.user ? req.user.id : null;

  if (!filename) {
    return res.status(400).json({
      success: false,
      message: 'Demo filename is required.'
    });
  }

  // Prevent directory traversal attacks by validating filename
  const validFiles = ['pump_manual.txt', 'inspection_report.txt', 'maintenance_log.txt', 'incident_report.txt', 'sop_hot_work.txt'];
  if (!validFiles.includes(filename)) {
    return res.status(400).json({
      success: false,
      message: 'Unauthorized or invalid demo file requested.'
    });
  }

  const demoPath = path.resolve(__dirname, '../../../demo', filename);
  if (!fs.existsSync(demoPath)) {
    return res.status(404).json({
      success: false,
      message: `Demo file "${filename}" not found in demo folder.`
    });
  }

  try {
    const documentId = uuidv4();
    const destinationName = `${Date.now()}-demo-${filename}`;
    const destinationPath = path.resolve(__dirname, '../../uploads', destinationName);

    // Copy file to uploads
    fs.copyFileSync(demoPath, destinationPath);
    const stats = fs.statSync(destinationPath);

    // Save to DB and manage version lifecycle
    const version = await registerFileInDb(documentId, filename, 'text/plain', stats.size, destinationPath, userId);

    // Trigger the real parsing pipeline
    await processDocumentIngestion(documentId, filename, destinationPath, 'text/plain');

    // Fetch newly calculated evolution counts
    const [[evolution]] = await db.query('SELECT nodes_added, relations_added FROM file_metadata WHERE id = ?', [documentId]);

    return res.status(201).json({
      success: true,
      message: 'Demo file successfully loaded and processed.',
      data: {
        id: documentId,
        filename,
        mimeType: 'text/plain',
        sizeBytes: stats.size,
        status: 'Processed',
        version,
        nodesAdded: evolution?.nodes_added || 0,
        relationsAdded: evolution?.relations_added || 0,
        uploadedBy: userId,
        createdAt: new Date()
      }
    });
  } catch (error) {
    console.error('Demo ingestion error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error ingesting demo file.'
    });
  }
}

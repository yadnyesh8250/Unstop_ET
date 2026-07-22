import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { uploadDocument, listDocuments, getDocument, downloadDocument, ingestDemoDocument } from '../controllers/documentController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage engine configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});

// File filter (accepting only technical PDFs, text files, and spreadsheets)
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.txt', '.xlsx', '.xls', '.csv', '.png', '.jpg', '.jpeg'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Security Restriction: File extension "${ext}" is not supported.`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max limit
});

const router = express.Router();

// Routes
router.post('/upload', authenticateToken, upload.single('file'), uploadDocument);
router.post('/ingest-demo', authenticateToken, ingestDemoDocument);
router.get('/', authenticateToken, listDocuments);
router.get('/:id', authenticateToken, getDocument);
router.get('/:id/download', authenticateToken, downloadDocument);

export default router;

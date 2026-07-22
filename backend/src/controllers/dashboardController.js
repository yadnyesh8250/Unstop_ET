import db from '../config/db.js';
import os from 'os';

export async function getDashboardStats(req, res) {
  try {
    // 1. Get total users count
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) as totalUsers FROM users');

    // 2. Get total documents count
    const [[{ totalDocuments }]] = await db.query('SELECT COUNT(*) as totalDocuments FROM file_metadata');

    // 3. Get user role distribution
    const [roleDistribution] = await db.query(`
      SELECT role, COUNT(*) as count 
      FROM users 
      GROUP BY role
    `);

    // 4. Get documents by mime type
    const [typeDistribution] = await db.query(`
      SELECT mime_type as type, COUNT(*) as count 
      FROM file_metadata 
      GROUP BY mime_type
    `);

    // 5. Get recent upload activity (last 5 uploads)
    const [recentUploads] = await db.query(`
      SELECT f.id, f.filename, f.mime_type, f.size_bytes, f.created_at, u.username as uploader
      FROM file_metadata f
      LEFT JOIN users u ON f.uploaded_by = u.id
      ORDER BY f.created_at DESC
      LIMIT 5
    `);

    // 6. Gather host metrics
    const systemMetrics = {
      uptimeSeconds: Math.floor(os.uptime()),
      freeMemoryBytes: os.freemem(),
      totalMemoryBytes: os.totalmem(),
      cpuUsagePercent: Math.round((1 - os.freemem() / os.totalmem()) * 100)
    };

    return res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          distribution: roleDistribution
        },
        documents: {
          total: totalDocuments,
          distribution: typeDistribution,
          recent: recentUploads.map(upload => ({
            id: upload.id,
            filename: upload.filename,
            mimeType: upload.mime_type,
            sizeBytes: upload.size_bytes,
            uploadedBy: upload.uploader || 'System',
            createdAt: upload.created_at
          }))
        },
        system: systemMetrics
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error fetching dashboard statistics.'
    });
  }
}

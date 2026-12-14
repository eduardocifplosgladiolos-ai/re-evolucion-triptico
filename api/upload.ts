import type { VercelRequest, VercelResponse } from '@vercel/node';
import { put } from '@vercel/blob';
import { requireAdmin } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(503).json({
      error:
        'Vercel Blob no configurado. Añade Vercel Blob (BLOB_READ_WRITE_TOKEN) en el almacenamiento del proyecto.',
    });
  }

  const { filename, contentType, dataBase64, folder } = (req.body || {}) as {
    filename?: string;
    contentType?: string;
    dataBase64?: string;
    folder?: string;
  };

  if (!filename || !dataBase64) {
    return res.status(400).json({ error: 'Falta el archivo o su nombre.' });
  }

  const safeFolder = (folder || 'media').replace(/[^a-zA-Z0-9_-]/g, '');
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const buffer = Buffer.from(dataBase64, 'base64');

  const blob = await put(`re-evolucion/${safeFolder}/${Date.now()}-${safeName}`, buffer, {
    access: 'public',
    contentType: contentType || 'application/octet-stream',
  });

  return res.status(200).json({
    ok: true,
    url: blob.url,
    pathname: blob.pathname,
  });
}

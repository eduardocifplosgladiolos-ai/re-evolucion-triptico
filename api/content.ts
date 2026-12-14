import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema } from './_lib/db.js';
import { requireAdmin } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = await ensureSchema();

  if (req.method === 'GET') {
    if (!sql) {
      return res.status(200).json({ content: null, source: 'defaults' });
    }
    const rows = (await sql`
      SELECT data, updated_at, updated_by
      FROM triptych_content
      WHERE id = 'main'
      LIMIT 1
    `) as Array<{ data: unknown; updated_at: string; updated_by: string | null }>;

    if (rows.length === 0) {
      return res.status(200).json({ content: null, source: 'defaults' });
    }
    return res.status(200).json({
      content: rows[0].data,
      updatedAt: rows[0].updated_at,
      updatedBy: rows[0].updated_by,
      source: 'database',
    });
  }

  if (req.method === 'PUT') {
    const admin = requireAdmin(req, res);
    if (!admin) return;

    if (!sql) {
      return res.status(503).json({
        error:
          'Base de datos no conectada. Añade Neon Postgres (DATABASE_URL) en el proyecto de Vercel.',
      });
    }

    const { content } = (req.body || {}) as { content?: unknown };
    if (!content || typeof content !== 'object') {
      return res.status(400).json({ error: 'Payload de contenido inválido.' });
    }

    await sql`
      INSERT INTO triptych_content (id, data, updated_by, updated_at)
      VALUES ('main', ${JSON.stringify(content)}::jsonb, ${admin.username}, NOW())
      ON CONFLICT (id)
      DO UPDATE SET
        data = ${JSON.stringify(content)}::jsonb,
        updated_by = ${admin.username},
        updated_at = NOW()
    `;

    return res.status(200).json({ ok: true, updatedBy: admin.username });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}

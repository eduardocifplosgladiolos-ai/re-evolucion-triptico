import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema } from './_lib/db.js';
import { requireAdmin } from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = await ensureSchema();

  if (req.method === 'GET') {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const isPublicOpinionFeed = category === 'opinion' && req.query.public === '1';

    if (!isPublicOpinionFeed) {
      const admin = requireAdmin(req, res);
      if (!admin) return;
    }

    if (!sql) {
      return res.status(200).json({ submissions: [], source: 'memory' });
    }

    const rows = category
      ? await sql`
          SELECT id, category, author, target, content, attachment_url, created_at
          FROM student_submissions
          WHERE category = ${category}
          ORDER BY created_at DESC
          LIMIT 200
        `
      : await sql`
          SELECT id, category, author, target, content, attachment_url, created_at
          FROM student_submissions
          ORDER BY created_at DESC
          LIMIT 200
        `;

    return res.status(200).json({ submissions: rows, source: 'database' });
  }

  if (req.method === 'POST') {
    const { category, author, target, content, attachmentUrl } = (req.body || {}) as {
      category?: string;
      author?: string;
      target?: string;
      content?: string;
      attachmentUrl?: string;
    };

    if (!category || !content?.trim()) {
      return res.status(400).json({ error: 'Faltan datos obligatorios.' });
    }

    const id = crypto.randomUUID();
    if (!sql) {
      return res.status(201).json({
        ok: true,
        stored: 'local-only',
        submission: {
          id,
          category,
          author: author?.trim() || 'Anónimo',
          target: target || null,
          content: content.trim(),
          attachment_url: attachmentUrl || null,
          created_at: new Date().toISOString(),
        },
      });
    }

    await sql`
      INSERT INTO student_submissions (id, category, author, target, content, attachment_url)
      VALUES (
        ${id},
        ${category},
        ${author?.trim() || 'Anónimo'},
        ${target || null},
        ${content.trim()},
        ${attachmentUrl || null}
      )
    `;

    return res.status(201).json({ ok: true, id, stored: 'database' });
  }

  if (req.method === 'DELETE') {
    const admin = requireAdmin(req, res);
    if (!admin) return;

    const id = typeof req.query.id === 'string' ? req.query.id : undefined;
    if (!id) {
      return res.status(400).json({ error: 'Falta el id del envío.' });
    }
    if (!sql) {
      return res.status(503).json({ error: 'Base de datos no conectada.' });
    }

    await sql`DELETE FROM student_submissions WHERE id = ${id}`;
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}

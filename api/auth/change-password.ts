import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema } from '../_lib/db.js';
import { hashPassword, requireAdmin, verifyPassword } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const admin = requireAdmin(req, res);
  if (!admin) return;

  const { currentPassword, newPassword } = (req.body || {}) as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Completa la contraseña actual y la nueva.' });
  }
  if (newPassword.length < 4) {
    return res.status(400).json({
      error: 'La nueva contraseña debe tener al menos 4 caracteres.',
    });
  }

  const sql = await ensureSchema();
  if (!sql) {
    return res.status(503).json({
      error:
        'Para cambiar y guardar la nueva contraseña necesitas conectar Neon Postgres (DATABASE_URL) en Vercel → Storage.',
    });
  }

  const rows = (await sql`
    SELECT password_hash
    FROM admin_users
    WHERE username = ${admin.username}
    LIMIT 1
  `) as Array<{ password_hash: string }>;

  let currentValid = false;
  if (rows.length > 0) {
    currentValid = verifyPassword(currentPassword, rows[0].password_hash);
  } else if (process.env.ADMIN_PASSWORD) {
    currentValid = currentPassword === process.env.ADMIN_PASSWORD;
  }

  if (!currentValid) {
    return res.status(401).json({ error: 'La contraseña actual no es correcta.' });
  }

  const newHash = hashPassword(newPassword);
  await sql`
    INSERT INTO admin_users (username, password_hash, role)
    VALUES (${admin.username}, ${newHash}, ${admin.role})
    ON CONFLICT (username)
    DO UPDATE SET password_hash = ${newHash}
  `;

  return res.status(200).json({ ok: true });
}

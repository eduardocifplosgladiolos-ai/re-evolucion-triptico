import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema } from '../_lib/db.js';
import {
  hashPassword,
  setSessionCookie,
  signSession,
  verifyPassword,
} from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { username, password } = (req.body || {}) as {
    username?: string;
    password?: string;
  };

  if (!username || !password) {
    return res.status(400).json({ error: 'Introduce usuario y contraseña.' });
  }

  const cleanUser = username.trim();

  // 1. Check Neon Postgres admin_users table if DB is configured
  const sql = await ensureSchema();
  if (sql) {
    const rows = (await sql`
      SELECT username, password_hash, role
      FROM admin_users
      WHERE username = ${cleanUser}
      LIMIT 1
    `) as Array<{ username: string; password_hash: string; role: string }>;

    if (rows.length > 0) {
      const valid = verifyPassword(password, rows[0].password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Credenciales incorrectas.' });
      }
      const token = signSession({ username: rows[0].username, role: rows[0].role });
      setSessionCookie(res, token);
      return res.status(200).json({
        authenticated: true,
        user: { username: rows[0].username, role: rows[0].role },
      });
    }
  }

  // 2. Check environment-configured admin (or bootstrap first admin into DB)
  const envUser = process.env.ADMIN_USERNAME || 'admin';
  const envPass = process.env.ADMIN_PASSWORD;

  if (!envPass) {
    return res.status(503).json({
      error:
        'Falta configurar ADMIN_PASSWORD (y opcionalmente ADMIN_USERNAME) en las variables de entorno de Vercel.',
    });
  }

  if (cleanUser === envUser && password === envPass) {
    if (sql) {
      const hashed = hashPassword(password);
      await sql`
        INSERT INTO admin_users (username, password_hash, role)
        VALUES (${cleanUser}, ${hashed}, 'admin')
        ON CONFLICT (username) DO NOTHING
      `;
    }
    const token = signSession({ username: cleanUser, role: 'admin' });
    setSessionCookie(res, token);
    return res.status(200).json({
      authenticated: true,
      user: { username: cleanUser, role: 'admin' },
    });
  }

  return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
}

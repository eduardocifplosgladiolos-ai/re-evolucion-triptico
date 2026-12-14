import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminFromRequest } from '../_lib/auth.js';
import { getDatabaseUrl } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const session = getAdminFromRequest(req);
  return res.status(200).json({
    authenticated: Boolean(session),
    user: session ? { username: session.username, role: session.role } : null,
    capabilities: {
      hasDatabase: Boolean(getDatabaseUrl()),
      hasBlob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      hasAdminPassword: Boolean(process.env.ADMIN_PASSWORD),
    },
  });
}

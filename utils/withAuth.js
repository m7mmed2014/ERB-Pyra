import { getSession } from 'next-auth/react';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Protect API routes — admin only
export function withAdminAuth(handler) {
  return async (req, res) => {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden — Admin access required' });
    }
    return handler(req, res);
  };
}

// Protect API routes — any logged-in user
export function withAuth(handler) {
  return async (req, res) => {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized — Please sign in' });
    }
    return handler(req, res);
  };
}

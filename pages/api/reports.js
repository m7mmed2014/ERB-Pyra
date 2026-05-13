import { getReports, createReport } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized — Please sign in' });
  }

  const isAdmin = session.user.role === 'admin';
  if (!isAdmin) {
    return res.status(403).json({ error: 'Forbidden — Admin only' });
  }

  try {
    if (req.method === 'GET') {
      const reports = await getReports();
      return res.status(200).json(reports);
    }

    if (req.method === 'POST') {
      const report = await createReport(req.body);
      return res.status(201).json(report);
    }

    res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: error.message });
  }
}

import { getAcademyAssets, getAcademyBySchool } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized — Please sign in' });
  }

  // employee role cannot access academy page
  if (session.user.role === 'employee') {
    return res.status(403).json({ error: 'Forbidden — Admin/Viewer only' });
  }

  try {
    if (req.method === 'GET') {
      const { grouped } = req.query;

      if (grouped === 'true') {
        const schools = await getAcademyBySchool();
        return res.status(200).json(schools);
      }

      const assets = await getAcademyAssets();
      return res.status(200).json(assets);
    }

    res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Academy API Error:', error);
    res.status(500).json({ error: error.message });
  }
}

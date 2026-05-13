import { getAssets, createAsset, updateAsset, deleteAsset } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized — Please sign in' });
  }

  const isAdmin = session.user.role === 'admin';

  try {
    if (req.method === 'GET') {
      const assets = await getAssets();
      return res.status(200).json(assets);
    }

    if (req.method === 'POST') {
      if (!isAdmin) return res.status(403).json({ error: 'Forbidden — Admin only' });
      const asset = await createAsset(req.body);
      return res.status(201).json(asset);
    }

    if (req.method === 'PUT') {
      if (!isAdmin) return res.status(403).json({ error: 'Forbidden — Admin only' });
      const { id, ...data } = req.body;
      const asset = await updateAsset(id, data);
      return res.status(200).json(asset);
    }

    if (req.method === 'DELETE') {
      if (!isAdmin) return res.status(403).json({ error: 'Forbidden — Admin only' });
      const { id, password } = req.body;
      if (!password || password !== process.env.ADMIN_PASSWORD) {
        return res.status(403).json({ error: 'Wrong admin password' });
      }
      await deleteAsset(id);
      return res.status(200).json({ success: true });
    }

    res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: error.message });
  }
}

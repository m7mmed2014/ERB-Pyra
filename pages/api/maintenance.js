import { updateAssetStatusAndLog } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { deviceId, newStatus, logEntry } = req.body;
    if (!deviceId || !logEntry) {
      return res.status(400).json({ error: 'deviceId and logEntry are required' });
    }
    await updateAssetStatusAndLog(deviceId, newStatus || null, logEntry);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Maintenance API Error:', error);
    res.status(500).json({ error: error.message });
  }
}

import { createMaintenanceTicket } from '@/utils/notion';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req, res) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized Access: Invalid or missing session' });
    }

    const isAdmin = session.user.role === 'admin';
    const data = req.body;
    
    // STRICT SECURITY: POST (Create Ticket)
    if (req.method === 'POST') {
      // Prevent employees from forging requests under other names/emails
      if (!isAdmin) {
        data.email = session.user.email;
        data.employeeName = session.user.name;
        data.status = 'Not started'; // Force new tickets to reset status
      }
      
      await createMaintenanceTicket(data);
      return res.status(200).json({ success: true });
    }
    
    // STRICT SECURITY: PUT (Update Ticket)
    if (req.method === 'PUT') {
      if (!isAdmin) {
        return res.status(403).json({ error: 'Forbidden: Only administrators can modify ticket status or properties.' });
      }

      if (!data.id) return res.status(400).json({ error: 'Missing ticket ID' });
      await updateMaintenanceTicket(data.id, data);
      return res.status(200).json({ success: true });
    }
    
    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Maintenance API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to create ticket' });
  }
}

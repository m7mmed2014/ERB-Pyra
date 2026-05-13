import { getAssets } from '@/utils/notion';

/**
 * GET /api/assets-summary
 * Returns lightweight asset statistics without full asset payloads.
 * Used by dashboard widgets that only need counts.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed', message: 'Only GET requests are supported.' });
  }

  try {
    const assets = await getAssets();

    if (!Array.isArray(assets)) {
      return res.status(500).json({ error: 'Internal Server Error', message: 'Failed to parse asset data from Notion.' });
    }

    const summary = {
      total: assets.length,
      active: assets.filter((a) => a.status?.includes('Active')).length,
      maintenance: assets.filter((a) => a.status?.includes('Maintenance') || a.status?.includes('Under')).length,
      broken: assets.filter((a) => a.status?.includes('Broken')).length,
      stock: assets.filter((a) => a.status?.includes('Stock')).length,
      byLocation: Object.entries(
        assets.reduce((acc, a) => {
          const loc = (a.location || 'Unknown').split('(')[0].trim();
          acc[loc] = (acc[loc] || 0) + 1;
          return acc;
        }, {})
      ).map(([name, count]) => ({ name, count })),
      byStatus: [
        { name: 'Active', value: assets.filter((a) => a.status?.includes('Active')).length },
        { name: 'Stock', value: assets.filter((a) => a.status?.includes('Stock')).length },
        { name: 'Maintenance', value: assets.filter((a) => a.status?.includes('Maintenance') || a.status?.includes('Under')).length },
        { name: 'Broken', value: assets.filter((a) => a.status?.includes('Broken')).length },
      ].filter((s) => s.value > 0),
    };

    // Cache-Control: serve stale for 30s, revalidate in background for up to 60s
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json(summary);
  } catch (error) {
    console.error('❌ /api/assets-summary error:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error?.message || 'An unexpected error occurred while fetching asset summary.',
    });
  }
}

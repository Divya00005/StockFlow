import { getDashboardAnalytics } from '../services/analytics.service.js';

export const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    let range = req.query.range || '30d';

    const validRanges = ['7d', '30d', '90d', 'all'];
    if (!validRanges.includes(range)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid range. Supported ranges are: 7d, 30d, 90d, all.'
      });
    }

    const data = await getDashboardAnalytics(userId, range);

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics dashboard data.'
    });
  }
};

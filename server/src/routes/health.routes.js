import express from 'express';

const router = express.Router();

// GET /api/health
// Returns a simple status response to confirm the server is running.
// Does not require a database connection.
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'StockFlow API is running',
  });
});

export default router;

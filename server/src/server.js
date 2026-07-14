import app from './app.js';

// Use the PORT from environment variables, or default to 5000
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ StockFlow server is running on http://localhost:${PORT}`);
});

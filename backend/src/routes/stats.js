const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cachedStats = null;
let lastModifiedTime = 0;

// Function to compute stats
function computeStats(items) {
  return {
    total: items.length,
    averagePrice:
        items.length > 0
            ? items.reduce((acc, cur) => acc + cur.price, 0) / items.length
            : 0,
  };
}

// Load stats initially
async function loadStats() {
  const raw = await fs.promises.readFile(DATA_PATH, 'utf-8');
  const items = JSON.parse(raw);
  cachedStats = computeStats(items);
  lastModifiedTime = Date.now();
  console.log('Stats cache updated');
}

// Watch file for changes and refresh cache
fs.watch(DATA_PATH, async (eventType) => {
  if (eventType === 'change') {
    try {
      await loadStats();
    } catch (err) {
      console.error('Failed to update stats cache:', err);
    }
  }
});

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    // If cache is empty, initialize it
    if (!cachedStats) {
      await loadStats();
    }

    res.json({
      ...cachedStats,
      lastUpdated: new Date(lastModifiedTime).toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all available cars
router.get('/', (req, res) => {
  const query = `
    SELECT c.*,
           CASE WHEN r.car_id IS NOT NULL THEN 0 ELSE 1 END as is_available
    FROM cars c
    LEFT JOIN reservations r ON c.id = r.car_id
      AND r.status = 'active'
      AND (
        (? BETWEEN r.start_date AND r.end_date) OR
        (? BETWEEN r.start_date AND r.end_date) OR
        (r.start_date BETWEEN ? AND ?) OR
        (r.end_date BETWEEN ? AND ?)
      )
    WHERE c.available = 1
    GROUP BY c.id
  `;

  const { start_date, end_date } = req.query;
  const startDate = start_date || new Date().toISOString().split('T')[0];
  const endDate = end_date || new Date(Date.now() + 86400000).toISOString().split('T')[0];

  db.all(query, [startDate, endDate, startDate, endDate, startDate, endDate], (err, cars) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ cars });
  });
});

// Get car by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM cars WHERE id = ? AND available = 1', [id], (err, car) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!car) {
      return res.status(404).json({ error: 'Car not found' });
    }

    res.json({ car });
  });
});

// Search cars by make, model, or year
router.get('/search/:term', (req, res) => {
  const { term } = req.params;
  const searchTerm = `%${term}%`;

  const query = `
    SELECT * FROM cars
    WHERE available = 1 AND (
      make LIKE ? OR
      model LIKE ? OR
      CAST(year AS TEXT) LIKE ? OR
      color LIKE ?
    )
  `;

  db.all(query, [searchTerm, searchTerm, searchTerm, searchTerm], (err, cars) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ cars });
  });
});

// ADMIN ROUTES

// Add new car (admin only - for now all authenticated users)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { make, model, year, color, price_per_day, image_url } = req.body;

    if (!make || !model || !year || !color || !price_per_day) {
      return res.status(400).json({ error: 'Make, model, year, color, and price_per_day are required' });
    }

    const finalImageUrl = image_url || createDefaultCarImage(`${make} ${model}`, '#6C7B7F');

    db.run(
      'INSERT INTO cars (make, model, year, color, price_per_day, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [make, model, year, color, price_per_day, finalImageUrl],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to add car' });
        }

        res.status(201).json({
          message: 'Car added successfully',
          car: {
            id: this.lastID,
            make,
            model,
            year,
            color,
            price_per_day,
            image_url: finalImageUrl,
            available: 1
          }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update car (admin only)
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { make, model, year, color, price_per_day, image_url, available } = req.body;

    if (!make || !model || !year || !color || !price_per_day) {
      return res.status(400).json({ error: 'Make, model, year, color, and price_per_day are required' });
    }

    const finalImageUrl = image_url || createDefaultCarImage(`${make} ${model}`, '#6C7B7F');

    db.run(
      'UPDATE cars SET make = ?, model = ?, year = ?, color = ?, price_per_day = ?, image_url = ?, available = ? WHERE id = ?',
      [make, model, year, color, price_per_day, finalImageUrl, available !== undefined ? available : 1, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to update car' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'Car not found' });
        }

        res.json({ message: 'Car updated successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete car (admin only)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;

    // Check if car has active reservations
    db.get('SELECT COUNT(*) as count FROM reservations WHERE car_id = ? AND status = "active"', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (row.count > 0) {
        return res.status(400).json({ error: 'Cannot delete car with active reservations' });
      }

      // Delete the car
      db.run('DELETE FROM cars WHERE id = ?', [id], function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to delete car' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'Car not found' });
        }

        res.json({ message: 'Car deleted successfully' });
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper function to create default car images
function createDefaultCarImage(carName, color) {
  return `data:image/svg+xml;base64,${Buffer.from(`
    <svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="${color}"/>
      <text x="50%" y="45%" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="white" text-anchor="middle">${carName}</text>
      <text x="50%" y="65%" font-family="Arial, sans-serif" font-size="14" fill="white" text-anchor="middle">🚗 Car Image</text>
    </svg>
  `).toString('base64')}`;
}

module.exports = router;
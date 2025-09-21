const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create a new reservation
router.post('/', authenticateToken, (req, res) => {
  try {
    const { car_id, start_date, end_date } = req.body;
    const user_id = req.user.userId;

    if (!car_id || !start_date || !end_date) {
      return res.status(400).json({ error: 'Car ID, start date, and end date are required' });
    }

    // Validate dates
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return res.status(400).json({ error: 'Start date cannot be in the past' });
    }

    if (endDate <= startDate) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    // Check if car exists and is available
    db.get('SELECT * FROM cars WHERE id = ? AND available = 1', [car_id], (err, car) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!car) {
        return res.status(404).json({ error: 'Car not found or not available' });
      }

      // Check for conflicting reservations
      const conflictQuery = `
        SELECT id FROM reservations
        WHERE car_id = ? AND status = 'active' AND (
          (? BETWEEN start_date AND end_date) OR
          (? BETWEEN start_date AND end_date) OR
          (start_date BETWEEN ? AND ?) OR
          (end_date BETWEEN ? AND ?)
        )
      `;

      db.get(conflictQuery, [car_id, start_date, end_date, start_date, end_date, start_date, end_date], (err, conflict) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        if (conflict) {
          return res.status(400).json({ error: 'Car is not available for the selected dates' });
        }

        // Calculate total price
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        const totalPrice = days * car.price_per_day;

        // Create reservation
        const insertQuery = `
          INSERT INTO reservations (user_id, car_id, start_date, end_date, total_price)
          VALUES (?, ?, ?, ?, ?)
        `;

        db.run(insertQuery, [user_id, car_id, start_date, end_date, totalPrice], function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create reservation' });
          }

          // Get the created reservation with car details
          const selectQuery = `
            SELECT r.*, c.make, c.model, c.year, c.color
            FROM reservations r
            JOIN cars c ON r.car_id = c.id
            WHERE r.id = ?
          `;

          db.get(selectQuery, [this.lastID], (err, reservation) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }

            res.status(201).json({
              message: 'Reservation created successfully',
              reservation
            });
          });
        });
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's reservations
router.get('/', authenticateToken, (req, res) => {
  const user_id = req.user.userId;

  const query = `
    SELECT r.*, c.make, c.model, c.year, c.color, c.image_url
    FROM reservations r
    JOIN cars c ON r.car_id = c.id
    WHERE r.user_id = ?
    ORDER BY r.created_at DESC
  `;

  db.all(query, [user_id], (err, reservations) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ reservations });
  });
});

// Cancel a reservation
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const user_id = req.user.userId;

  // Check if reservation exists and belongs to user
  db.get('SELECT * FROM reservations WHERE id = ? AND user_id = ?', [id, user_id], (err, reservation) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }

    // Check if reservation can be cancelled (not in the past)
    const startDate = new Date(reservation.start_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return res.status(400).json({ error: 'Cannot cancel past reservations' });
    }

    // Update reservation status to cancelled
    db.run('UPDATE reservations SET status = ? WHERE id = ?', ['cancelled', id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to cancel reservation' });
      }

      res.json({ message: 'Reservation cancelled successfully' });
    });
  });
});

module.exports = router;
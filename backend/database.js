const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Cars table
      db.run(`CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        make TEXT NOT NULL,
        model TEXT NOT NULL,
        year INTEGER NOT NULL,
        color TEXT NOT NULL,
        price_per_day DECIMAL(10,2) NOT NULL,
        image_url TEXT,
        available BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Reservations table
      db.run(`CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        car_id INTEGER NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (car_id) REFERENCES cars(id)
      )`);

      // Insert sample cars if table is empty
      db.get("SELECT COUNT(*) as count FROM cars", (err, row) => {
        if (err) {
          reject(err);
          return;
        }

        if (row.count === 0) {
          // Create simple colored placeholder images as data URIs
          const createCarImage = (carName, color) => {
            return `data:image/svg+xml;base64,${Buffer.from(`
              <svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="${color}"/>
                <text x="50%" y="45%" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="white" text-anchor="middle">${carName}</text>
                <text x="50%" y="65%" font-family="Arial, sans-serif" font-size="14" fill="white" text-anchor="middle">🚗 Car Image</text>
              </svg>
            `).toString('base64')}`;
          };

          const sampleCars = [
            ['Toyota', 'Camry', 2022, 'Silver', 45.00, createCarImage('Toyota Camry', '#C0C0C0')],
            ['Honda', 'Civic', 2023, 'Blue', 40.00, createCarImage('Honda Civic', '#4A90E2')],
            ['Ford', 'Mustang', 2022, 'Red', 75.00, createCarImage('Ford Mustang', '#E74C3C')],
            ['BMW', 'X3', 2023, 'Black', 85.00, createCarImage('BMW X3', '#2C3E50')],
            ['Mercedes', 'C-Class', 2022, 'White', 90.00, createCarImage('Mercedes C-Class', '#7F8C8D')],
            ['Nissan', 'Altima', 2021, 'Gray', 38.00, createCarImage('Nissan Altima', '#95A5A6')]
          ];

          const insertCar = db.prepare("INSERT INTO cars (make, model, year, color, price_per_day, image_url) VALUES (?, ?, ?, ?, ?, ?)");

          sampleCars.forEach(car => {
            insertCar.run(car);
          });

          insertCar.finalize(() => {
            console.log('Sample cars inserted successfully');
            resolve();
          });
        } else {
          resolve();
        }
      });
    });
  });
};

module.exports = { db, initializeDatabase };
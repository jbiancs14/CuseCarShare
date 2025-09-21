const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

console.log('🗄️  Cars stored in database:');
console.log('=' + '='.repeat(80));

db.all('SELECT id, make, model, year, color, price_per_day, available FROM cars', (err, rows) => {
  if (err) {
    console.error('Error:', err);
    return;
  }

  rows.forEach(car => {
    console.log(`ID: ${car.id} | ${car.make} ${car.model} (${car.year}) | Color: ${car.color} | Price: $${car.price_per_day}/day | Available: ${car.available ? 'Yes' : 'No'}`);
  });

  console.log('=' + '='.repeat(80));
  console.log(`Total cars in database: ${rows.length}`);

  // Also check reservations
  db.all('SELECT * FROM reservations', (err, reservations) => {
    if (err) {
      console.error('Error checking reservations:', err);
    } else {
      console.log(`\n📅 Reservations in database: ${reservations.length}`);
      reservations.forEach(res => {
        console.log(`Reservation ID: ${res.id} | User: ${res.user_id} | Car: ${res.car_id} | ${res.start_date} to ${res.end_date} | Status: ${res.status}`);
      });
    }

    db.close();
  });
});
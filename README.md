# 🚗 CuseCarShare - Car Rental Service

A comprehensive car rental service application built for Syracuse University's CIS 453 course. Features modern Bootstrap UI, user authentication, car fleet management, and reservation functionality.

## Features

- **User Authentication**: Registration and login system with JWT tokens
- **Car Browsing**: View available cars with search and date filtering
- **Reservations**: Reserve cars for specific date ranges
- **Reservation Management**: View and cancel existing reservations
- **Admin Panel**: Add, edit, and delete cars (available to all logged-in users)
- **Statistics Dashboard**: View rental statistics and system overview
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: SQLite with sqlite3
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Authentication**: JWT tokens with bcryptjs password hashing

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation

1. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Start the application**:
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   - Open your browser and go to `http://localhost:3000`
   - The backend API is available at `http://localhost:3000/api`

### Default Configuration

- **Port**: 3000 (configurable in backend/.env)
- **Database**: SQLite database file created automatically
- **Sample Data**: 6 sample cars with generated SVG images are automatically inserted on first run
- **Images**: Uses reliable data URI SVG images that work offline

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Cars
- `GET /api/cars` - Get all available cars (with optional date filtering)
- `GET /api/cars/:id` - Get specific car details
- `GET /api/cars/search/:term` - Search cars by make, model, year, or color

### Admin - Car Management
- `POST /api/cars` - Add new car (requires authentication)
- `PUT /api/cars/:id` - Update car (requires authentication)
- `DELETE /api/cars/:id` - Delete car (requires authentication)

### Reservations
- `POST /api/reservations` - Create new reservation (requires authentication)
- `GET /api/reservations` - Get user's reservations (requires authentication)
- `DELETE /api/reservations/:id` - Cancel reservation (requires authentication)

## Database Schema

### Users Table
- `id` (INTEGER PRIMARY KEY)
- `username` (TEXT UNIQUE)
- `email` (TEXT UNIQUE)
- `password` (TEXT, hashed)
- `created_at` (DATETIME)

### Cars Table
- `id` (INTEGER PRIMARY KEY)
- `make` (TEXT)
- `model` (TEXT)
- `year` (INTEGER)
- `color` (TEXT)
- `price_per_day` (DECIMAL)
- `image_url` (TEXT)
- `available` (BOOLEAN)
- `created_at` (DATETIME)

### Reservations Table
- `id` (INTEGER PRIMARY KEY)
- `user_id` (INTEGER, foreign key)
- `car_id` (INTEGER, foreign key)
- `start_date` (DATE)
- `end_date` (DATE)
- `total_price` (DECIMAL)
- `status` (TEXT: 'active' or 'cancelled')
- `created_at` (DATETIME)

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Browse Cars**: View available cars on the main page
3. **Filter by Dates**: Use the date picker to see cars available for specific dates
4. **Search Cars**: Use the search functionality to find specific makes, models, etc.
5. **Reserve a Car**: Click "Reserve Now" on any available car (login required)
6. **Manage Reservations**: View and cancel your reservations from the "My Reservations" page
7. **Admin Panel**: Access the admin panel to add, edit, or delete cars
   - Go to `http://localhost:3000/admin` or click "Admin Panel" when logged in
   - Add new cars with automatic image generation
   - Edit existing car details
   - Delete cars (prevented if there are active reservations)

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Input validation on both frontend and backend
- SQL injection prevention with parameterized queries
- CORS enabled for frontend-backend communication

## File Structure

```
Car Rental Service/
├── backend/
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── cars.js          # Car management routes
│   │   └── reservations.js  # Reservation routes
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── database.js          # Database setup and initialization
│   ├── server.js            # Main server file
│   ├── package.json         # Backend dependencies
│   └── .env                 # Environment variables
├── frontend/
│   ├── index.html           # Main HTML file
│   ├── styles.css           # CSS styles
│   └── script.js            # Frontend JavaScript
├── package.json             # Root package.json
└── README.md               # This file
```

## Environment Variables

Create a `.env` file in the backend directory with:

```
PORT=3000
JWT_SECRET=your_jwt_secret_key_here_please_change_in_production
DB_PATH=./database.sqlite
```

## Troubleshooting

1. **Port already in use**: Change the PORT in backend/.env
2. **Database errors**: Delete the SQLite file to reset the database
3. **Module not found**: Run `npm install` in the backend directory
4. **Authentication issues**: Clear browser localStorage and try again

## Screenshots

### Main Application
- Modern Bootstrap UI with gradient backgrounds
- Responsive car cards with hover effects
- Professional navigation and modals

### Admin Dashboard
- Statistics overview with animated cards
- Fleet management interface
- Real-time data updates

## Course Information

- **Course**: CIS 453 - Software Specification and Design
- **Institution**: Syracuse University
- **Academic Year**: Fall 2025
- **Repository**: https://github.com/jbiancs14/CuseCarShare.git

## Team Members

- [Add team member names here]

## Project Status

✅ **Phase 1**: Backend API Development - Complete
✅ **Phase 2**: Frontend UI Implementation - Complete
✅ **Phase 3**: Bootstrap UI Enhancement - Complete
✅ **Phase 4**: Admin Panel Development - Complete
✅ **Phase 5**: Testing & Documentation - Complete

## Future Enhancements

- Payment integration with Stripe/PayPal
- Email notifications for reservations
- Car image upload functionality
- Advanced search filters and sorting
- Booking calendar view
- Mobile app development
- Real-time availability updates
- Customer review system
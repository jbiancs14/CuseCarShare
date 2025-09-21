# CuseCarShare - Deployment Guide

## Repository Setup

This guide will help you upload the Car Rental Service project to your GitHub repository: https://github.com/jbiancs14/CuseCarShare.git

## Project Structure

```
CuseCarShare/
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── cars.js
│   │   └── reservations.js
│   ├── middleware/
│   │   └── auth.js
│   ├── database.js
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── check_database.js
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── styles.css (legacy - not used with Bootstrap)
│   └── script.js
├── package.json
├── README.md
├── DEPLOYMENT.md
└── .gitignore
```

## Step-by-Step Upload Instructions

### 1. Initialize Git Repository (if not already done)

```bash
cd "C:\Users\amng8\OneDrive - Syracuse University\Syracuse University\Courses\3º Year - Fall 2025\CIS 453 - Software Spec. and Design\CIS 453 - Group Project\Car Rental Service"
git init
```

### 2. Add Remote Repository

```bash
git remote add origin https://github.com/jbiancs14/CuseCarShare.git
```

### 3. Create .gitignore

```bash
# Copy the .gitignore file included in this project
```

### 4. Stage All Files

```bash
git add .
```

### 5. Commit Changes

```bash
git commit -m "Initial commit: Complete Car Rental Service with Bootstrap UI

- Added Express.js backend with SQLite database
- Implemented user authentication with JWT
- Created car management system with CRUD operations
- Built reservation system with date validation
- Designed modern Bootstrap UI with responsive design
- Added admin panel for fleet management
- Included comprehensive API documentation"
```

### 6. Push to GitHub

```bash
git branch -M main
git push -u origin main
```

## Environment Setup

### Backend Dependencies

```bash
cd backend
npm install
```

### Environment Variables

Create `backend/.env` with:
```
PORT=3000
JWT_SECRET=your_secure_jwt_secret_here
DB_PATH=./database.sqlite
```

### Running the Application

```bash
# From project root
npm start

# Or from backend directory
cd backend
npm start
```

## Project Features

✅ **Complete Backend API**
- User authentication (register/login)
- Car management (CRUD operations)
- Reservation system with conflict detection
- SQLite database with automatic initialization

✅ **Modern Frontend**
- Bootstrap 5 responsive design
- Professional UI with animations
- Admin dashboard with statistics
- Toast notifications and modals

✅ **Security Features**
- Password hashing with bcryptjs
- JWT token authentication
- Input validation and sanitization
- SQL injection prevention

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Cars
- `GET /api/cars` - Get all cars
- `GET /api/cars/:id` - Get specific car
- `POST /api/cars` - Add new car (admin)
- `PUT /api/cars/:id` - Update car (admin)
- `DELETE /api/cars/:id` - Delete car (admin)

### Reservations
- `GET /api/reservations` - Get user reservations
- `POST /api/reservations` - Create reservation
- `DELETE /api/reservations/:id` - Cancel reservation

## Deployment Notes

- The application is self-contained with SQLite
- No external database setup required
- Sample data is automatically inserted
- All dependencies are specified in package.json

## Future Enhancements

- Payment integration
- Email notifications
- Car image upload
- Advanced search filters
- Mobile app development

## Contributors

- Team members: [Add your team member names here]
- Course: CIS 453 - Software Specification and Design
- Institution: Syracuse University
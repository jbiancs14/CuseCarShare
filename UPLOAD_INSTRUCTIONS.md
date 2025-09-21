# 🚗 Upload Instructions for CuseCarShare

## Quick Upload Steps

### Option 1: Using Git Command Line

1. **Open Command Prompt/Terminal** in your project directory:
   ```bash
   cd "C:\Users\amng8\OneDrive - Syracuse University\Syracuse University\Courses\3º Year - Fall 2025\CIS 453 - Software Spec. and Design\CIS 453 - Group Project\Car Rental Service"
   ```

2. **Initialize Git (if not already done):**
   ```bash
   git init
   ```

3. **Add the remote repository:**
   ```bash
   git remote add origin https://github.com/jbiancs14/CuseCarShare.git
   ```

4. **Stage all files:**
   ```bash
   git add .
   ```

5. **Commit with a descriptive message:**
   ```bash
   git commit -m "🚗 CuseCarShare: Complete Car Rental Service

   Features implemented:
   ✅ Modern Bootstrap UI with responsive design
   ✅ User authentication system (register/login)
   ✅ Car fleet management with CRUD operations
   ✅ Reservation system with date validation
   ✅ Admin dashboard with statistics
   ✅ SQLite database with automatic setup
   ✅ REST API with comprehensive endpoints
   ✅ Professional UI with animations and icons

   Tech Stack: Node.js, Express, SQLite, Bootstrap 5, JWT Authentication"
   ```

6. **Push to GitHub:**
   ```bash
   git branch -M main
   git push -u origin main
   ```

### Option 2: Using GitHub Desktop

1. **Download GitHub Desktop** if you don't have it
2. **Clone the repository** or **Add existing repository**
3. **Copy all project files** to the repository folder
4. **Commit and push** through the GUI

### Option 3: Using VS Code

1. **Open the project folder** in VS Code
2. **Open Source Control panel** (Ctrl+Shift+G)
3. **Initialize Repository** if not already done
4. **Add remote** repository URL
5. **Stage, commit, and push** using VS Code interface

## Files to Upload

Make sure these files are included:

### Backend Files
- `backend/server.js` - Main server file
- `backend/database.js` - Database setup and initialization
- `backend/package.json` - Backend dependencies
- `backend/.env` - Environment variables (create new for production)
- `backend/routes/` - All API route files
- `backend/middleware/` - Authentication middleware
- `backend/check_database.js` - Database utility

### Frontend Files
- `frontend/index.html` - Main application page
- `frontend/admin.html` - Admin dashboard
- `frontend/script.js` - JavaScript functionality
- `frontend/styles.css` - Legacy CSS (not used with Bootstrap)

### Project Files
- `package.json` - Root package configuration
- `README.md` - Project documentation
- `DEPLOYMENT.md` - Deployment guide
- `.gitignore` - Git ignore rules

## Important Notes

⚠️ **Before uploading:**

1. **Update .env file** with secure values:
   ```
   PORT=3000
   JWT_SECRET=your_very_secure_secret_key_here
   DB_PATH=./database.sqlite
   ```

2. **Don't commit sensitive data:**
   - The `.gitignore` file will exclude `.env` and database files
   - Create a new `.env` file in production

3. **Test the application** locally before pushing:
   ```bash
   cd backend
   npm install
   npm start
   ```

## Repository Structure After Upload

```
CuseCarShare/
├── 📁 backend/
│   ├── 📁 routes/
│   ├── 📁 middleware/
│   ├── 📄 server.js
│   ├── 📄 database.js
│   ├── 📄 package.json
│   └── 📄 .env (excluded from git)
├── 📁 frontend/
│   ├── 📄 index.html
│   ├── 📄 admin.html
│   └── 📄 script.js
├── 📄 package.json
├── 📄 README.md
├── 📄 DEPLOYMENT.md
└── 📄 .gitignore
```

## Testing After Upload

1. **Clone the repository** to a new location
2. **Install dependencies**: `cd backend && npm install`
3. **Start the server**: `npm start`
4. **Test all features**:
   - User registration/login
   - Car browsing and search
   - Reservation creation
   - Admin panel functionality

## Team Collaboration

Once uploaded, team members can:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/jbiancs14/CuseCarShare.git
   ```

2. **Install dependencies**:
   ```bash
   cd CuseCarShare
   cd backend
   npm install
   ```

3. **Run the application**:
   ```bash
   npm start
   ```

4. **Make changes and push**:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push
   ```

## Success Indicators

✅ Repository contains all project files
✅ Application runs after cloning
✅ All features work correctly
✅ Admin panel is accessible
✅ Database initializes properly
✅ Bootstrap UI displays correctly

## Support

If you encounter any issues during upload:

1. Check that Git is installed and configured
2. Ensure you have write access to the repository
3. Verify the repository URL is correct
4. Check that all files are in the correct structure

The project is ready for upload and should work immediately after cloning! 🎉
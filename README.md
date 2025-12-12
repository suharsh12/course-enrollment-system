# Course Enrollment System

A full-stack web application that allows users to browse available courses and enroll in them. Built with React, Node.js, Express, and SQLite.

![Course Enrollment System](screenshots/course-list.png)

## 🚀 Features

- 📚 Browse available courses with detailed information
- ✅ Enroll in courses with real-time validation
- 🚫 Prevents duplicate enrollments
- 📊 Visual enrollment progress bars
- 🔒 Course capacity management
- 💬 Success/error notifications
- 📱 Fully responsive design

## 🛠️ Tech Stack

### Frontend

- **React** - UI library with Hooks (useState, useEffect, useCallback)
- **CSS3** - Custom styling with gradients and animations
- **Lucide React** - Icon library
- **Fetch API** - HTTP requests

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** - In-memory database
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
course-enrollment-system/
├── backend/
│   ├── server.js           # Express server with API endpoints
│   ├── package.json        # Backend dependencies
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Styling
│   │   └── index.js
│   ├── package.json        # Frontend dependencies
│   └── .gitignore
├── screenshots/            # Application screenshots
└── README.md              # This file
```

## 🔧 Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm start
```

The backend server will run on `http://localhost:3001`

✅ **Verify backend is running:**

- Open browser: `http://localhost:3001/api/health`
- You should see: `{"status":"ok","message":"Server is running"}`

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The frontend will run on `http://localhost:3000`

✅ **The browser should automatically open showing the course list**

## 📡 API Endpoints

### GET `/api/courses`

Retrieve all available courses with enrollment status.

**Query Parameters:**

- `userId` (optional) - Defaults to 'user123'

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Introduction to React",
      "instructor": "Sarah Johnson",
      "duration": "6 weeks",
      "enrolled": 1243,
      "maxStudents": 2000,
      "description": "Learn the fundamentals of React...",
      "isEnrolled": 0
    }
  ]
}
```

### POST `/api/courses/:courseId/enroll`

Enroll a user in a specific course.

**Request Body:**

```json
{
  "userId": "user123"
}
```

**Success Response:**

```json
{
  "success": true,
  "message": "Successfully enrolled in the course",
  "data": {
    "courseId": 1,
    "courseName": "Introduction to React",
    "enrollmentId": 1
  }
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Already enrolled in this course"
}
```

### GET `/api/health`

Health check endpoint to verify server status.

## 🗄️ Database Schema

### Courses Table

```sql
CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  instructor TEXT NOT NULL,
  duration TEXT NOT NULL,
  enrolled INTEGER DEFAULT 0,
  maxStudents INTEGER NOT NULL,
  description TEXT
);
```

### Enrollments Table

```sql
CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL,
  courseId INTEGER NOT NULL,
  enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (courseId) REFERENCES courses(id),
  UNIQUE(userId, courseId)
);
```

## 🎯 Key Features & Validations

- ✅ **Duplicate Prevention**: Users cannot enroll in the same course twice
- ✅ **Capacity Check**: Prevents enrollment when course is full
- ✅ **Real-time Updates**: Enrollment counts update immediately after enrollment
- ✅ **Visual Feedback**: Color-coded progress bars (green, yellow, red)
- ✅ **Loading States**: Shows spinner during API calls
- ✅ **Error Handling**: User-friendly error messages for all failure scenarios
- ✅ **Responsive Design**: Works seamlessly on mobile, tablet, and desktop

## 📸 Screenshots

### Course List View

![Course List](screenshots/course-list.png)

### Enrollment Success

![Enrollment Success](screenshots/enrollment-success.png)

### Enrolled Status

![Enrolled Status](screenshots/enrolled-status.png)

## 🧪 Testing the Application

1. **Start both servers** (backend on 3001, frontend on 3000)
2. **View courses** - You should see 5 courses displayed
3. **Enroll in a course** - Click "Enroll Now" button
4. **Verify success** - Green notification appears, button changes to "Enrolled"
5. **Check validation** - Try enrolling again, should show error message
6. **Test full course** - Keep enrolling until course is full

## 🔄 Reset Enrollments

To reset all enrollments during testing:

**Method 1: Restart Backend**

```bash
# Stop backend (Ctrl + C)
npm start
# All enrollments will be reset
```

**Method 2: Use Reset Button** (if implemented)

- Click the "Reset All Enrollments" button in the UI

## 🚀 Development Approach

1. **Backend First**: Created Express API with SQLite database
2. **Database Design**: Normalized schema with proper foreign key relationships
3. **API Development**: RESTful endpoints with comprehensive error handling
4. **Frontend Development**: React components with hooks for state management
5. **Integration**: Connected frontend to backend with Fetch API
6. **Styling**: Modern, responsive UI with CSS3
7. **Testing**: Manual testing of all features and edge cases

## 🐛 Troubleshooting

### Backend not connecting

- Ensure backend is running on port 3001
- Check terminal for error messages
- Verify `http://localhost:3001/api/health` returns OK

### CORS errors

- CORS is already enabled in `server.js`
- Make sure backend started before frontend

### Port already in use

```bash
# Kill process on port 3001 (Windows)
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Kill process on port 3001 (Mac/Linux)
lsof -ti:3001 | xargs kill
```

## 🔮 Future Enhancements

- [ ] User authentication and authorization
- [ ] Course categories and search/filter functionality
- [ ] Persistent file-based SQLite database
- [ ] Admin panel for course management
- [ ] Student dashboard showing enrolled courses
- [ ] Email notifications on enrollment
- [ ] Payment integration
- [ ] Course reviews and ratings
- [ ] Progress tracking
- [ ] Certificate generation

## 📝 License

MIT License - feel free to use this project for learning purposes.

## 👨‍💻 Author

Your Name

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

⭐ If you found this project helpful, please give it a star!

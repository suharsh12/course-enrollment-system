// server.js
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite Database
const db = new sqlite3.Database(':memory:', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables and seed data
function initializeDatabase() {
    db.serialize(() => {
        // Create courses table
        db.run(`
      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        instructor TEXT NOT NULL,
        duration TEXT NOT NULL,
        enrolled INTEGER DEFAULT 0,
        maxStudents INTEGER NOT NULL,
        description TEXT
      )
    `);

        // Create enrollments table
        db.run(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        courseId INTEGER NOT NULL,
        enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (courseId) REFERENCES courses(id),
        UNIQUE(userId, courseId)
      )
    `);

        // Seed initial courses
        const courses = [
            {
                title: 'Introduction to React',
                instructor: 'Sarah Johnson',
                duration: '6 weeks',
                enrolled: 1243,
                maxStudents: 2000,
                description: 'Learn the fundamentals of React including hooks, components, and state management.'
            },
            {
                title: 'Node.js Backend Development',
                instructor: 'Michael Chen',
                duration: '8 weeks',
                enrolled: 892,
                maxStudents: 1500,
                description: 'Build scalable backend applications with Node.js, Express, and RESTful APIs.'
            },
            {
                title: 'Full Stack Web Development',
                instructor: 'Emily Rodriguez',
                duration: '12 weeks',
                enrolled: 1567,
                maxStudents: 2000,
                description: 'Complete full stack course covering frontend, backend, and database technologies.'
            },
            {
                title: 'Database Design with SQL',
                instructor: 'David Kim',
                duration: '5 weeks',
                enrolled: 678,
                maxStudents: 1000,
                description: 'Master database design, SQL queries, and optimization techniques.'
            },
            {
                title: 'Advanced JavaScript',
                instructor: 'Lisa Anderson',
                duration: '7 weeks',
                enrolled: 934,
                maxStudents: 1500,
                description: 'Deep dive into advanced JavaScript concepts, async programming, and design patterns.'
            }
        ];

        const stmt = db.prepare(`
      INSERT INTO courses (title, instructor, duration, enrolled, maxStudents, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

        courses.forEach(course => {
            stmt.run(
                course.title,
                course.instructor,
                course.duration,
                course.enrolled,
                course.maxStudents,
                course.description
            );
        });

        stmt.finalize();
        console.log('Database initialized with sample courses');
    });
}

// API Routes

// GET /api/courses - Get all courses
app.get('/api/courses', (req, res) => {
    const userId = req.query.userId || 'user123';

    const query = `
    SELECT 
      c.*,
      CASE WHEN e.userId IS NOT NULL THEN 1 ELSE 0 END as isEnrolled
    FROM courses c
    LEFT JOIN enrollments e ON c.id = e.courseId AND e.userId = ?
    ORDER BY c.id
  `;

    db.all(query, [userId], (err, rows) => {
        if (err) {
            console.error('Error fetching courses:', err);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch courses'
            });
        }

        res.json({
            success: true,
            data: rows
        });
    });
});

// POST /api/courses/:courseId/enroll - Enroll in a course
app.post('/api/courses/:courseId/enroll', (req, res) => {
    const courseId = parseInt(req.params.courseId);
    const { userId = 'user123' } = req.body;

    // Check if course exists and has available seats
    db.get(
        'SELECT * FROM courses WHERE id = ?',
        [courseId],
        (err, course) => {
            if (err) {
                console.error('Error fetching course:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (!course) {
                return res.status(404).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            if (course.enrolled >= course.maxStudents) {
                return res.status(400).json({
                    success: false,
                    message: 'Course is full'
                });
            }

            // Check if already enrolled
            db.get(
                'SELECT * FROM enrollments WHERE userId = ? AND courseId = ?',
                [userId, courseId],
                (err, enrollment) => {
                    if (err) {
                        console.error('Error checking enrollment:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Database error'
                        });
                    }

                    if (enrollment) {
                        return res.status(400).json({
                            success: false,
                            message: 'Already enrolled in this course'
                        });
                    }

                    // Enroll the user
                    db.run(
                        'INSERT INTO enrollments (userId, courseId) VALUES (?, ?)',
                        [userId, courseId],
                        function (err) {
                            if (err) {
                                console.error('Error enrolling:', err);
                                return res.status(500).json({
                                    success: false,
                                    message: 'Failed to enroll'
                                });
                            }

                            // Update enrolled count
                            db.run(
                                'UPDATE courses SET enrolled = enrolled + 1 WHERE id = ?',
                                [courseId],
                                (err) => {
                                    if (err) {
                                        console.error('Error updating enrollment count:', err);
                                    }

                                    res.json({
                                        success: true,
                                        message: 'Successfully enrolled in the course',
                                        data: {
                                            courseId,
                                            courseName: course.title,
                                            enrollmentId: this.lastID
                                        }
                                    });
                                }
                            );
                        }
                    );
                }
            );
        }
    );
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});
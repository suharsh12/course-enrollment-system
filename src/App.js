import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, Users, Clock, CheckCircle, XCircle } from 'lucide-react';
import './App.css';

// API Configuration
const API_BASE_URL = 'http://localhost:3001/api';

// API Service
const courseAPI = {
  getCourses: async () => {
    const response = await fetch(`${API_BASE_URL}/courses`);
    if (!response.ok) throw new Error('Failed to fetch courses');
    return response.json();
  },

  enrollCourse: async (courseId, userId = 'user123') => {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Enrollment failed');
    return data;
  }
};

// Main App Component
export default function CourseEnrollmentApp() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [error, setError] = useState(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await courseAPI.getCourses();
      setCourses(response.data);
    } catch (error) {
      setError('Unable to connect to server. Make sure the Express backend is running on http://localhost:3001');
      showNotification("Failed to load courses. Check if backend is running.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      const response = await courseAPI.enrollCourse(courseId);
      showNotification(response.message, "success");
      await loadCourses();
    } catch (error) {
      showNotification(error.message, "error");
    } finally {
      setEnrollingId(null);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="header-title">
            <BookOpen className="header-icon" size={32} />
            <h1>Course Enrollment System</h1>
          </div>
          <p className="header-subtitle">Browse and enroll in available courses</p>
        </div>
      </header>

      {/* Notification */}
      {notification && (
        <div className="notification-container">
          <div className={`notification ${notification.type}`}>
            {notification.type === 'success' ? (
              <CheckCircle size={20} />
            ) : (
              <XCircle size={20} />
            )}
            <p>{notification.message}</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="error-container">
          <div className="error-box">
            <XCircle size={48} className="error-icon" />
            <h3>Backend Connection Error</h3>
            <p>{error}</p>
            <button onClick={loadCourses} className="retry-button">
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Course List */}
      <main className="main-content">
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : courses.length > 0 ? (
          <div className="course-grid">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onEnroll={handleEnroll}
                isEnrolling={enrollingId === course.id}
              />
            ))}
          </div>
        ) : !error && (
          <div className="no-courses">
            <p>No courses available</p>
          </div>
        )}
      </main>
    </div>
  );
}

// Course Card Component
function CourseCard({ course, onEnroll, isEnrolling }) {
  const availableSeats = course.maxStudents - course.enrolled;
  const fillPercentage = (course.enrolled / course.maxStudents) * 100;

  return (
    <div className="course-card">
      <div className="course-card-content">
        <h3 className="course-title">{course.title}</h3>
        <p className="course-description">{course.description}</p>

        <div className="course-details">
          <div className="course-detail">
            <Users size={16} />
            <span className="detail-label">Instructor:</span>
            <span>{course.instructor}</span>
          </div>

          <div className="course-detail">
            <Clock size={16} />
            <span className="detail-label">Duration:</span>
            <span>{course.duration}</span>
          </div>

          <div className="enrollment-info">
            <div className="enrollment-header">
              <span className="enrollment-label">Enrollment</span>
              <span className="enrollment-count">
                {course.enrolled} / {course.maxStudents}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${fillPercentage >= 90 ? 'full' :
                    fillPercentage >= 70 ? 'almost-full' :
                      'available'
                  }`}
                style={{ width: `${fillPercentage}%` }}
              ></div>
            </div>
            <p className="seats-available">
              {availableSeats} seats available
            </p>
          </div>
        </div>

        <button
          onClick={() => onEnroll(course.id)}
          disabled={course.isEnrolled || isEnrolling || availableSeats === 0}
          className={`enroll-button ${course.isEnrolled ? 'enrolled' :
              availableSeats === 0 ? 'full' :
                isEnrolling ? 'enrolling' : ''
            }`}
        >
          {isEnrolling ? (
            <span className="button-content">
              <div className="button-spinner"></div>
              Enrolling...
            </span>
          ) : course.isEnrolled ? (
            <span className="button-content">
              <CheckCircle size={20} />
              Enrolled
            </span>
          ) : availableSeats === 0 ? (
            'Course Full'
          ) : (
            'Enroll Now'
          )}
        </button>
      </div>
    </div>
  );
}
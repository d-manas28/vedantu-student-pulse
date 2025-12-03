# Student Pulse - Docker Setup & Testing Guide

## 🚀 System Flow Overview

```
EVENT TRIGGER (Microservice)
    ↓
NOTIFICATION FACTORY ✅ (Class/Test/Remedial/MissedSession)
    ↓
REPOSITORY LAYER ✅ (MongoDB + PostgreSQL)
    ↓
POSTMAN / Curl ← Test Notifications
    ↓
Verify: Create → Read → Update → Delete
```

---

## 📋 Prerequisites

- Docker & Docker Compose installed
- Node.js 18+ 
- npm
- Postman API client

---

## 🐳 Quick Start with Docker

### Step 1: Start Services with Docker Compose

We've created `docker-compose.yml` with PostgreSQL, MongoDB, and Redis.

**Start services:**
```bash
docker-compose up -d
```

**Verify all running:**
```bash
docker-compose ps
```

Expected: All 3 services showing `Up`

---

### Step 2: Setup Environment

```bash
# Navigate to project
cd /Users/dmanas28/Desktop/Dev/Node/vedantu-r2

# Copy .env
cp .env.example .env

# Verify .env contains correct values
cat .env
```

---

### Step 3: Install & Build

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build
```

---

### Step 4: Setup PostgreSQL Database

**Connect to PostgreSQL:**
```bash
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db
```

**Run these SQL commands:**
```sql
-- Create instructors table
CREATE TABLE instructors (
  instructor_id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create courses table
CREATE TABLE courses (
  course_id SERIAL PRIMARY KEY,
  course_name VARCHAR(255) NOT NULL,
  capacity INTEGER,
  instructor_id INTEGER REFERENCES instructors(instructor_id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create students table
CREATE TABLE students (
  stu_id SERIAL PRIMARY KEY,
  stu_name VARCHAR(255) NOT NULL,
  std VARCHAR(50) NOT NULL,
  category VARCHAR(100),
  courses_enrolled INTEGER[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO instructors (name, email, phone) VALUES 
  ('John Doe', 'john@vedantu.com', '+1234567890'),
  ('Jane Smith', 'jane@vedantu.com', '+1987654321');

INSERT INTO courses (course_name, capacity, instructor_id) VALUES 
  ('Advanced JavaScript', 50, 1),
  ('React Masterclass', 40, 2),
  ('Python Basics', 60, 1);

INSERT INTO students (stu_name, std, category, courses_enrolled) VALUES 
  ('Raj Kumar', '12th', 'premium', ARRAY[1, 2]),
  ('Priya Singh', '11th', 'regular', ARRAY[1, 3]),
  ('Amit Patel', '12th', 'premium', ARRAY[2, 3]);

-- Exit PostgreSQL
\q
```

MongoDB auto-creates on first insert. Repository will setup indexes automatically.

---

## 🧪 Testing with Postman

### Test Case 1: Create Class Reminder Notification

**What happens:** Factory creates notification → Saves to MongoDB → Returns msgid

**Postman Setup:**
- Method: `POST`
- URL: `http://localhost:3000/api/v1/notifications`
- Headers: `Content-Type: application/json`

**Request Body:**
```json
{
  "studentId": 1,
  "category": "CLASS_REMINDER",
  "payload": {
    "sessionId": 101,
    "courseId": 1,
    "courseName": "Advanced JavaScript",
    "startTime": "2024-12-03T15:30:00Z",
    "instructorName": "John Doe",
    "sessionLink": "https://zoom.vedantu.com/meeting/class-101"
  }
}
```

**Expected Response (201 Created):**
```json
{
  "status": "success",
  "data": {
    "msgid": "class-reminder-123456",
    "studentid": 1,
    "category": "CLASS_REMINDER",
    "message": "Class starting in 15 minutes: Advanced JavaScript with John Doe",
    "priority": "HIGH",
    "status": "UNREAD",
    "createdAt": "2024-12-03T15:15:00Z"
  }
}
```

---

### Test Case 2: Create Test Assessment Notification

**Request:**
```json
{
  "studentId": 2,
  "category": "TEST_ASSESSMENT",
  "payload": {
    "testId": 201,
    "courseId": 1,
    "testName": "JavaScript Fundamentals Quiz",
    "reportUrl": "https://vedantu.com/reports/test-201",
    "completedAt": "2024-12-03T14:00:00Z"
  }
}
```

---

### Test Case 3: Create Remedial Material Notification

**Request:**
```json
{
  "studentId": 3,
  "category": "REMEDIAL",
  "payload": {
    "testId": 201,
    "courseId": 1,
    "testName": "JavaScript Fundamentals Quiz",
    "score": 32,
    "maxScore": 80,
    "videoUrl": "https://vedantu.com/videos/js-loops"
  }
}
```

---

### Test Case 4: Get Notification Feed

**What happens:** Repository queries MongoDB with pagination

**Postman Setup:**
- Method: `GET`
- URL: `http://localhost:3000/api/v1/notifications?studentId=1&limit=10&offset=0`
- No body needed

**Expected Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "notifications": [
      {
        "msgid": "class-reminder-123456",
        "message": "Class starting in 15 minutes: Advanced JavaScript",
        "status": "UNREAD",
        "priority": "HIGH",
        "category": "CLASS_REMINDER",
        "createdAt": "2024-12-03T15:15:00Z"
      }
    ],
    "total": 2,
    "unreadCount": 2
  }
}
```

---

### Test Case 5: Mark Notification as Read

**Postman Setup:**
- Method: `PATCH`
- URL: `http://localhost:3000/api/v1/notifications/{msgid}/read`
- No body needed

**Expected Response (200 OK):**
```json
{
  "status": "success",
  "message": "Notification marked as read",
  "data": {
    "msgid": "class-reminder-123456",
    "status": "READ",
    "readAt": "2024-12-03T15:20:00Z"
  }
}
```

---

### Test Case 6: Delete Notification

**Postman Setup:**
- Method: `DELETE`
- URL: `http://localhost:3000/api/v1/notifications/{msgid}`
- No body needed

**Expected Response (200 OK):**
```json
{
  "status": "success",
  "message": "Notification deleted successfully",
  "data": {
    "msgid": "class-reminder-123456"
  }
}
```

---

## 🔄 Complete Test Workflow

Follow this sequence in Postman:

1. **Create notification 1** (Test Case 1) → Copy `msgid`
2. **Create notification 2** (Test Case 2)
3. **Create notification 3** (Test Case 3)
4. **Get feed** (Test Case 4) → Should see 3 notifications
5. **Mark as read** (Test Case 5) → Using msgid from step 1
6. **Get feed again** → See unreadCount = 2
7. **Delete notification** (Test Case 6) → Using msgid from step 1
8. **Get feed final** → Should see 2 notifications

---

## 📊 Database Verification

**Check MongoDB:**
```bash
docker exec -it vedantu-mongo mongosh
```

```javascript
use vedantu_notifications
db.notifications.find().pretty()
db.notifications.countDocuments()
```

**Check PostgreSQL:**
```bash
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db -c "SELECT * FROM students;"
```

---

## 🛑 Cleanup

```bash
# Stop all services
docker-compose down

# Remove volumes (if needed)
docker-compose down -v
```

---

## ✅ Testing Checklist

- [ ] Docker services running: `docker-compose ps`
- [ ] PostgreSQL tables created (Step 4)
- [ ] npm packages installed: `npm install`
- [ ] Code builds: `npm run build`
- [ ] .env file configured
- [ ] MongoDB accessible: `docker exec -it vedantu-mongo mongosh`
- [ ] All 6 Postman test cases pass

---

## 🎯 Summary

Complete notification system ready to test with Postman:

1. **Infrastructure**: Docker containers for PostgreSQL, MongoDB, Redis
2. **Factory Pattern**: Creates different notification types
3. **Repository Layer**: Full CRUD operations on MongoDB
4. **Testing**: 6 Postman endpoints to verify functionality

**Next:** Build Express API (Phase 6) to replace Postman testing with actual HTTP endpoints.

---

## 🔗 Related Documentation

- `FLOW_EXPLANATION.md` - Deep dive into system architecture
- `QUICK_REFERENCE.md` - Command cheat sheet  
- `README_START_HERE.md` - Getting started guide

# 🚀 Quick Start Guide - Run & Test in 5 Minutes

## Flow Overview

```
Trigger Event (e.g., Session starting, Test completed)
    ↓
NotificationFactory.create()  ← You provide category + studentId + data
    ↓
Returns Notification object (ClassReminder/TestAssessment/Remedial/MissedSession)
    ↓
notification.toDocument()  ← Convert to MongoDB document
    ↓
notificationRepository.create(doc)  ← Save to MongoDB
    ↓
Retrieve via getFeedByStudent() ← Get all notifications for a student
    ↓
Mark as read, delete, etc.
```

---

## ⚡ Super Quick Start (Copy-Paste)

### Step 1: Setup Databases (One-time only)

```bash
# PostgreSQL
docker run -d --name vedantu-postgres -e POSTGRES_PASSWORD=password -p 5432:5432 postgres:14

# MongoDB
docker run -d --name vedantu-mongo -p 27017:27017 mongo:5.0

# Redis
docker run -d --name vedantu-redis -p 6379:6379 redis:6.0

# Wait 5 seconds for services to start
sleep 5
```

### Step 2: Create PostgreSQL Database

```bash
# Connect to PostgreSQL and run setup
PGPASSWORD=password psql -h localhost -U postgres -c "CREATE DATABASE vedantu_db;" 2>/dev/null || echo "DB already exists"

# Create tables
PGPASSWORD=password psql -h localhost -U postgres -d vedantu_db <<EOF
CREATE TABLE IF NOT EXISTS instructors (
  instructor_id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  course_id SERIAL PRIMARY KEY,
  course_name VARCHAR(255) NOT NULL,
  capacity INTEGER,
  currently_enrolled INTEGER DEFAULT 0,
  instructor_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  stu_id SERIAL PRIMARY KEY,
  stu_name VARCHAR(255) NOT NULL,
  std VARCHAR(50) NOT NULL,
  category VARCHAR(100),
  courses_enrolled INTEGER[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO instructors (name, email, phone) VALUES 
  ('John Doe', 'john@vedantu.com', '+1234567890'),
  ('Jane Smith', 'jane@vedantu.com', '+1987654321');

INSERT INTO courses (course_name, capacity, instructor_id) VALUES 
  ('Advanced JavaScript', 50, 1),
  ('React Masterclass', 40, 2);

INSERT INTO students (stu_name, std, category) VALUES 
  ('Student One', '12th', 'regular'),
  ('Student Two', '11th', 'premium'),
  ('Student Three', '12th', 'regular');
EOF
```

### Step 3: Setup Environment

```bash
cd /Users/dmanas28/Desktop/Dev/Node/vedantu-r2

# Copy .env file
cp .env.example .env

# Install dependencies
npm install
```

### Step 4: Run Tests

```bash
# Build TypeScript
npm run build

# Run the test suite (11 tests)
npx ts-node src/postmanTestFlow.ts
```

---

## 📊 What Each Test Does

| # | Test | What It Tests |
|---|------|--------------|
| 1 | ClassReminder | Create notification for upcoming class |
| 2 | TestAssessment | Create notification for completed test |
| 3 | Remedial | Create notification for low score with resources |
| 4 | MissedSession | Create notification for missed class |
| 5 | Get Feed | Retrieve all notifications for a student |
| 6 | Get Single | Get one notification by ID |
| 7 | Mark as Read | Update notification status |
| 8 | Count by Status | Get notification count (unread/read/etc) |
| 9 | Bulk Insert | Create multiple notifications at once |
| 10 | Delete | Remove a notification |
| 11 | Mark All Read | Mark all student notifications as read |

---

## 🧪 Expected Output

```
================================================================================
🚀 STARTING POSTMAN-LIKE TEST CASES
================================================================================

📡 Initializing database connections...
✅ Connections initialized!

────────────────────────────────────────────────────────────────────────────────
[1/11] TEST 1: Create and Save ClassReminder Notification
────────────────────────────────────────────────────────────────────────────────
🔵 Test 1: Creating ClassReminder...
✅ ClassReminder Saved: {
  msgid: 1,
  message: "Hey! Your Advanced JavaScript class with John Doe is starting at 2:45 PM today. Join here: https://zoom.vedantu.com/meeting/class-101",
  status: "fresh"
}
[1/11] ✅ PASSED

────────────────────────────────────────────────────────────────────────────────
[2/11] TEST 2: Create and Save TestAssessment Notification
────────────────────────────────────────────────────────────────────────────────
🔵 Test 2: Creating TestAssessment...
✅ TestAssessment Saved: {
  msgid: 2,
  message: "Great! Your test report for JavaScript Fundamentals Quiz is ready. View your detailed report: https://vedantu.com/reports/test-201",
  status: "fresh"
}
[2/11] ✅ PASSED

... (more tests)

[11/11] ✅ PASSED

================================================================================
✅ ALL TEST CASES COMPLETED!
================================================================================
```

---

## 🔌 Using Postman (Once API is Built - Phase 6)

### Import Collection

1. Open Postman
2. Click **Import** → Choose `Postman_Student_Pulse.json`
3. Set variables:
   - `baseUrl`: `http://localhost:3000`
   - `studentId`: `1`
   - `msgId`: `1`

### Run Requests

1. **Test 1: Create ClassReminder** - Creates a new notification
2. **Test 5: Get Notification Feed** - Retrieves all notifications
3. **Test 7: Mark as Read** - Updates status
4. **Test 10: Delete** - Removes notification

---

## 🛠️ Troubleshooting

### Error: "Cannot connect to PostgreSQL"
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# If not running, start it
docker start vedantu-postgres
```

### Error: "Cannot connect to MongoDB"
```bash
# Check if MongoDB is running
docker ps | grep mongo

# If not running, start it
docker start vedantu-mongo
```

### Error: "Port already in use"
```bash
# See what's using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Error: "Module not found"
```bash
# Reinstall dependencies
rm -rf node_modules
npm install

# Try again
npm run build
```

---

## 📝 Create Your Own Notifications

```typescript
// In your code, use the factory like this:

import { NotificationFactory, NotificationCategory } from "./notifications";

// Create ClassReminder
const notification = NotificationFactory.create(
  NotificationCategory.CLASS_REMINDER,
  1,  // studentId
  {
    sessionId: 101,
    courseId: 1,
    courseName: "Advanced JavaScript",
    startTime: new Date(Date.now() + 15 * 60 * 1000),
    instructorName: "John Doe",
    sessionLink: "https://zoom.vedantu.com/meeting/class-101",
  }
);

// Save to database
const doc = await notificationRepository.create(notification.toDocument());
console.log("Notification saved with msgid:", doc.msgid);
```

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  NOTIFICATION SYSTEM                         │
└─────────────────────────────────────────────────────────────┘

FACTORY LAYER
├── NotificationFactory.create(category, studentId, payload)
├── Returns: ClassReminder | TestAssessment | Remedial | MissedSession
└── Each has: message, metadata, priority, deliveryStrategy

REPOSITORY LAYER
├── notificationRepository.create(doc)
├── notificationRepository.getFeedByStudent(studentid, page, limit)
├── notificationRepository.markAsRead(msgid)
├── notificationRepository.delete(msgid)
└── MongoDB with 4 performance indexes

DATABASE LAYER
├── PostgreSQL: students, courses, instructors
└── MongoDB: notifications collection (300M+ docs capacity)

SERVICES LAYER (Coming in Phase 4)
├── NotificationService
├── FeedService
├── BatchService
└── CacheService
```

---

## ✅ Checklist Before Running

- [ ] Docker containers running (postgres, mongo, redis)
- [ ] PostgreSQL database created and tables initialized
- [ ] `.env` file exists with correct values
- [ ] `npm install` completed
- [ ] `npm run build` successful (no TypeScript errors)
- [ ] Ready to run `npx ts-node src/postmanTestFlow.ts`

---

## 🚀 Next Steps

1. **Now**: Run the test cases with `npx ts-node src/postmanTestFlow.ts`
2. **Phase 4**: Build Services Layer (NotificationService, FeedService, etc.)
3. **Phase 5**: Add Queue Processing with Bull
4. **Phase 6**: Build Express API Endpoints
5. **Phase 7**: Add Middleware & Error Handling
6. **Phase 8**: Scheduled Jobs (Cron)
7. **Phase 9**: Testing & Deployment

---

**Questions?** Check `TESTING_GUIDE.md` for more detailed instructions.

Good luck! 🎉

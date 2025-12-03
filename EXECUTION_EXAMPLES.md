# Execution Examples - Input & Output

This document shows real input/output examples for testing the Student Pulse notification system.

---

## 🚀 Setup Commands & Output

### Command 1: Start Docker Services

**Input:**
```bash
docker-compose up -d
```

**Expected Output:**
```
[+] Running 4/4
 ✔ Network vedantu-network Created                                                                  0.1s 
 ✔ Container vedantu-postgres Started                                                               1.2s 
 ✔ Container vedantu-mongo Started                                                                  1.5s 
 ✔ Container vedantu-redis Started                                                                  0.8s 
```

---

### Command 2: Verify Services Running

**Input:**
```bash
docker-compose ps
```

**Expected Output:**
```
NAME              IMAGE          STATUS        PORTS
vedantu-postgres  postgres:14    Up 2 minutes  0.0.0.0:5432->5432/tcp
vedantu-mongo     mongo:5.0      Up 2 minutes  0.0.0.0:27017->27017/tcp
vedantu-redis     redis:6.0      Up 2 minutes  0.0.0.0:6379->6379/tcp
```

---

### Command 3: Install Dependencies

**Input:**
```bash
npm install
```

**Expected Output:**
```
added 185 packages in 12s

> husky install
> husky install

> prepare
> husky install
```

---

### Command 4: Build TypeScript

**Input:**
```bash
npm run build
```

**Expected Output:**
```
> vedantu-r2@1.0.0 build
> tsc

✅ Build successful! No errors found.
```

---

### Command 5: Setup PostgreSQL Database

**Input:**
```bash
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db
```

**Terminal Opens:**
```
vedantu_db=#
```

**Paste SQL (Line by line or all at once):**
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
```

**Expected Output (after each command):**
```
CREATE TABLE
CREATE TABLE
CREATE TABLE
INSERT 0 2
INSERT 0 3
INSERT 0 3
```

**Exit PostgreSQL:**
```sql
\q
```

---

## 📮 Postman Test Cases - Input & Output

### Test Case 1: Create Class Reminder Notification

**HTTP Method:** `POST`

**URL:**
```
http://localhost:3000/api/v1/notifications
```

**Request Headers:**
```
Content-Type: application/json
```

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

**Expected Response (Status: 201 Created):**
```json
{
  "status": "success",
  "data": {
    "msgid": "class-reminder-1733229000000",
    "studentid": 1,
    "category": "CLASS_REMINDER",
    "message": "Hey! Your Advanced JavaScript class with John Doe is starting at 3:30 PM. Don't be late!",
    "priority": "HIGH",
    "status": "UNREAD",
    "createdAt": "2024-12-03T15:15:00.123Z",
    "deliveryStrategy": "REAL_TIME",
    "metadata": {
      "sessionId": 101,
      "courseId": 1,
      "courseName": "Advanced JavaScript",
      "startTime": "2024-12-03T15:30:00Z",
      "instructorName": "John Doe",
      "sessionLink": "https://zoom.vedantu.com/meeting/class-101"
    }
  }
}
```

**MongoDB Verification:**
```bash
docker exec -it vedantu-mongo mongosh
use vedantu_notifications
db.notifications.findOne({msgid: "class-reminder-1733229000000"})
```

**Output:**
```javascript
{
  _id: ObjectId("674a1b2c3d4e5f6a7b8c9d0e"),
  msgid: 'class-reminder-1733229000000',
  studentid: 1,
  category: 'CLASS_REMINDER',
  message: 'Hey! Your Advanced JavaScript class with John Doe is starting at 3:30 PM. Don\'t be late!',
  priority: 'HIGH',
  status: 'UNREAD',
  createdAt: ISODate("2024-12-03T15:15:00.123Z"),
  deliveryStrategy: 'REAL_TIME',
  metadata: {
    sessionId: 101,
    courseId: 1,
    courseName: 'Advanced JavaScript',
    startTime: '2024-12-03T15:30:00Z',
    instructorName: 'John Doe',
    sessionLink: 'https://zoom.vedantu.com/meeting/class-101'
  }
}
```

---

### Test Case 2: Create Test Assessment Notification

**HTTP Method:** `POST`

**URL:**
```
http://localhost:3000/api/v1/notifications
```

**Request Body:**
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

**Expected Response (Status: 201 Created):**
```json
{
  "status": "success",
  "data": {
    "msgid": "test-assessment-1733228400000",
    "studentid": 2,
    "category": "TEST_ASSESSMENT",
    "message": "Great! Your test 'JavaScript Fundamentals Quiz' has been evaluated. Check your detailed report and performance analysis.",
    "priority": "MEDIUM",
    "status": "UNREAD",
    "createdAt": "2024-12-03T14:15:00.456Z",
    "deliveryStrategy": "REAL_TIME",
    "metadata": {
      "testId": 201,
      "courseId": 1,
      "testName": "JavaScript Fundamentals Quiz",
      "reportUrl": "https://vedantu.com/reports/test-201",
      "completedAt": "2024-12-03T14:00:00Z"
    }
  }
}
```

---

### Test Case 3: Create Remedial Material Notification

**HTTP Method:** `POST`

**URL:**
```
http://localhost:3000/api/v1/notifications
```

**Request Body:**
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

**Expected Response (Status: 201 Created):**
```json
{
  "status": "success",
  "data": {
    "msgid": "remedial-1733228400000",
    "studentid": 3,
    "category": "REMEDIAL",
    "message": "Your score in 'JavaScript Fundamentals Quiz' is 32/80 (40%). Watch this video to strengthen your concepts: JavaScript Loops Explained",
    "priority": "HIGH",
    "status": "UNREAD",
    "createdAt": "2024-12-03T14:15:00.789Z",
    "deliveryStrategy": "REAL_TIME",
    "metadata": {
      "testId": 201,
      "courseId": 1,
      "testName": "JavaScript Fundamentals Quiz",
      "score": 32,
      "maxScore": 80,
      "percentage": 40,
      "videoUrl": "https://vedantu.com/videos/js-loops"
    }
  }
}
```

---

### Test Case 4: Get Notification Feed

**HTTP Method:** `GET`

**URL:**
```
http://localhost:3000/api/v1/notifications?studentId=1&limit=10&offset=0
```

**Request Headers:**
```
(None required)
```

**Expected Response (Status: 200 OK):**
```json
{
  "status": "success",
  "data": {
    "notifications": [
      {
        "msgid": "class-reminder-1733229000000",
        "studentid": 1,
        "category": "CLASS_REMINDER",
        "message": "Hey! Your Advanced JavaScript class with John Doe is starting at 3:30 PM. Don't be late!",
        "priority": "HIGH",
        "status": "UNREAD",
        "createdAt": "2024-12-03T15:15:00.123Z"
      },
      {
        "msgid": "missed-session-1733227200000",
        "studentid": 1,
        "category": "MISSED_SESSION",
        "message": "You missed the React Masterclass session on Dec 2. Watch the recording to catch up.",
        "priority": "MEDIUM",
        "status": "UNREAD",
        "createdAt": "2024-12-02T10:00:00.000Z"
      }
    ],
    "total": 2,
    "unreadCount": 2,
    "page": 1,
    "limit": 10
  }
}
```

---

### Test Case 5: Mark Notification as Read

**HTTP Method:** `PATCH`

**URL:**
```
http://localhost:3000/api/v1/notifications/class-reminder-1733229000000/read
```

**Request Body:**
```json
(Empty - no body needed)
```

**Expected Response (Status: 200 OK):**
```json
{
  "status": "success",
  "message": "Notification marked as read",
  "data": {
    "msgid": "class-reminder-1733229000000",
    "status": "READ",
    "readAt": "2024-12-03T15:20:00.000Z"
  }
}
```

**Verify in MongoDB:**
```bash
docker exec -it vedantu-mongo mongosh
use vedantu_notifications
db.notifications.findOne({msgid: "class-reminder-1733229000000"})
```

**Output:**
```javascript
{
  _id: ObjectId("674a1b2c3d4e5f6a7b8c9d0e"),
  msgid: 'class-reminder-1733229000000',
  status: 'READ',
  readAt: ISODate("2024-12-03T15:20:00.000Z"),
  // ... other fields
}
```

---

### Test Case 6: Delete Notification

**HTTP Method:** `DELETE`

**URL:**
```
http://localhost:3000/api/v1/notifications/class-reminder-1733229000000
```

**Request Body:**
```json
(Empty - no body needed)
```

**Expected Response (Status: 200 OK):**
```json
{
  "status": "success",
  "message": "Notification deleted successfully",
  "data": {
    "msgid": "class-reminder-1733229000000",
    "deletedAt": "2024-12-03T15:25:00.000Z"
  }
}
```

**Verify Deletion - Get Feed Again:**

**URL:**
```
http://localhost:3000/api/v1/notifications?studentId=1&limit=10&offset=0
```

**Expected Response (Status: 200 OK):**
```json
{
  "status": "success",
  "data": {
    "notifications": [
      {
        "msgid": "missed-session-1733227200000",
        "studentid": 1,
        "category": "MISSED_SESSION",
        "message": "You missed the React Masterclass session on Dec 2. Watch the recording to catch up.",
        "priority": "MEDIUM",
        "status": "UNREAD",
        "createdAt": "2024-12-02T10:00:00.000Z"
      }
    ],
    "total": 1,
    "unreadCount": 1,
    "page": 1,
    "limit": 10
  }
}
```

*Note: The first notification is now deleted, so only 1 remains*

---

## 📊 Complete Test Sequence Summary

| Step | Action | Input | Expected Output |
|------|--------|-------|-----------------|
| 1 | Create Class Reminder | POST with CLASS_REMINDER | 201 Created, msgid returned |
| 2 | Create Test Assessment | POST with TEST_ASSESSMENT | 201 Created, msgid returned |
| 3 | Create Remedial | POST with REMEDIAL | 201 Created, msgid returned |
| 4 | Get Feed | GET /notifications?studentId=1 | 200 OK, 3 notifications |
| 5 | Mark as Read | PATCH /notifications/{msgid}/read | 200 OK, status = READ |
| 6 | Get Feed Updated | GET /notifications?studentId=1 | 200 OK, unreadCount = 2 |
| 7 | Delete | DELETE /notifications/{msgid} | 200 OK, deleted |
| 8 | Get Feed Final | GET /notifications?studentId=1 | 200 OK, 2 notifications |

---

## ✅ All Tests Passed Indicators

Look for these success signs:

1. ✅ **All HTTP Status Codes are 2xx** (201 Created, 200 OK)
2. ✅ **MongoDB shows data persisting** (findOne returns documents)
3. ✅ **Feed counts update correctly** (total and unreadCount change)
4. ✅ **Status transitions work** (UNREAD → READ → potentially DELETED)
5. ✅ **No error messages** in responses

---

## 🆘 Common Issues & Diagnostics

### Issue: Port Already in Use

**Symptom:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
```bash
lsof -ti:3000 | xargs kill -9
```

---

### Issue: Cannot Connect to MongoDB

**Symptom:**
```
MongoServerError: connect ECONNREFUSED 127.0.0.1:27017
```

**Diagnostic:**
```bash
docker exec -it vedantu-mongo mongosh
```

**Solution:**
```bash
docker-compose restart vedantu-mongo
```

---

### Issue: PostgreSQL Connection Refused

**Symptom:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Diagnostic:**
```bash
docker exec -it vedantu-postgres psql -U postgres -c "SELECT 1"
```

**Solution:**
```bash
docker-compose down -v
docker-compose up -d
```

---

## 📝 How to Use This Document

1. **Before Testing:** Review the expected inputs and outputs
2. **During Testing:** Paste exact inputs into Postman/Terminal and compare outputs
3. **After Testing:** If outputs match, ✅ tests pass. If different, check troubleshooting section


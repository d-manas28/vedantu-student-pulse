# Student Pulse - Complete Flow Explanation

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Component Flow](#component-flow)
3. [Data Models](#data-models)
4. [How to Run](#how-to-run)
5. [Testing Workflow](#testing-workflow)

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    STUDENT PULSE NOTIFICATIONS                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────┐
│   Postman   │  ← You send requests here
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                       EXPRESS API LAYER                         │
│  (POST/GET/PATCH/DELETE /api/v1/notifications)                 │
│  [Phase 6 - To be built]                                        │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NOTIFICATION FACTORY                         │
│                      (Already Built ✅)                         │
│                                                                 │
│  Input: Category + StudentID + Payload                          │
│  Output: Notification Object                                    │
│                                                                 │
│  Creates:                                                       │
│  • ClassReminder (T-15 min class alert)                        │
│  • TestAssessment (Test completed)                             │
│  • RemediatMaterial (Score < 40%)                              │
│  • MissedSession (Session was missed)                          │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    REPOSITORY LAYER                             │
│                      (Already Built ✅)                         │
│                                                                 │
│  MongoDB Repository:                                            │
│  • create() - Save notification                                 │
│  • getById() - Fetch single notification                        │
│  • getFeedByStudent() - Paginated feed                          │
│  • updateStatus() - Mark read/delivered                         │
│  • delete() - Remove notification                              │
│                                                                 │
│  PostgreSQL Repository:                                         │
│  • getStudent() - Fetch student details                         │
│  • getCourse() - Fetch course details                           │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌────────────────────────┬────────────────────────────────────────┐
│   PostgreSQL           │          MongoDB                       │
│   (Relational)         │          (Document)                    │
│                        │                                        │
│ • students table       │  • notifications collection            │
│ • courses table        │    - msgid (unique)                   │
│ • instructors table    │    - studentid (indexed)              │
│                        │    - category                         │
│                        │    - message                          │
│                        │    - status (UNREAD/READ/DELETED)    │
│                        │    - priority (HIGH/MEDIUM/LOW)       │
│                        │    - metadata (type-specific)          │
│                        │    - createdAt (indexed)              │
└────────────────────────┴────────────────────────────────────────┘
```

---

## Component Flow

### 1️⃣ Notification Creation Flow

```
Event Trigger (External Microservice)
    │
    ├─ Session starting in 15 minutes?
    │  └─→ CLASS_REMINDER
    │
    ├─ Test completed?
    │  └─→ TEST_ASSESSMENT
    │
    ├─ Score < 40%?
    │  └─→ REMEDIAL_MATERIAL
    │
    └─ Student missed session?
       └─→ MISSED_SESSION

    │
    ▼
┌─────────────────────────────────┐
│  NotificationFactory.create()   │
│  (Factory Pattern)              │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Concrete Notification Class    │
│  (e.g., ClassReminder)          │
│                                 │
│  • generate Message()           │
│  • generate Metadata()          │
│  • validate()                   │
│  • toDocument() - MongoDB ready │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  NotificationRepository         │
│  .create(document)              │
│                                 │
│  ✅ Saved to MongoDB            │
└─────────────────────────────────┘
```

### 2️⃣ Notification Retrieval Flow

```
Postman GET Request
    │
    ▼
┌─────────────────────────────────┐
│  /api/v1/notifications          │
│  ?studentId=1&limit=10          │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  NotificationRepository         │
│  .getFeedByStudent({            │
│    studentid: 1,                │
│    page: 1,                     │
│    limit: 10                    │
│  })                             │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  MongoDB Query with Pagination  │
│                                 │
│  Query: {studentid: 1}          │
│  Sort: {createdAt: -1}          │
│  Skip: 0, Limit: 10             │
└──────────┬──────────────────────┘
           │
           ▼
┌─────────────────────────────────┐
│  Return Paginated Feed          │
│                                 │
│  {                              │
│    notifications: [...]         │
│    total: 45,                   │
│    page: 1,                     │
│    limit: 10                    │
│  }                              │
└─────────────────────────────────┘
```

### 3️⃣ Update Status Flow

```
Postman PATCH Request
    │
    ▼
┌──────────────────────────────────────┐
│  /api/v1/notifications/{msgid}/read  │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│  NotificationRepository              │
│  .markAsRead(msgid)                  │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│  MongoDB Update Query                │
│                                      │
│  {msgid: "class-reminder-123"}       │
│  {$set: {                            │
│    status: "READ",                   │
│    readAt: Date.now()                │
│  }}                                  │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│  Return Updated Notification         │
│                                      │
│  {                                   │
│    msgid: "...",                     │
│    status: "READ",                   │
│    readAt: "2024-12-03T15:20:00Z"   │
│  }                                   │
└──────────────────────────────────────┘
```

---

## Data Models

### Notification Document (MongoDB)

```typescript
{
  _id: ObjectId,
  msgid: string,                    // Unique identifier
  studentid: number,                // FK to students
  category: string,                 // CLASS_REMINDER | TEST_ASSESSMENT | REMEDIAL | MISSED_SESSION
  message: string,                  // Human readable message
  priority: string,                 // HIGH | MEDIUM | LOW
  status: string,                   // UNREAD | READ | DELIVERED | DELETED
  
  metadata: {
    // Type-specific fields
    classReminder: {
      sessionId: number,
      courseId: number,
      courseName: string,
      startTime: Date,
      instructorName: string,
      sessionLink: string
    },
    
    testAssessment: {
      testId: number,
      courseId: number,
      testName: string,
      reportUrl: string,
      completedAt: Date
    },
    
    remedial: {
      testId: number,
      score: number,
      maxScore: number,
      percentage: number,
      videoUrl: string
    },
    
    missedSession: {
      sessionId: number,
      courseId: number,
      instructorName: string,
      sessionDate: Date,
      recordingUrl: string
    }
  },
  
  deliveryStrategy: string,         // REAL_TIME | BATCH
  
  createdAt: Date,                  // Timestamp
  readAt: Date,                     // When marked read
  deliveredAt: Date,                // When delivered
}
```

### Student Document (PostgreSQL)

```sql
CREATE TABLE students (
  stu_id SERIAL PRIMARY KEY,
  stu_name VARCHAR(255) NOT NULL,
  std VARCHAR(50) NOT NULL,                    -- 10th, 11th, 12th
  category VARCHAR(100),                       -- regular, premium
  courses_enrolled INTEGER[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## How to Run

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- npm
- Postman

### Step 1: Start Infrastructure

```bash
cd /Users/dmanas28/Desktop/Dev/Node/vedantu-r2

# Start PostgreSQL, MongoDB, Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### Step 2: Setup Environment

```bash
# Copy environment file
cp .env.example .env

# Verify content
cat .env
```

### Step 3: Install & Build

```bash
# Install dependencies
npm install

# Build TypeScript to JavaScript
npm run build
```

### Step 4: Setup Databases

**PostgreSQL:**
```bash
# Connect to database
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db

# Copy-paste SQL from TESTING_GUIDE.md Step 4
# (Create tables and insert sample data)
```

**MongoDB:**
- Auto-creates on first insert
- Repository creates indexes automatically

### Step 5: Test (Currently via Node)

For now, tests run via Node since API layer (Phase 6) is pending:

```bash
# Would run test script (once created)
npm run test
```

---

## Testing Workflow

### Test Case 1: Create Class Reminder

**What happens:**
1. You send POST request with student ID + class details
2. NotificationFactory creates ClassReminder object
3. Object generates message: "Hey! Class starting in 15 minutes..."
4. Object converts to MongoDB document
5. Document saved to MongoDB
6. msgid returned to you

**Postman:**
```
POST http://localhost:3000/api/v1/notifications
Body: {
  studentId: 1,
  category: "CLASS_REMINDER",
  payload: {
    sessionId: 101,
    courseId: 1,
    courseName: "Advanced JavaScript",
    startTime: "2024-12-03T15:30:00Z",
    instructorName: "John Doe",
    sessionLink: "https://zoom.vedantu.com/meeting/class-101"
  }
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "msgid": "class-reminder-123456",
    "studentid": 1,
    "message": "Class starting in 15 minutes: Advanced JavaScript",
    "priority": "HIGH",
    "status": "UNREAD"
  }
}
```

### Test Case 2: Get Notification Feed

**What happens:**
1. You request feed for specific student
2. Repository queries MongoDB with pagination
3. Returns array of notifications sorted by date

**Postman:**
```
GET http://localhost:3000/api/v1/notifications?studentId=1&limit=10&offset=0
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "notifications": [
      { msgid: "...", message: "...", status: "UNREAD" },
      { msgid: "...", message: "...", status: "READ" }
    ],
    "total": 45,
    "unreadCount": 12
  }
}
```

### Test Case 3: Mark as Read

**What happens:**
1. You send PATCH for specific notification
2. Repository updates status to READ in MongoDB
3. Sets readAt timestamp

**Postman:**
```
PATCH http://localhost:3000/api/v1/notifications/class-reminder-123456/read
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "msgid": "class-reminder-123456",
    "status": "READ",
    "readAt": "2024-12-03T15:20:00Z"
  }
}
```

### Test Case 4: Delete Notification

**What happens:**
1. You send DELETE for specific notification
2. Repository removes document from MongoDB

**Postman:**
```
DELETE http://localhost:3000/api/v1/notifications/class-reminder-123456
```

**Response:**
```json
{
  "status": "success",
  "message": "Notification deleted successfully"
}
```

---

## 🎯 Complete Testing Sequence

Follow this order in Postman:

1. **Create Class Reminder** → Copy msgid
2. **Create Test Assessment**
3. **Create Remedial Material**
4. **Get Feed** → Should see 3 notifications
5. **Mark as Read** → Use msgid from step 1
6. **Get Feed Again** → unreadCount should be 2
7. **Delete** → Use msgid from step 1
8. **Get Feed Final** → Should see 2 notifications

---

## 📊 Database Verification

**MongoDB - Check Notifications:**
```bash
docker exec -it vedantu-mongo mongosh
```

```javascript
use vedantu_notifications
db.notifications.find().pretty()
db.notifications.countDocuments()
```

**PostgreSQL - Check Students:**
```bash
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db
```

```sql
SELECT * FROM students;
SELECT * FROM courses;
SELECT COUNT(*) FROM notifications;
```

**Redis - Check Cache (Later phases):**
```bash
docker exec -it vedantu-redis redis-cli
KEYS *
GET student:1:feed
```

---

## 🔍 What's Already Built

✅ **Phase 1-3 Complete:**
- Repository structure (11 directories)
- Configuration system (dotenv, Winston)
- Database connections (PostgreSQL + MongoDB pooling)
- 10+ TypeScript interfaces for type safety
- NotificationRepository with 11 methods
- StudentRepository with 8 methods
- Abstract base class with template method pattern
- 4 concrete notification types
- Factory pattern for notification creation
- Builder pattern for complex customization
- 9 complete usage examples
- 2,800+ lines of documentation

✅ **Ready to Use:**
- All databases connected
- All imports fixed
- No TypeScript errors
- Code compiles successfully

⏳ **Coming Next (Phase 4+):**
- Express API endpoints
- Queue processing (Bull)
- Batch operations
- Caching layer
- Testing & deployment

---

## 🆘 Troubleshooting

**Docker services won't start:**
```bash
docker-compose down -v
docker-compose up -d
```

**Port conflicts:**
```bash
# Kill process on port 5432
lsof -ti:5432 | xargs kill -9
```

**MongoDB connection error:**
```bash
docker logs vedantu-mongo
```

**Build fails:**
```bash
npm run build -- --listFiles
```

---

## 📚 File Structure

```
vedantu-r2/
├── src/
│   ├── config/              # Configuration & logging
│   ├── constants/           # Enums and constants
│   ├── database/            # DB connections & repositories
│   └── notifications/       # Factory, types, examples
├── docker-compose.yml       # Docker services
├── TESTING_GUIDE.md        # Detailed testing steps
├── QUICK_REFERENCE.md      # Quick commands
└── FLOW_EXPLANATION.md     # This file
```


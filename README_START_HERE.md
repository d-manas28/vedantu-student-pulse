# 🚀 Student Pulse - START HERE

## What You Have

A complete **notification feed system** (like LinkedIn/Facebook notifications) built for an EdTech platform (Vedantu).

### What's Already Built ✅

- **Database Layer**: PostgreSQL + MongoDB connections with pooling
- **Repository Pattern**: Full CRUD operations for notifications
- **Notification Factory**: Creates 4 types of notifications (ClassReminder, TestAssessment, Remedial, MissedSession)
- **Type System**: 100% TypeScript with strict type checking
- **Logging**: Winston logger for debugging
- **Configuration**: Environment-based config system

### What's Pending ⏳

- **API Endpoints**: Express REST API (Phase 6)
- **Queue System**: Bull for async processing (Phase 5)
- **Services**: Business logic layer (Phase 4)

---

## 🎯 Quick Start (5 Minutes)

### 1. Start Infrastructure
```bash
cd /Users/dmanas28/Desktop/Dev/Node/vedantu-r2
docker-compose up -d
```

### 2. Setup Environment
```bash
cp .env.example .env
```

### 3. Build Code
```bash
npm install
npm run build
```

### 4. Setup Database (PostgreSQL only - copy-paste SQL)
```bash
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db
```

Then run SQL from: `TESTING_GUIDE.md` → Step 4

### 5. Test with Postman
- Open **TESTING_GUIDE.md** 
- Follow the **6 test cases**
- Each one shows exact POST/GET/PATCH/DELETE requests

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| **FLOW_EXPLANATION.md** | Understand how system works (READ THIS FIRST) |
| **TESTING_GUIDE.md** | Step-by-step setup + 6 Postman test cases |
| **QUICK_REFERENCE.md** | One-page command reference |
| **docker-compose.yml** | Infrastructure config |

---

## 🔄 Data Flow

```
Your Postman Request
    ↓
Notification Factory (creates notification object)
    ↓
Repository (saves to MongoDB)
    ↓
You get response with msgid
    ↓
Use msgid to get/update/delete notifications
```

---

## 🧪 Testing Overview

### Test Case 1: Create Class Reminder
**Request:** POST to create notification for upcoming class
**Response:** Get msgid + notification details

### Test Case 2: Create Test Assessment  
**Request:** POST to notify student test is complete
**Response:** Notification saved

### Test Case 3: Create Remedial Material
**Request:** POST to send study resources if score < 40%
**Response:** Notification with video links

### Test Case 4: Get Feed
**Request:** GET to retrieve all notifications for student
**Response:** Paginated list of notifications

### Test Case 5: Mark as Read
**Request:** PATCH to mark notification as read
**Response:** Updated notification

### Test Case 6: Delete
**Request:** DELETE to remove notification
**Response:** Confirmation

---

## 📊 Architecture

```
┌─────────────────────────────────────┐
│      Postman (Your Test Tool)       │
└──────────────────┬──────────────────┘
                   │
                   ▼
         ┌─────────────────────┐
         │  Notification       │
         │  Factory Pattern    │
         └──────────┬──────────┘
                    │
                    ▼
         ┌─────────────────────┐
         │  Repository Layer   │
         │  (CRUD operations)  │
         └──────────┬──────────┘
                    │
         ┌──────────┴──────────┐
         ▼                     ▼
      PostgreSQL           MongoDB
    (Students)         (Notifications)
```

---

## ✅ Verification Checklist

- [ ] Docker services running (`docker-compose ps`)
- [ ] PostgreSQL has student data
- [ ] npm packages installed (`npm install`)
- [ ] TypeScript builds (`npm run build`)
- [ ] .env file exists and has correct values
- [ ] Can connect to MongoDB (`docker exec -it vedantu-mongo mongosh`)

---

## 🎓 What to Learn

1. **Factory Pattern**: How NotificationFactory creates different notification types
2. **Repository Pattern**: How data access is abstracted from business logic
3. **Type Safety**: 100% TypeScript with strict mode
4. **Database Design**: When to use PostgreSQL (relational) vs MongoDB (document)
5. **Connection Pooling**: How to manage database connections efficiently

---

## 🔗 Next Steps

1. Read: `FLOW_EXPLANATION.md` (understand system)
2. Follow: `TESTING_GUIDE.md` (run setup + tests)
3. Explore: Source code in `src/` directory
4. Contribute: Add Phase 4 (Services) or Phase 5 (Queue)

---

## 📞 Common Issues

**Port Already in Use:**
```bash
lsof -ti:5432 | xargs kill -9  # PostgreSQL
lsof -ti:27017 | xargs kill -9 # MongoDB
```

**Can't Connect to Database:**
```bash
docker-compose down -v
docker-compose up -d
```

**TypeScript Errors:**
```bash
npm run build -- --listFiles
```

---

## 📝 Files Created/Modified

- ✅ `docker-compose.yml` - Docker infrastructure
- ✅ `TESTING_GUIDE.md` - Testing with 6 Postman cases
- ✅ `FLOW_EXPLANATION.md` - Complete system explanation
- ✅ `QUICK_REFERENCE.md` - Command reference
- ✅ `README_START_HERE.md` - This file

---

**Ready? Start with `FLOW_EXPLANATION.md` →**

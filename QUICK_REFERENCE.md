# Quick Reference - Docker & Testing

## 🚀 One-Command Start

```bash
# 1. Start Docker services
docker-compose up -d

# 2. Install dependencies
npm install

# 3. Build TypeScript
npm run build

# 4. Run tests
npm run test
```

---

## 🐳 Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Connect to PostgreSQL
docker exec -it vedantu-postgres psql -U postgres -d vedantu_db

# Connect to MongoDB
docker exec -it vedantu-mongo mongosh

# Connect to Redis
docker exec -it vedantu-redis redis-cli
```

---

## 🧪 Postman Quick URLs

| Test Case | Method | URL | Body |
|-----------|--------|-----|------|
| Create Class Reminder | POST | `localhost:3000/api/v1/notifications` | See TESTING_GUIDE.md |
| Get Feed | GET | `localhost:3000/api/v1/notifications?studentId=1&limit=10&offset=0` | - |
| Mark Read | PATCH | `localhost:3000/api/v1/notifications/{msgid}/read` | - |
| Delete | DELETE | `localhost:3000/api/v1/notifications/{msgid}` | - |

---

## 📊 Database Sample Queries

**PostgreSQL - Get Students:**
```sql
SELECT * FROM students;
```

**MongoDB - Get Notifications:**
```javascript
db.notifications.find().pretty()
```

**Redis - Check Cache:**
```
redis-cli GET "student:1:feed"
```

---

## 🔄 Complete Test Sequence

1. Start Docker: `docker-compose up -d`
2. Setup PostgreSQL (see TESTING_GUIDE.md Step 4)
3. Install deps: `npm install`
4. Build: `npm run build`
5. Open Postman and follow 6 test cases (see TESTING_GUIDE.md)

---

## 🛑 Troubleshooting

**Port already in use:**
```bash
# Kill process on port 5432
lsof -ti:5432 | xargs kill -9
```

**MongoDB connection error:**
```bash
docker logs vedantu-mongo
```

**PostgreSQL authentication failed:**
```bash
docker exec -it vedantu-postgres psql -U postgres
```


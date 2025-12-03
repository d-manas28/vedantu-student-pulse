# Project Structure Overview

## Current Repository State

```
vedantu-r2/
│
├── 📄 README.md                          # Project overview & setup guide
├── 📄 PROGRESS.md                        # Phases 1-2 completion summary
├── 📄 PHASE3_COMPLETION.md               # Phase 3 completion details
├── 📄 package.json                       # Dependencies (updated)
├── 📄 tsconfig.json                      # TypeScript configuration
├── 📄 .env.example                       # Environment variables template
│
├── src/
│   ├── 📁 config/
│   │   ├── index.ts                      # Main configuration loader
│   │   └── logger.ts                     # Winston logger setup
│   │
│   ├── 📁 constants/
│   │   └── index.ts                      # Enums: Categories, Status, Priority, etc.
│   │
│   ├── 📁 database/
│   │   ├── connections.ts                # PostgreSQL connection pooling
│   │   ├── mongoConnection.ts            # MongoDB connection pooling
│   │   ├── 📁 models/
│   │   │   └── interfaces.ts             # TypeScript interfaces for all entities
│   │   └── 📁 repositories/
│   │       ├── notificationRepository.ts # INotificationRepository (MongoDB)
│   │       └── studentRepository.ts      # IStudentRepository (PostgreSQL)
│   │
│   ├── 📁 notifications/
│   │   ├── index.ts                      # Central export point
│   │   ├── 📁 types/
│   │   │   ├── baseNotification.ts       # Abstract base class
│   │   │   ├── classReminder.ts          # ClassReminder implementation
│   │   │   ├── testAssessment.ts         # TestAssessment implementation
│   │   │   ├── remedialMaterial.ts       # RemediatMaterial implementation
│   │   │   ├── missedSession.ts          # MissedSession implementation
│   │   │   └── index.ts                  # Type exports
│   │   └── 📁 factories/
│   │       ├── notificationFactory.ts    # Factory pattern implementation
│   │       └── examples.ts               # Usage examples (9 scenarios)
│   │
│   ├── 📁 queue/                         # [UPCOMING PHASE 4]
│   │   ├── queueManager.ts
│   │   ├── 📁 processors/
│   │   │   ├── notificationProcessor.ts
│   │   │   └── batchProcessor.ts
│   │   └── 📁 producers/
│   │       └── notificationProducer.ts
│   │
│   ├── 📁 services/                      # [UPCOMING PHASE 4]
│   │   ├── notificationService.ts
│   │   ├── feedService.ts
│   │   └── batchService.ts
│   │
│   ├── 📁 cache/                         # [UPCOMING PHASE 5]
│   │   ├── redisClient.ts
│   │   └── cacheService.ts
│   │
│   ├── 📁 middleware/                    # [UPCOMING PHASE 6]
│   │   ├── errorHandler.ts
│   │   ├── validateRequest.ts
│   │   ├── logging.ts
│   │   └── auth.ts
│   │
│   ├── 📁 routes/                        # [UPCOMING PHASE 6]
│   │   ├── index.ts
│   │   ├── notificationRoutes.ts
│   │   └── healthRoutes.ts
│   │
│   ├── 📁 utils/                         # [UPCOMING PHASE 6]
│   │   ├── validators.ts
│   │   ├── errorHandler.ts
│   │   ├── idempotency.ts
│   │   └── helpers.ts
│   │
│   ├── 📁 jobs/                          # [UPCOMING PHASE 7]
│   │   ├── missedSessionJob.ts
│   │   ├── dailySummaryJob.ts
│   │   └── jobScheduler.ts
│   │
│   └── app.ts                            # Express app initialization [UPCOMING]
│
├── migrations/                           # Database migration files
│
├── tests/                                # Unit & integration tests
│
├── docs/
│   ├── ARCHITECTURE.md                   # Detailed architecture
│   ├── NOTIFICATIONS.md                  # Notification types & factory
│   ├── API.md                            # [UPCOMING]
│   ├── DATABASE.md                       # [UPCOMING]
│   └── DEPLOYMENT.md                     # [UPCOMING]
│
└── logs/                                 # Log files (created at runtime)
```

## Implementation Timeline

### ✅ Phase 1: Repository Structure (COMPLETED)
- Project folder hierarchy
- Directory organization
- File structure planning

### ✅ Phase 2: Foundation & Infrastructure (COMPLETED)
**Configuration:**
- Config loader with environment variables
- Winston logger setup
- TypeScript configuration

**Database Layer:**
- PostgreSQL connection pooling
- MongoDB connection pooling
- Connection management with health checks

**Data Models:**
- Comprehensive TypeScript interfaces
- MongoDB notification schema
- PostgreSQL entity schemas

**Repository Layer:**
- `NotificationRepository` for MongoDB operations
- `StudentRepository` for PostgreSQL operations
- CRUD operations with optimized queries
- Strategic indexing for performance

### ✅ Phase 3: Notification Types & Factory (COMPLETED)
**Core Implementation:**
- Abstract `BaseNotification` class with template method pattern
- 4 concrete notification types with specific logic
- Factory pattern for flexible creation
- Builder pattern for advanced scenarios

**Notification Types:**
1. **ClassReminder** - Real-time session reminders
2. **TestAssessment** - Test report notifications
3. **RemediatMaterial** - Remedial resources for low scores
4. **MissedSession** - Batch notifications for missed sessions

**Factory Features:**
- Type-safe notification creation
- Batch creation support
- Builder pattern for customization
- Exhaustive type checking
- Validation and error handling

**Documentation:**
- Comprehensive examples (9 scenarios)
- API reference
- Integration patterns
- Testing guidelines

### ⏳ Phase 4: Services Layer (NEXT)
**Planned Components:**
1. `NotificationService` - Core notification operations
2. `FeedService` - Pagination, filtering, sorting
3. `BatchService` - Scheduled batch generation
4. `CacheService` - Redis caching operations

**Key Methods:**
- `NotificationService`:
  - `createNotification()`
  - `getNotification()`
  - `updateStatus()`
  - `deleteNotification()`

- `FeedService`:
  - `getFeed(studentId, page, limit)`
  - `getCountByStatus()`
  - `searchNotifications()`

- `BatchService`:
  - `generateMissedSessionNotifications()`
  - `generateDailySummaryNotifications()`

- `CacheService`:
  - `get(key)`
  - `set(key, value, ttl)`
  - `invalidate(key)`
  - `invalidatePattern(pattern)`

### ⏳ Phase 5: Queue & Async Processing
**Planned Components:**
1. Bull queue setup
2. Notification processor
3. Batch processor
4. Event producer
5. Dead letter queue handling

### ⏳ Phase 6: Caching Layer
**Planned Components:**
1. Redis client wrapper
2. Cache-aside pattern
3. TTL management
4. Cache invalidation strategies

### ⏳ Phase 7: API Layer
**Planned Endpoints:**
- `GET /api/v1/notifications` - Fetch feed
- `GET /api/v1/notifications/count` - Get counts by status
- `PATCH /api/v1/notifications/:msgid/read` - Mark as read
- `PATCH /api/v1/notifications/read-all` - Mark all as read
- `DELETE /api/v1/notifications/:msgid` - Delete
- `GET /health` - Health check

### ⏳ Phase 8: Scheduled Jobs
**Planned Jobs:**
1. Missed session batch generator (27th Dec 12:00 AM)
2. Daily summary generator (28th Dec 8:30 AM)
3. Cleanup job for old notifications

### ⏳ Phase 9: Testing & Deployment
- Unit tests for all components
- Integration tests
- E2E tests
- Docker containerization
- Deployment guides

## Code Metrics

### Current Status
- **Files Created:** 22
- **Lines of Code:** 3,500+
- **Dependencies:** 20+
- **TypeScript:** 100%
- **Type Safety:** Strict mode enabled

### Breakdown by Phase
| Phase | Files | Lines | Status |
|-------|-------|-------|--------|
| 1-2 | 13 | 1,200 | ✅ Done |
| 3 | 9 | 2,300 | ✅ Done |
| 4-8 | - | - | ⏳ Upcoming |

## Key Architectural Decisions

### 1. Dual Database Approach
- **PostgreSQL** for relational data (students, courses, instructors)
- **MongoDB** for flexible notification documents

### 2. Connection Pooling
- Prevents connection exhaustion under load
- Configurable pool sizes (5-20 for PG, 10-50 for MongoDB)
- Automatic health checks and error handling

### 3. Repository Pattern
- Abstracts data access logic
- Enables easy database switching
- Improves testability

### 4. Factory Pattern
- Centralizes notification creation
- Enables polymorphic handling
- Supports extensibility

### 5. Strategy Pattern
- Different delivery strategies per notification type
- Runtime selection based on category
- Real-time vs Batch processing

### 6. Asynchronous Processing
- Queue-based architecture for scalability
- Event-driven notifications
- Non-blocking operations

### 7. Caching Strategy
- Redis with 10-minute TTL
- Cache-aside pattern for performance
- Automatic invalidation on writes

## Database Schema Overview

### MongoDB - Notifications
```
{
  _id: UUID,
  msgid: Number (unique),
  studentid: Number,
  category: String (CLASS_REMINDER | TEST_ASSESSMENT | REMEDIAL | MISSED_SESSION),
  status: String (fresh | unread | delivered | read),
  message: String,
  metadata: {...},
  createdAt: Date,
  updatedAt: Date,
  readAt?: Date,
  deliveredAt?: Date
}

Indexes:
- { studentid: 1, status: 1 }
- { studentid: 1, createdAt: -1 }
- { status: 1 }
- { msgid: 1 }
```

### PostgreSQL - Students
```
stu_id (PK): SERIAL
stu_name: VARCHAR(255)
std: VARCHAR(50)
category: VARCHAR(100)
courses_enrolled: INTEGER[] (FK to courses)
created_at: TIMESTAMP
updated_at: TIMESTAMP

Indexes:
- PRIMARY KEY (stu_id)
- (std)
```

## Performance Characteristics

### Database Operations
- **Query Timeout:** 10 seconds (configurable)
- **Connection Timeout:** 2 seconds
- **Pool Connections:** 5-20 (PostgreSQL), 10-50 (MongoDB)

### Caching
- **TTL:** 10 minutes default
- **Strategy:** Cache-aside pattern
- **Invalidation:** Event-driven on writes

### Scalability
- Designed for 100k DAU
- Horizontal scaling ready
- Stateless service design
- Async/queue-based processing

## Testing Strategy

### Unit Tests
- Factory pattern creation
- Notification type generation
- Validation logic
- Repository operations

### Integration Tests
- End-to-end notification flow
- Database operations
- Cache invalidation
- Queue processing

### Performance Tests
- Bulk notification creation
- Query performance
- Cache hit rates
- Connection pool efficiency

## Next Phase Preview

**Phase 4: Services Layer** will implement:
1. Core business logic for notifications
2. Feed retrieval with pagination
3. Batch notification generation
4. Integration with factory and repository layers
5. Error handling and resilience patterns

The foundation is solid and ready for service implementation!

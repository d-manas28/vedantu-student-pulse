# Architecture Documentation

## Repository Structure

This document outlines the complete project structure for the Student Pulse Notification Feed Service.

### Core Directory Layout

```
src/
├── config/                          # Configuration & Setup
│   ├── index.ts                     # Main config loader
│   └── logger.ts                    # Winston logger setup
│
├── constants/                       # Enums & Constants
│   └── index.ts                     # Notification types, categories, defaults
│
├── database/                        # Data Layer
│   ├── connections.ts               # PostgreSQL connection pooling
│   ├── mongoConnection.ts           # MongoDB connection pooling
│   ├── models/
│   │   └── interfaces.ts            # TypeScript interfaces for all entities
│   └── repositories/
│       ├── notificationRepository.ts # MongoDB DAL (INotificationRepository)
│       └── studentRepository.ts     # PostgreSQL DAL (IStudentRepository)
│
├── notifications/                   # Notification Logic
│   ├── factories/
│   │   └── notificationFactory.ts   # Factory pattern for notification types
│   └── types/
│       ├── baseNotification.ts      # Abstract base class
│       ├── classReminder.ts         # ClassReminder implementation
│       ├── missedSession.ts         # MissedSession implementation
│       ├── testAssessment.ts        # TestAssessment implementation
│       └── remedialMaterial.ts      # RemediatMaterial implementation
│
├── queue/                           # Message Queue Processing
│   ├── queueManager.ts              # Bull queue initialization
│   ├── processors/
│   │   ├── notificationProcessor.ts # Process notifications from queue
│   │   └── batchProcessor.ts        # Batch notification processor
│   └── producers/
│       └── notificationProducer.ts  # Publish events to queue
│
├── services/                        # Business Logic Layer
│   ├── notificationService.ts       # Core notification operations
│   ├── feedService.ts               # Feed retrieval & filtering logic
│   └── batchService.ts              # Batch notification logic
│
├── cache/                           # Caching Layer
│   ├── redisClient.ts               # Redis connection & wrapper
│   └── cacheService.ts              # Cache operations with TTL
│
├── middleware/                      # Express Middleware
│   ├── errorHandler.ts              # Global error handling
│   ├── validateRequest.ts           # Request validation
│   ├── logging.ts                   # Request/response logging
│   └── auth.ts                      # Authentication (if needed)
│
├── routes/                          # API Routes
│   ├── index.ts                     # Route aggregator
│   ├── notificationRoutes.ts        # /api/v1/notifications endpoints
│   └── healthRoutes.ts              # Health check endpoints
│
├── utils/                           # Helper Functions
│   ├── validators.ts                # Input validators
│   ├── errorHandler.ts              # Custom error classes
│   ├── idempotency.ts               # Idempotent key handling
│   └── helpers.ts                   # Utility functions
│
├── jobs/                            # Scheduled Jobs (Cron)
│   ├── missedSessionJob.ts          # Daily missed sessions batch
│   ├── dailySummaryJob.ts           # Daily summary generation
│   └── jobScheduler.ts              # Cron job manager
│
└── app.ts                           # Express app initialization
```

### Database Schema

#### MongoDB - Notifications
```javascript
{
  _id: UUID,
  msgid: Number (autoincrement from DB),
  studentid: Number,
  category: STRING ("CLASS_REMINDER" | "TEST_ASSESSMENT" | "REMEDIAL" | "MISSED_SESSION"),
  status: ENUM ("fresh" | "unread" | "delivered" | "read"),
  message: String,
  metadata: {
    sessionId?: Number,
    testId?: Number,
    courseId?: Number,
    actionUrl?: String,
    videoUrl?: String,
    score?: Number
  },
  createdAt: Date,
  updatedAt: Date,
  readAt?: Date,
  deliveredAt?: Date
}

// Indexes:
// 1. { studentid: 1, status: 1 }        - FOR feed queries by status
// 2. { studentid: 1, createdAt: -1 }    - FOR chronological feed
// 3. { status: 1 }                      - FOR status filtering
// 4. { msgid: 1 }                       - FOR direct lookups (UNIQUE)
```

#### PostgreSQL - Supporting Tables

**students:**
```sql
stu_id (PK)      | SERIAL
stu_name         | VARCHAR(255)
std              | VARCHAR(50)
category         | VARCHAR(100)
courses_enrolled | INTEGER[] (array of course_ids)
created_at       | TIMESTAMP
updated_at       | TIMESTAMP
```

**courses:**
```sql
course_id        | SERIAL (PK)
course_name      | VARCHAR(255)
capacity         | INTEGER
currently_enrolled | INTEGER
instructor_id    | INTEGER (FK)
created_at       | TIMESTAMP
```

**instructors:**
```sql
instructor_id    | SERIAL (PK)
name             | VARCHAR(255)
email            | VARCHAR(255)
phone            | VARCHAR(20)
created_at       | TIMESTAMP
updated_at       | TIMESTAMP
```

## Notification Flow Diagram

### Real-Time Flow (Class Reminder)
```
Microservice                Queue            Notification Service
    │                        │                       │
    ├─> Publish Event ──────>│                       │
    │                        │                       │
    │                        ├─> Process ───────────>│
    │                        │                       │
    │                        │                       ├─> Save to MongoDB
    │                        │                       ├─> Invalidate Cache
    │                        │                       ├─> Send Push Notif (optional)
    │                        │                       └─> ACK to Queue
    │                        │<───────────────────────┘
    │                        │
    │                        └─> Next Event
```

### Batch Flow (Daily Summary - 27th Dec 12:00 AM)
```
Cron Scheduler           Batch Service         Notification Service
    │                       │                          │
    ├─> Trigger Job ──────>│                          │
    │                       │                          │
    │                       ├─> Fetch Data ──────────>│ (PostgreSQL)
    │                       │                          │
    │                       ├─> Generate Notifications │
    │                       │                          │
    │                       ├─> Bulk Insert ─────────>│ (MongoDB)
    │                       │                          │
    │                       ├─> Invalidate Cache      │
    │                       │                          │
    │                       └─> Complete
```

## Key Design Patterns

### 1. Factory Pattern
`NotificationFactory` creates different notification types based on category:
- ClassReminder
- TestAssessment
- RemediatMaterial
- MissedSession

### 2. Repository Pattern
Abstracts data access:
- `INotificationRepository` (MongoDB operations)
- `IStudentRepository` (PostgreSQL operations)

### 3. Dependency Injection
Constructor-based injection for services:
```typescript
class NotificationService {
  constructor(
    private notificationRepo: INotificationRepository,
    private cacheService: CacheService,
    private logger: Logger
  ) {}
}
```

### 4. Strategy Pattern
Different delivery strategies:
- RealTimeStrategy (instant delivery)
- BatchStrategy (scheduled batches)

### 5. Circuit Breaker
For external service calls with fallback mechanisms

## API Endpoints

### Notification Feed
- `GET /api/v1/notifications` - Fetch feed with pagination
- `GET /api/v1/notifications/count` - Get notification counts by status
- `PATCH /api/v1/notifications/:msgid/read` - Mark single as read
- `PATCH /api/v1/notifications/read-all` - Mark all as read
- `DELETE /api/v1/notifications/:msgid` - Delete notification
- `DELETE /api/v1/notifications` - Clear all notifications

### Health & Status
- `GET /health` - Service health check
- `GET /health/ready` - Readiness probe

## Resilience & Scalability Features

### Connection Pooling
- PostgreSQL: pg-pool (min: 5, max: 20)
- MongoDB: Native pooling (min: 10, max: 50)

### Caching
- Redis TTL: 10 minutes for feed queries
- Cache invalidation on write operations
- Fallback to DB on cache miss

### Async Processing
- Queue-based notification insertion
- Batch processing for non-critical items
- Event-driven architecture

### Error Handling
- Structured logging with Winston
- Graceful degradation
- Retry with exponential backoff
- Dead letter queues for failed messages

### Idempotency
- Unique message IDs prevent duplicates
- Idempotency keys for retries
- Transactional consistency

## Environment Variables

All configuration is externalized via `.env`:
- Database credentials
- Redis connection details
- Queue configuration
- Logging levels
- Feature flags
- Cron schedules

## Next Steps

1. ✅ Repository Structure Created
2. ⏳ Notification Types & Factory
3. ⏳ Services Layer
4. ⏳ Queue & Processors
5. ⏳ Redis Cache Integration
6. ⏳ API Routes & Controllers
7. ⏳ Middleware & Error Handling
8. ⏳ Scheduled Jobs (Cron)

# Visual Architecture Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      STUDENT PULSE SYSTEM                       │
└─────────────────────────────────────────────────────────────────┘

                          CLIENTS
                         /   |   \
                        /    |    \
                    Web  Mobile  Dashboard
                       \    |    /
                        \   |   /
                         \ | /
                           V
        ┌──────────────────────────────┐
        │      REST API Layer          │ ⏳ Phase 6
        │  (Routes, Controllers, Auth) │
        └──────────────┬───────────────┘
                       │
        ┌──────────────▼───────────────┐
        │     Services Layer           │ ⏳ Phase 4
        │ (Business Logic, Caching)    │
        └──────────────┬───────────────┘
                       │
        ┌──────────────▼───────────────┐
        │    Queue/Processors          │ ⏳ Phase 5
        │ (Bull, Processors, Producers)│
        └──────────────┬───────────────┘
                       │
        ┌──────────────▼───────────────┐
        │ Notification Layer ✅        │
        │ (Factory, Types, Abstractions)│
        └──────────────┬───────────────┘
                       │
        ┌──────────────▼───────────────┐
        │  Repository Layer ✅         │
        │  (DAL, Queries, Indexes)     │
        └──────────────┬───────────────┘
                       │
        ┌──────────────▼───────────────┐
        │  Database Layer ✅           │
        │  (Connections, Pooling)      │
        └──────────────┬───────────────┘
                       │
            ┌──────────┴──────────┐
            │                     │
      ┌─────▼──────┐         ┌────▼─────┐
      │ PostgreSQL │         │ MongoDB   │
      │   + Read   │         │ + Redis   │
      │  Replicas  │         │  (Cache)  │
      └────────────┘         └───────────┘
```

## Notification Flow - Real-Time

```
MICROSERVICE (Scheduler/Test/Attendance)
    │
    │ Event: Session starting in 15 min
    │         Student completed test
    │         Student scored < 40%
    │
    ▼
┌──────────────────────────────────┐
│   Message Queue (Bull/Redis)     │
│  - Deduplication                 │
│  - Retry with backoff            │
│  - Dead letter queue             │
└──────────────┬───────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│  Notification Factory ✅         │
│  - Creates ClassReminder         │
│  - Creates TestAssessment        │
│  - Creates Remedial              │
│  - Validates payload             │
└──────────────┬───────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│  Notification Repository ✅      │
│  - Async write to MongoDB        │
│  - Assigns msgid                 │
│  - Creates indexes               │
└──────────────┬───────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│  Cache Service (Redis) ⏳        │
│  - Invalidate student feed       │
│  - TTL: 10 minutes               │
└──────────────┬───────────────────┘
               │
               ├─→ Push Notification ⏳
               │
               ▼
        Feed Ready ✅
        (via API)
```

## Notification Flow - Batch

```
CRON SCHEDULER (Node-cron)
    │
    │ Every 27th: Missed Sessions at 12:00 AM
    │ Every day: Daily Summary at 8:30 AM
    │
    ▼
┌──────────────────────────────────┐
│    Batch Service ⏳              │
│  - Fetch missed sessions         │
│  - Fetch test scores             │
│  - Generate notifications        │
└──────────────┬───────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│  Notification Factory ✅         │
│  - createBatch() method          │
│  - Multiple MissedSession notifs │
│  - Bulk validation               │
└──────────────┬───────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│  Repository ✅                   │
│  - bulkInsert()                  │
│  - 5000+ notifications at once   │
└──────────────┬───────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│  Cache Service ⏳                │
│  - Bulk invalidation             │
│  - Pattern-based removal         │
└──────────────┬───────────────────┘
               │
               ▼
        Batch Complete ✅
        All students updated
```

## Database Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    MASTER (Write)                          │
│  ┌────────────────────────────────────────────────────────┐│
│  │         PostgreSQL (Students, Courses)                 ││
│  │         Connection Pool: 5-20 connections             ││
│  │         Query Timeout: 10 seconds                     ││
│  └────────────────────────────────────────────────────────┘│
│                         ▲
│                    Semi-Sync
│                    Replication
│        ┌────────────┴──────────────┐
│        │                           │
│        ▼                           ▼
│   ┌─────────────┐            ┌─────────────┐
│   │ SLAVE 1     │            │ SLAVE 2     │
│   │ (Read-Only) │            │ (Read-Only) │
│   └─────────────┘            └─────────────┘
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│                    MongoDB (Notifications)                 │
│  ┌────────────────────────────────────────────────────────┐│
│  │  Connection Pool: 10-50 connections                   ││
│  │  Sharding Ready: Partition by studentid               ││
│  │                                                        ││
│  │  Indexes:                                             ││
│  │  ├─ {studentid: 1, status: 1}       🟢 Feed queries  ││
│  │  ├─ {studentid: 1, createdAt: -1}   🟢 Chronological ││
│  │  ├─ {status: 1}                     🟢 Status filter ││
│  │  └─ {msgid: 1}                      🟢 Direct lookup ││
│  └────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│                    Redis (Cache)                           │
│  ┌────────────────────────────────────────────────────────┐│
│  │  TTL: 10 minutes                                      ││
│  │  Pattern: notifications:feed:{studentid}:{page}      ││
│  │  Pattern: notifications:count:{studentid}:{status}   ││
│  │                                                        ││
│  │  Operations:                                          ││
│  │  ├─ Cache-Aside: Check cache, fallback to DB         ││
│  │  ├─ Invalidate: On write operations                  ││
│  │  └─ Warm-up: Preload popular pages                   ││
│  └────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────┘
```

## Class Hierarchy

```
┌──────────────────────────────────────────┐
│      BaseNotification (Abstract)         │
│  ✅ COMPLETED - Phase 3                  │
├──────────────────────────────────────────┤
│ - studentid: number                      │
│ - category: NotificationCategory         │
│ - status: NotificationStatus             │
│ - message: string                        │
│ - metadata: Record<string, any>          │
│                                          │
│ # abstract generateMessage()             │
│ # abstract generateMetadata()            │
│ # abstract getDeliveryStrategy()         │
│ + build(): this                          │
│ + validate(): boolean                    │
│ + toDocument()                           │
│ + clone(): BaseNotification              │
└──────────────────┬───────────────────────┘
                   │
       ┌───────────┼───────────┬─────────────┐
       │           │           │             │
       ▼           ▼           ▼             ▼
  ┌─────────┐ ┌────────┐ ┌──────────┐ ┌──────────┐
  │ Class   │ │ Test   │ │Remedial  │ │ Missed   │
  │Reminder │ │Assess  │ │ Material │ │ Session  │
  │ment     │ │        │ │          │ │          │
  └─────────┘ └────────┘ └──────────┘ └──────────┘
  
  Priority: HIGH  Priority: HIGH  Priority: CRITICAL  Priority: MEDIUM
  Delivery: RT    Delivery: RT    Delivery: RT        Delivery: BATCH
```

## Factory Pattern Flow

```
             Input
              │
              │ Category + StudentID + Payload
              ▼
    ┌─────────────────────┐
    │ NotificationFactory │
    │      .create()      │
    └────────────┬────────┘
                 │
     ┌───────────▼───────────┐
     │  Switch on Category   │
     └───────────┬───────────┘
                 │
    ┌────────────┼────────────┬──────────────┐
    │            │            │              │
    │CLASS_      │TEST_       │REMEDIAL      │MISSED_
    │REMINDER    │ASSESSMENT  │              │SESSION
    │            │            │              │
    ▼            ▼            ▼              ▼
  [NEW]        [NEW]        [NEW]          [NEW]
ClassReminder TestAssessment RemediatMat... MissedSession
    │            │            │              │
    └────────────┼────────────┴──────────────┘
                 │
                 ▼
         .build() automatically
                 │
    ┌────────────▼────────────┐
    │  Ready to use           │
    │  - getMessage()         │
    │  - getMetadata()        │
    │  - toDocument()         │
    │  - validate()           │
    └────────────────────────┘
```

## Repository Layer

```
┌──────────────────────────────────────────────────────────┐
│     INotificationRepository (Interface)                  │
│             ✅ COMPLETED                                 │
├──────────────────────────────────────────────────────────┤
│ + create()          → Insert single notification        │
│ + bulkInsert()      → Insert batch                      │
│ + getById()         → Fetch by msgid                    │
│ + getFeedByStudent()→ Paginated feed with sorting       │
│ + updateStatus()    → Update notification status        │
│ + markAsRead()      → Mark single as read               │
│ + markAllAsRead()   → Mark all as read for student      │
│ + delete()          → Delete single notification        │
│ + deleteByStudent() → Delete all for student            │
│ + getCountByStatus()→ Count by status enum              │
│ + setupIndexes()    → Create MongoDB indexes            │
└────────┬───────────────────────────────────────┬────────┘
         │                                       │
         ▼                                       ▼
┌─────────────────────────┐    ┌──────────────────────┐
│ Notification           │    │ Student              │
│ Repository             │    │ Repository           │
│ (MongoDB)              │    │ (PostgreSQL)         │
│ ✅ COMPLETED           │    │ ✅ COMPLETED         │
└─────────────────────────┘    └──────────────────────┘
         │                               │
         └──────────┬────────────────────┘
                    │
         ┌──────────▼──────────┐
         │  Data Persistence   │
         │  (ACID, Indexes)    │
         └─────────────────────┘
```

## Scalability Considerations

```
┌────────────────────────────────────────────────────────────┐
│           HORIZONTAL SCALING ARCHITECTURE                  │
└────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│           Load Balancer (Upcoming)                      │
└────────────┬────────────┬────────────┬──────────────────┘
             │            │            │
    ┌────────▼──┐  ┌──────▼───┐  ┌───▼──────┐
    │ Instance 1│  │Instance 2 │  │Instance N│
    │           │  │           │  │          │
    │ Stateless │  │ Stateless │  │Stateless │
    │ Service   │  │ Service   │  │ Service  │
    └────────┬──┘  └──────┬────┘  └───┬──────┘
             │            │           │
             └────────────┼───────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
    Connection       Connection        Connection
    Pool A           Pool B            Pool C
        │                 │                 │
        └─────────────────┼─────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
    ┌───▼──┐          ┌───▼──┐          ┌──▼───┐
    │ PG   │          │MongoDB           │Redis │
    │Master├─────────┤Read Replicas     │Cache │
    │      │Repl.    │(Slaves 1-2)      │      │
    └──────┘         └──────────────────┘      │
                                               │
                    ┌──────────────────────────┘
                    │ TTL: 10 min
                    │ Automatic Expiry
                    ▼
            Feed Available
            (Highly Available)
```

## Performance Profile

```
Operation              Complexity  Optimization
─────────────────────  ───────────  ─────────────────────
Insert Notification    O(1)         Single document
Bulk Insert (5000)     O(n)         MongoDB batch insert
Get Feed (page 1)      O(log n)     Index on {studentid, status}
Get Feed (page n)      O(n + k log n) Skip + Limit with index
Update Status          O(1)         Index on msgid
Mark All as Read       O(n)         Single query, bulk update
Count by Status        O(n)         Parallel queries
Delete Single          O(1)         Direct delete by msgid
Delete by Student      O(n)         Index helps filtering
Cache Hit              O(1)         Redis lookup
Cache Miss + DB        O(log n)     Fallback to MongoDB

Legend: n = total notifications, k = result size
```

## Technology Stack Visualization

```
┌──────────────────────────────────────────────────────┐
│           TECHNOLOGY STACK                           │
├──────────────────────────────────────────────────────┤
│                                                      │
│  RUNTIME        Node.js 18+                         │
│  LANGUAGE       TypeScript (Strict Mode)            │
│  ┌─────────────────────────────────────────────┐   │
│  │ APPLICATION LAYER (UPCOMING)                │   │
│  │ ├─ Express.js          (REST API)          │   │
│  │ ├─ Jest               (Testing)            │   │
│  │ └─ Winston            (Logging)            │   │
│  └─────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────┐   │
│  │ BUSINESS LAYER ✅ (PHASE 3)                │   │
│  │ ├─ Factory Pattern   (Notifications)       │   │
│  │ ├─ Repository Pattern(Data Access)         │   │
│  │ └─ Strategy Pattern  (Delivery Strategies) │   │
│  └─────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────┐   │
│  │ PERSISTENCE LAYER ✅ (PHASE 2)             │   │
│  │ ├─ PostgreSQL 14+    (Relational Data)     │   │
│  │ ├─ MongoDB 5.0+      (Document Store)      │   │
│  │ ├─ Redis 6.0+        (Cache)               │   │
│  │ └─ Bull              (Job Queue)           │   │
│  └─────────────────────────────────────────────┘   │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

This visual representation helps understand the system architecture at a glance!

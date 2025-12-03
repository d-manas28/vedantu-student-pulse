HLD Discussion

1. Functional Requirements
Upcoming Session: When a session is scheduled for T-minus 15 minutes.
Missed Session: If a student marks absent or fails to join, generate a “Watch Recording” notification.
Test Assessment: When a student completes a test, notify them that the report card is ready.
Remedial Logic: If the student scores < 40% in a test, generate a specific “Revision Material” notification suggesting a specific video to watch.

Assumptions
1. Microservices running for each specific related use case mentioned above

2. Non-Functional Requirements
- Database Hygiene: Connection pooling, correct Indexing strategies for feed retrieval, and schema migrations.
- Resilience: Implementation of timeouts, graceful error handling, and structured logging.
- Scalability: How do you handle 5000 notifications for a feed
- CAP: Availability 

3. Capacity Estimation
Low-Category:

High-Priority-Category

Ex: 4PM; 3:45 PM

Microservices

Notification
Service     --->  Push Notification ---> 


   |------> DB - NoSQL
   |
   0. Querying based on standards - assumption
   1. indexing at DB level- msgid prime attribute
   2. Clustering - replicas of the DB
   3. Paritioning - CONST count P1, CONST count P2

   Consistency at cluster -> Master DB, 2 Slave DB
   Sync
   Async
   Semi-Sync 

DB Queue
indexing: status

Student DB, Lecture DB ->  
{
    ..
    msgid
    studentid
    Category: ClASS_TIMER_NOTIFICATION
    status: fresh/unread/delieved/read     ---------------------|
    message: ""                          -----> Notification MQ |---> Cache TTL:10Min -> Notification Service
}

..

..

1. Real time notificaiton: Class reminder 
2. Other category: 27th December 12:00AM, 28th December 8:30AM




# Notification Types & Factory Pattern Documentation

## Overview

The notification system implements the **Factory Pattern** and **Strategy Pattern** to handle four different notification types. This design follows SOLID principles, especially:
- **Single Responsibility**: Each notification type handles its own message generation
- **Open/Closed**: New notification types can be added without modifying existing code
- **Liskov Substitution**: All notifications inherit from `BaseNotification`
- **Dependency Inversion**: Factory abstracts creation logic

## Architecture

```
BaseNotification (Abstract)
    ↓
    ├── ClassReminder
    ├── TestAssessment
    ├── RemediatMaterial
    └── MissedSession

                ↓
        NotificationFactory
                ↓
        Creates instances based on category
```

## Notification Types

### 1. ClassReminder

**Purpose:** Notify students about an upcoming class session (T-15 minutes)

**Delivery Strategy:** Real-time

**Priority:** HIGH

**Example Payload:**
```typescript
const payload: ClassReminderPayload = {
  sessionId: 101,
  courseId: 1,
  courseName: "Advanced JavaScript",
  startTime: new Date(Date.now() + 15 * 60 * 1000),
  instructorName: "John Doe",
  sessionLink: "https://zoom.vedantu.com/meeting/xyz123"
};
```

**Generated Message:**
```
"Hey! Your Advanced JavaScript class with John Doe is starting at [time]. Join now!"
```

**Metadata Includes:**
- sessionId, courseId, courseName
- startTime, instructorName
- actionUrl (links to join session)
- notificationType: "CLASS_REMINDER_15MIN"

### 2. TestAssessment

**Purpose:** Notify student that their test report is ready

**Delivery Strategy:** Real-time

**Priority:** HIGH

**Example Payload:**
```typescript
const payload: TestAssessmentPayload = {
  testId: 201,
  courseId: 1,
  testName: "JavaScript Fundamentals Quiz",
  reportUrl: "https://vedantu.com/reports/test-201-report",
  completedAt: new Date()
};
```

**Generated Message:**
```
"Great! Your test report for JavaScript Fundamentals Quiz is now ready. Tap to view your report and analyze your performance."
```

**Metadata Includes:**
- testId, courseId, testName
- reportUrl, completedAt
- actionUrl (links to report)
- notificationType: "TEST_REPORT_READY"

### 3. RemediatMaterial

**Purpose:** Provide remedial resources when student scores below 40%

**Delivery Strategy:** Real-time

**Priority:** CRITICAL

**Example Payload:**
```typescript
const payload: RemediatMaterialPayload = {
  testId: 201,
  courseId: 1,
  testName: "JavaScript Fundamentals Quiz",
  score: 32,
  maxScore: 80,
  videoUrl: "https://vedantu.com/videos/js-advanced-loops",
  videoTitle: "Advanced Loops in JavaScript",
  practiceTestUrl: "https://vedantu.com/practice/loops-practice-test",
  tutorLink: "https://vedantu.com/book-session"
};
```

**Generated Message:**
```
"Your score in JavaScript Fundamentals Quiz was 40.0%. Don't worry! We've prepared revision materials and practice tests to help you improve. Watch the recommended video: 'Advanced Loops in JavaScript'"
```

**Metadata Includes:**
- testId, courseId, testName
- score, maxScore, percentage
- videoUrl, videoTitle
- practiceTestUrl, tutorLink
- resources object with all URLs
- notificationType: "REMEDIAL_BELOW_40PERCENT"

### 4. MissedSession

**Purpose:** Batch notification for missed sessions with recording link

**Delivery Strategy:** Batch (triggered daily via cron)

**Priority:** MEDIUM

**Example Payload:**
```typescript
const payload: MissedSessionPayload = {
  sessionId: 105,
  courseId: 2,
  courseName: "React Masterclass",
  instructorName: "Jane Smith",
  sessionDate: new Date("2024-12-28"),
  recordingUrl: "https://vedantu.com/recordings/react-masterclass-2024-12-28",
  sessionDurationMinutes: 90
};
```

**Generated Message:**
```
"You missed the React Masterclass session on 12/28/2024 with Jane Smith. Don't worry! The recording is available for you to catch up. Watch it now to stay on track!"
```

**Metadata Includes:**
- sessionId, courseId, courseName
- instructorName, sessionDate
- recordingUrl, sessionDurationMinutes
- actionUrl (links to recording)
- actionText: "Watch Recording"
- notificationType: "MISSED_SESSION_RECORDING"

## Factory Pattern Usage

### Basic Factory Usage

```typescript
import { NotificationFactory, NotificationCategory } from "@/notifications";

// Create a class reminder notification
const notification = NotificationFactory.create(
  NotificationCategory.CLASS_REMINDER,
  1001, // studentid
  {
    sessionId: 101,
    courseId: 1,
    courseName: "JavaScript",
    startTime: new Date(Date.now() + 15 * 60 * 1000),
    instructorName: "John Doe"
  }
);

// Notification is automatically built and ready to use
console.log(notification.getMessage());
```

### Batch Creation

```typescript
// Create multiple notifications of the same type
const notifications = NotificationFactory.createBatch(
  NotificationCategory.TEST_ASSESSMENT,
  [
    { studentid: 1001, payload: { testId: 201, ... } },
    { studentid: 1002, payload: { testId: 201, ... } },
    { studentid: 1003, payload: { testId: 201, ... } }
  ]
);

console.log(`Created ${notifications.length} notifications`);
```

### Builder Pattern for Advanced Use

```typescript
// Use builder for custom configurations
const notification = NotificationFactory.builder()
  .setCategory(NotificationCategory.CLASS_REMINDER)
  .setStudentId(1001)
  .setPayload({...})
  .setMessage("Custom message override")
  .setMetadata({
    customField: "custom_value",
    tags: ["urgent", "important"]
  })
  .build();
```

## BaseNotification Class Methods

### Core Methods

```typescript
// Generate the notification message (abstract - implemented by subclasses)
abstract generateMessage(): string;

// Generate metadata object (abstract - implemented by subclasses)
abstract generateMetadata(): Record<string, any>;

// Get delivery strategy for this notification (abstract)
abstract getDeliveryStrategy(): NotificationDeliveryStrategy;

// Build the notification (generates message & metadata)
public build(): this;

// Validate notification is ready
public validate(): boolean;

// Convert to MongoDB document format
public toDocument(): Omit<INotification, "_id">;

// Clone the notification
public clone(): BaseNotification;
```

### Fluent API Methods

```typescript
notification
  .setMessage("Custom message")
  .setMetadata({ key: "value" })
  .setPriority(NotificationPriority.HIGH)
  .setMsgId(123);
```

### Getter Methods

```typescript
notification.getMsgId()        // number | undefined
notification.getStudentId()    // number
notification.getCategory()     // NotificationCategory
notification.getStatus()       // NotificationStatus
notification.getMessage()      // string
notification.getPriority()     // NotificationPriority
notification.getMetadata()     // Record<string, any>
notification.getCreatedAt()    // Date
```

## MongoDB Document Format

When converting to MongoDB document using `.toDocument()`:

```json
{
  "msgid": 0,
  "studentid": 1001,
  "category": "CLASS_REMINDER",
  "status": "fresh",
  "message": "Hey! Your class starts in 15 minutes...",
  "metadata": {
    "sessionId": 101,
    "courseId": 1,
    "courseName": "JavaScript",
    "startTime": "2024-12-28T14:45:00Z",
    "instructorName": "John Doe",
    "actionUrl": "https://zoom.vedantu.com/meeting/xyz123",
    "notificationType": "CLASS_REMINDER_15MIN"
  },
  "createdAt": "2024-12-28T14:30:00Z",
  "updatedAt": "2024-12-28T14:30:00Z"
}
```

## Error Handling

### Validation Errors

```typescript
try {
  const notif = new ClassReminder(1001, payload);
  notif.validate(); // Will throw if invalid
} catch (error) {
  console.error("Validation failed:", error.message);
  // Handle error
}
```

### Factory Errors

```typescript
try {
  // Unsupported category will throw
  NotificationFactory.create("INVALID_CATEGORY" as any, 1001, payload);
} catch (error) {
  console.error("Factory error:", error.message);
  // Handle error
}
```

## Best Practices

### 1. Always Build Notifications

```typescript
// ✅ Good - notification is built
const notif = NotificationFactory.create(category, studentid, payload);

// ❌ Bad - manually created without build
const notif = new ClassReminder(1001, payload);
// Missing .build() call!
```

### 2. Validate Before Persistence

```typescript
const notif = NotificationFactory.create(...);
if (notif.validate()) {
  const doc = notif.toDocument();
  await repository.create(doc);
}
```

### 3. Use Immutable Patterns

```typescript
// Clone if you need to modify
const original = NotificationFactory.create(...);
const modified = original.clone();
modified.setPriority(NotificationPriority.HIGH);
// Original remains unchanged
```

### 4. Leverage Type Safety

```typescript
import {
  NotificationFactory,
  ClassReminderPayload,
  NotificationCategory
} from "@/notifications";

// Type-safe payload
const payload: ClassReminderPayload = {
  sessionId: 101,
  // IDE will ensure all required fields are provided
};

const notif = NotificationFactory.create(
  NotificationCategory.CLASS_REMINDER,
  1001,
  payload
);
```

## Integration with Queue System

```typescript
// In a queue processor
async function processNotificationEvent(event: NotificationEvent) {
  // Create notification using factory
  const notification = NotificationFactory.create(
    event.category,
    event.studentid,
    event.payload
  );

  // Save to MongoDB
  await notificationRepository.create(notification.toDocument());

  // Invalidate cache
  await cacheService.invalidate(event.studentid);

  // Optional: Send push notification
  if (config.features.enablePushNotifications) {
    await pushNotificationService.send(notification);
  }
}
```

## Testing Examples

```typescript
import { NotificationFactory, NotificationCategory } from "@/notifications";

describe("NotificationFactory", () => {
  it("should create ClassReminder notification", () => {
    const notif = NotificationFactory.create(
      NotificationCategory.CLASS_REMINDER,
      1001,
      {
        sessionId: 101,
        courseId: 1,
        courseName: "JavaScript",
        startTime: new Date(),
        instructorName: "John Doe"
      }
    );

    expect(notif.getMessage()).toContain("class");
    expect(notif.getCategory()).toBe(NotificationCategory.CLASS_REMINDER);
    expect(notif.validate()).toBe(true);
  });

  it("should batch create notifications", () => {
    const notifs = NotificationFactory.createBatch(
      NotificationCategory.TEST_ASSESSMENT,
      [...]
    );

    expect(notifs.length).toBe(3);
  });
});
```

## Future Enhancements

1. **Event Hooks**: Add pre/post generation hooks
2. **Localization**: Support multi-language messages
3. **A/B Testing**: Support multiple message variants
4. **Rich Content**: Support images, buttons, actions in metadata
5. **Templating**: Use template engines for complex messages
6. **Versioning**: Support notification schema versioning

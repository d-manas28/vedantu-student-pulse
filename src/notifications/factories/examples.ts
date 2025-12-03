/**
 * Notification Factory Usage Examples
 * Demonstrates all notification types and factory methods
 */

import { NotificationFactory } from "./notificationFactory";
import {
  NotificationCategory,
  NotificationPriority,
} from "../../constants/index";
import {
  ClassReminderPayload,
  TestAssessmentPayload,
  RemediatMaterialPayload,
  MissedSessionPayload,
} from "../types/index";

/**
 * Example 1: Create a Class Reminder Notification
 */
export function exampleClassReminder() {
  const payload: ClassReminderPayload = {
    sessionId: 101,
    courseId: 1,
    courseName: "Advanced JavaScript",
    startTime: new Date(Date.now() + 15 * 60 * 1000), // T+15 minutes
    instructorName: "John Doe",
    sessionLink: "https://zoom.vedantu.com/meeting/xyz123",
  };

  const notification = NotificationFactory.create(
    NotificationCategory.CLASS_REMINDER,
    1001, // studentid
    payload
  );

  console.log("Class Reminder:");
  console.log("Message:", notification.getMessage());
  console.log("Category:", notification.getCategory());
  console.log("Priority:", notification.getPriority());
  console.log("Metadata:", notification.getMetadata());
  console.log(
    "Document:",
    JSON.stringify(notification.toDocument(), null, 2)
  );

  return notification;
}

/**
 * Example 2: Create a Test Assessment Notification
 */
export function exampleTestAssessment() {
  const payload: TestAssessmentPayload = {
    testId: 201,
    courseId: 1,
    testName: "JavaScript Fundamentals Quiz",
    reportUrl: "https://vedantu.com/reports/test-201-report",
    completedAt: new Date(),
  };

  const notification = NotificationFactory.create(
    NotificationCategory.TEST_ASSESSMENT,
    1001,
    payload
  );

  console.log("\nTest Assessment:");
  console.log("Message:", notification.getMessage());
  console.log("Category:", notification.getCategory());
  console.log("Priority:", notification.getPriority());
  console.log("Metadata:", notification.getMetadata());

  return notification;
}

/**
 * Example 3: Create a Remedial Material Notification
 */
export function exampleRemediatMaterial() {
  const payload: RemediatMaterialPayload = {
    testId: 201,
    courseId: 1,
    testName: "JavaScript Fundamentals Quiz",
    score: 32, // Out of 80
    maxScore: 80,
    videoUrl: "https://vedantu.com/videos/js-advanced-loops",
    videoTitle: "Advanced Loops in JavaScript",
    practiceTestUrl:
      "https://vedantu.com/practice/loops-practice-test",
    tutorLink: "https://vedantu.com/book-session",
  };

  const notification = NotificationFactory.create(
    NotificationCategory.REMEDIAL,
    1001,
    payload
  );

  console.log("\nRemediал Material:");
  console.log("Message:", notification.getMessage());
  console.log("Category:", notification.getCategory());
  console.log("Priority:", notification.getPriority());
  console.log("Metadata:", notification.getMetadata());

  return notification;
}

/**
 * Example 4: Create a Missed Session Notification
 */
export function exampleMissedSession() {
  const payload: MissedSessionPayload = {
    sessionId: 105,
    courseId: 2,
    courseName: "React Masterclass",
    instructorName: "Jane Smith",
    sessionDate: new Date("2024-12-28"),
    recordingUrl:
      "https://vedantu.com/recordings/react-masterclass-2024-12-28",
    sessionDurationMinutes: 90,
  };

  const notification = NotificationFactory.create(
    NotificationCategory.MISSED_SESSION,
    1001,
    payload
  );

  console.log("\nMissed Session:");
  console.log("Message:", notification.getMessage());
  console.log("Category:", notification.getCategory());
  console.log("Priority:", notification.getPriority());
  console.log("Metadata:", notification.getMetadata());

  return notification;
}

/**
 * Example 5: Create multiple notifications in batch
 */
export function exampleBatchCreation() {
  const payloads = [
    {
      studentid: 1001,
      payload: {
        testId: 301,
        courseId: 1,
        testName: "Quiz 1",
        reportUrl: "https://vedantu.com/reports/test-301",
        completedAt: new Date(),
      } as TestAssessmentPayload,
    },
    {
      studentid: 1002,
      payload: {
        testId: 301,
        courseId: 1,
        testName: "Quiz 1",
        reportUrl: "https://vedantu.com/reports/test-301",
        completedAt: new Date(),
      } as TestAssessmentPayload,
    },
    {
      studentid: 1003,
      payload: {
        testId: 301,
        courseId: 1,
        testName: "Quiz 1",
        reportUrl: "https://vedantu.com/reports/test-301",
        completedAt: new Date(),
      } as TestAssessmentPayload,
    },
  ];

  const notifications = NotificationFactory.createBatch(
    NotificationCategory.TEST_ASSESSMENT,
    payloads
  );

  console.log(`\nBatch Creation: Created ${notifications.length} notifications`);
  notifications.forEach((notif, index) => {
    console.log(
      `  ${index + 1}. Student ${notif.getStudentId()}: ${notif.getMessage().substring(0, 50)}...`
    );
  });

  return notifications;
}

/**
 * Example 6: Using the builder pattern for advanced customization
 */
export function exampleBuilderPattern() {
  const payload: ClassReminderPayload = {
    sessionId: 110,
    courseId: 1,
    courseName: "Data Structures",
    startTime: new Date(Date.now() + 15 * 60 * 1000),
    instructorName: "Alice Cooper",
  };

  const notification = NotificationFactory.builder()
    .setCategory(NotificationCategory.CLASS_REMINDER)
    .setStudentId(1001)
    .setPayload(payload)
    .setMessage("Custom message: Don't forget your Data Structures class!")
    .setMetadata({
      customField: "custom_value",
      tags: ["urgent", "class-reminder"],
    })
    .build();

  console.log("\nBuilder Pattern:");
  console.log("Message:", notification.getMessage());
  console.log("Metadata:", notification.getMetadata());

  return notification;
}

/**
 * Example 7: Cloning and modifying notifications
 */
export function exampleNotificationCloning() {
  const original = exampleClassReminder();
  const cloned = original.clone();

  cloned.setPriority(NotificationPriority.CRITICAL);

  console.log("\nCloning:");
  console.log("Original Priority:", original.getPriority());
  console.log("Cloned Priority:", cloned.getPriority());
}

/**
 * Example 8: Validation and error handling
 */
export function exampleValidation() {
  try {
    const payload: ClassReminderPayload = {
      sessionId: 120,
      courseId: 1,
      courseName: "Python Basics",
      startTime: new Date(Date.now() + 15 * 60 * 1000),
      instructorName: "Bob Wilson",
    };

    const notification = NotificationFactory.create(
      NotificationCategory.CLASS_REMINDER,
      1001,
      payload
    );

    // Validation happens in toDocument()
    if (notification.validate()) {
      const doc = notification.toDocument();
      console.log("\nValidation: Notification is valid");
      console.log("Document ready for persistence");
    }
  } catch (error) {
    console.error("Validation Error:", error);
  }
}

/**
 * Example 9: Get metadata structure for different notification types
 */
export function exampleMetadataStructures() {
  console.log("\nMetadata Structures:");
  console.log(
    "1. Class Reminder metadata:",
    exampleClassReminder().getMetadata()
  );
  console.log(
    "2. Test Assessment metadata:",
    exampleTestAssessment().getMetadata()
  );
  console.log(
    "3. Remedial Material metadata:",
    exampleRemediatMaterial().getMetadata()
  );
  console.log(
    "4. Missed Session metadata:",
    exampleMissedSession().getMetadata()
  );
}

/**
 * Run all examples
 */
export function runAllExamples() {
  console.log("=".repeat(80));
  console.log("NOTIFICATION FACTORY EXAMPLES");
  console.log("=".repeat(80));

  exampleClassReminder();
  exampleTestAssessment();
  exampleRemediatMaterial();
  exampleMissedSession();
  exampleBatchCreation();
  exampleBuilderPattern();
  exampleNotificationCloning();
  exampleValidation();
  exampleMetadataStructures();

  console.log("\n" + "=".repeat(80));
  console.log("ALL EXAMPLES COMPLETED");
  console.log("=".repeat(80));
}

// Export type index file for convenience
export type { ClassReminderPayload, TestAssessmentPayload, RemediatMaterialPayload, MissedSessionPayload };

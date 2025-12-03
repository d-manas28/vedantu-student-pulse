/**
 * Notifications Module - Central Export Point
 */

// Base class
export { BaseNotification } from "./types/baseNotification";

// Concrete implementations
export {
  ClassReminder,
  type ClassReminderPayload,
} from "./types/classReminder";
export {
  TestAssessment,
  type TestAssessmentPayload,
} from "./types/testAssessment";
export {
  RemediatMaterial,
  type RemediatMaterialPayload,
} from "./types/remedialMaterial";
export {
  MissedSession,
  type MissedSessionPayload,
} from "./types/missedSession";

// Factory
export {
  NotificationFactory,
  NotificationFactoryBuilder,
  type NotificationPayload,
} from "./factories/notificationFactory";

// Examples (for development/testing)
export * from "./factories/examples";

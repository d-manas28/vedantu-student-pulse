/**
 * Notification Factory Usage Examples
 * Demonstrates all notification types and factory methods
 */
import { ClassReminderPayload, TestAssessmentPayload, RemediatMaterialPayload, MissedSessionPayload } from "../types/index";
/**
 * Example 1: Create a Class Reminder Notification
 */
export declare function exampleClassReminder(): import("..").BaseNotification;
/**
 * Example 2: Create a Test Assessment Notification
 */
export declare function exampleTestAssessment(): import("..").BaseNotification;
/**
 * Example 3: Create a Remedial Material Notification
 */
export declare function exampleRemediatMaterial(): import("..").BaseNotification;
/**
 * Example 4: Create a Missed Session Notification
 */
export declare function exampleMissedSession(): import("..").BaseNotification;
/**
 * Example 5: Create multiple notifications in batch
 */
export declare function exampleBatchCreation(): import("..").BaseNotification[];
/**
 * Example 6: Using the builder pattern for advanced customization
 */
export declare function exampleBuilderPattern(): import("..").BaseNotification;
/**
 * Example 7: Cloning and modifying notifications
 */
export declare function exampleNotificationCloning(): void;
/**
 * Example 8: Validation and error handling
 */
export declare function exampleValidation(): void;
/**
 * Example 9: Get metadata structure for different notification types
 */
export declare function exampleMetadataStructures(): void;
/**
 * Run all examples
 */
export declare function runAllExamples(): void;
export type { ClassReminderPayload, TestAssessmentPayload, RemediatMaterialPayload, MissedSessionPayload };
//# sourceMappingURL=examples.d.ts.map
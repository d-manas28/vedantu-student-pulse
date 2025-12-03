/**
 * Notification Factory
 * Implements Factory Pattern for creating different notification types
 * Follows SOLID principles: Open/Closed, Liskov Substitution
 */

import { NotificationCategory } from "../../constants/index";
import { BaseNotification } from "../types/baseNotification";
import { ClassReminder, ClassReminderPayload } from "../types/classReminder";
import { TestAssessment, TestAssessmentPayload } from "../types/testAssessment";
import { RemediatMaterial, RemediatMaterialPayload } from "../types/remedialMaterial";
import { MissedSession, MissedSessionPayload } from "../types/missedSession";
import logger from "../../config/logger";

/**
 * Union type for all possible notification payloads
 */
export type NotificationPayload =
  | ClassReminderPayload
  | TestAssessmentPayload
  | RemediatMaterialPayload
  | MissedSessionPayload;

/**
 * Factory class for creating notifications
 * Centralizes creation logic and ensures consistency
 */
export class NotificationFactory {
  /**
   * Create a notification based on category
   * @throws Error if category is not supported
   */
  public static create(
    category: NotificationCategory,
    studentid: number,
    payload: NotificationPayload
  ): BaseNotification {
    logger.debug("Creating notification", {
      category,
      studentid,
    });

    switch (category) {
      case NotificationCategory.CLASS_REMINDER:
        return new ClassReminder(
          studentid,
          payload as ClassReminderPayload
        ).build();

      case NotificationCategory.TEST_ASSESSMENT:
        return new TestAssessment(
          studentid,
          payload as TestAssessmentPayload
        ).build();

      case NotificationCategory.REMEDIAL:
        return new RemediatMaterial(
          studentid,
          payload as RemediatMaterialPayload
        ).build();

      case NotificationCategory.MISSED_SESSION:
        return new MissedSession(
          studentid,
          payload as MissedSessionPayload
        ).build();

      default:
        const exhaustiveCheck: never = category;
        logger.error("Unsupported notification category", {
          category: exhaustiveCheck,
        });
        throw new Error(`Unsupported notification category: ${category}`);
    }
  }

  /**
   * Create multiple notifications from a list of payloads
   */
  public static createBatch(
    category: NotificationCategory,
    notifications: Array<{ studentid: number; payload: NotificationPayload }>
  ): BaseNotification[] {
    logger.debug("Creating batch notifications", {
      category,
      count: notifications.length,
    });

    return notifications.map(({ studentid, payload }) =>
      this.create(category, studentid, payload)
    );
  }

  /**
   * Get supported categories
   */
  public static getSupportedCategories(): NotificationCategory[] {
    return Object.values(NotificationCategory);
  }

  /**
   * Check if category is supported
   */
  public static isSupported(category: string): boolean {
    return Object.values(NotificationCategory).includes(
      category as NotificationCategory
    );
  }

  /**
   * Create notification using builder pattern for advanced customization
   */
  public static builder(): NotificationFactoryBuilder {
    return new NotificationFactoryBuilder();
  }
}

/**
 * Builder pattern for more complex notification creation
 */
export class NotificationFactoryBuilder {
  private category: NotificationCategory | null = null;
  private studentid: number | null = null;
  private payload: NotificationPayload | null = null;
  private message: string | null = null;
  private metadata: Record<string, any> = {};

  setCategory(category: NotificationCategory): this {
    this.category = category;
    return this;
  }

  setStudentId(studentid: number): this {
    this.studentid = studentid;
    return this;
  }

  setPayload(payload: NotificationPayload): this {
    this.payload = payload;
    return this;
  }

  setMessage(message: string): this {
    this.message = message;
    return this;
  }

  setMetadata(metadata: Record<string, any>): this {
    this.metadata = metadata;
    return this;
  }

  build(): BaseNotification {
    if (!this.category) {
      throw new Error("Category must be set");
    }

    if (this.studentid === null) {
      throw new Error("Student ID must be set");
    }

    if (!this.payload) {
      throw new Error("Payload must be set");
    }

    const notification = NotificationFactory.create(
      this.category,
      this.studentid,
      this.payload
    );

    if (this.message) {
      notification.setMessage(this.message);
    }

    if (Object.keys(this.metadata).length > 0) {
      notification.setMetadata(this.metadata);
    }

    return notification;
  }
}

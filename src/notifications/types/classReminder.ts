/**
 * ClassReminder Notification Type
 * Real-time notification for session starting in T-minus 15 minutes
 */

import {
  NotificationCategory,
  NotificationPriority,
  NotificationDeliveryStrategy,
} from "../../constants/index";
import { BaseNotification } from "./baseNotification";

export interface ClassReminderPayload {
  sessionId: number;
  courseId: number;
  courseName: string;
  startTime: Date;
  instructorName: string;
  sessionLink?: string;
}

export class ClassReminder extends BaseNotification {
  private payload: ClassReminderPayload | null = null;

  constructor(studentid: number, payload: ClassReminderPayload) {
    super(
      studentid,
      NotificationCategory.CLASS_REMINDER,
      NotificationPriority.HIGH
    );
    this.payload = payload;
  }

  generateMessage(): string {
    if (!this.payload) {
      return "Your class is starting soon";
    }

    const startTime = new Date(this.payload.startTime).toLocaleTimeString();
    return `Hey! Your ${this.payload.courseName} class with ${this.payload.instructorName} is starting at ${startTime}. Join now!`;
  }

  generateMetadata(): Record<string, any> {
    if (!this.payload) {
      return {};
    }

    return {
      sessionId: this.payload.sessionId,
      courseId: this.payload.courseId,
      courseName: this.payload.courseName,
      startTime: this.payload.startTime,
      instructorName: this.payload.instructorName,
      actionUrl: this.payload.sessionLink || `/courses/${this.payload.courseId}/session/${this.payload.sessionId}`,
      notificationType: "CLASS_REMINDER_15MIN",
    };
  }

  getDeliveryStrategy(): NotificationDeliveryStrategy {
    return NotificationDeliveryStrategy.REAL_TIME;
  }

  /**
   * Builder method for fluent API
   */
  public static createBuilder(
    studentid: number,
    payload: ClassReminderPayload
  ): ClassReminder {
    return new ClassReminder(studentid, payload);
  }
}

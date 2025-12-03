/**
 * MissedSession Notification Type
 * Batch notification for students who missed a session
 * Encourages them to watch the recording
 */

import {
  NotificationCategory,
  NotificationPriority,
  NotificationDeliveryStrategy,
} from "../../constants/index";
import { BaseNotification } from "./baseNotification";

export interface MissedSessionPayload {
  sessionId: number;
  courseId: number;
  courseName: string;
  instructorName: string;
  sessionDate: Date;
  recordingUrl: string;
  sessionDurationMinutes: number;
}

export class MissedSession extends BaseNotification {
  private payload: MissedSessionPayload | null = null;

  constructor(studentid: number, payload: MissedSessionPayload) {
    super(
      studentid,
      NotificationCategory.MISSED_SESSION,
      NotificationPriority.MEDIUM
    );
    this.payload = payload;
  }

  generateMessage(): string {
    if (!this.payload) {
      return "You missed a class session";
    }

    const sessionDate = new Date(this.payload.sessionDate).toLocaleDateString();
    return `You missed the ${this.payload.courseName} session on ${sessionDate} with ${this.payload.instructorName}. Don't worry! The recording is available for you to catch up. Watch it now to stay on track!`;
  }

  generateMetadata(): Record<string, any> {
    if (!this.payload) {
      return {};
    }

    return {
      sessionId: this.payload.sessionId,
      courseId: this.payload.courseId,
      courseName: this.payload.courseName,
      instructorName: this.payload.instructorName,
      sessionDate: this.payload.sessionDate,
      recordingUrl: this.payload.recordingUrl,
      sessionDurationMinutes: this.payload.sessionDurationMinutes,
      actionUrl: this.payload.recordingUrl,
      notificationType: "MISSED_SESSION_RECORDING",
      actionText: "Watch Recording",
    };
  }

  getDeliveryStrategy(): NotificationDeliveryStrategy {
    return NotificationDeliveryStrategy.BATCH;
  }

  /**
   * Builder method for fluent API
   */
  public static createBuilder(
    studentid: number,
    payload: MissedSessionPayload
  ): MissedSession {
    return new MissedSession(studentid, payload);
  }
}

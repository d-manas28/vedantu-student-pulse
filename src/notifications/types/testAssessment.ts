/**
 * TestAssessment Notification Type
 * Real-time notification when student completes test and report is ready
 */

import {
  NotificationCategory,
  NotificationPriority,
  NotificationDeliveryStrategy,
} from "../../constants/index";
import { BaseNotification } from "./baseNotification";

export interface TestAssessmentPayload {
  testId: number;
  courseId: number;
  testName: string;
  reportUrl: string;
  completedAt: Date;
}

export class TestAssessment extends BaseNotification {
  private payload: TestAssessmentPayload | null = null;

  constructor(studentid: number, payload: TestAssessmentPayload) {
    super(
      studentid,
      NotificationCategory.TEST_ASSESSMENT,
      NotificationPriority.HIGH
    );
    this.payload = payload;
  }

  generateMessage(): string {
    if (!this.payload) {
      return "Your test report is ready";
    }

    return `Great! Your test report for ${this.payload.testName} is now ready. Tap to view your report and analyze your performance.`;
  }

  generateMetadata(): Record<string, any> {
    if (!this.payload) {
      return {};
    }

    return {
      testId: this.payload.testId,
      courseId: this.payload.courseId,
      testName: this.payload.testName,
      reportUrl: this.payload.reportUrl,
      completedAt: this.payload.completedAt,
      actionUrl: this.payload.reportUrl,
      notificationType: "TEST_REPORT_READY",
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
    payload: TestAssessmentPayload
  ): TestAssessment {
    return new TestAssessment(studentid, payload);
  }
}

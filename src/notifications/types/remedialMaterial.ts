/**
 * RemediatMaterial Notification Type
 * Real-time notification when student scores < 40% in a test
 * Provides remedial resources for improvement
 */

import {
  NotificationCategory,
  NotificationPriority,
  NotificationDeliveryStrategy,
} from "../../constants/index";
import { BaseNotification } from "./baseNotification";

export interface RemediatMaterialPayload {
  testId: number;
  courseId: number;
  testName: string;
  score: number;
  maxScore: number;
  videoUrl: string;
  videoTitle: string;
  practiceTestUrl?: string;
  tutorLink?: string;
}

export class RemediatMaterial extends BaseNotification {
  private payload: RemediatMaterialPayload | null = null;

  constructor(studentid: number, payload: RemediatMaterialPayload) {
    super(
      studentid,
      NotificationCategory.REMEDIAL,
      NotificationPriority.CRITICAL
    );
    this.payload = payload;
  }

  generateMessage(): string {
    if (!this.payload) {
      return "Here's some remedial material to help you improve";
    }

    const percentage = ((this.payload.score / this.payload.maxScore) * 100).toFixed(1);
    return `Your score in ${this.payload.testName} was ${percentage}%. Don't worry! We've prepared revision materials and practice tests to help you improve. Watch the recommended video: "${this.payload.videoTitle}"`;
  }

  generateMetadata(): Record<string, any> {
    if (!this.payload) {
      return {};
    }

    const percentage = ((this.payload.score / this.payload.maxScore) * 100).toFixed(1);

    return {
      testId: this.payload.testId,
      courseId: this.payload.courseId,
      testName: this.payload.testName,
      score: this.payload.score,
      maxScore: this.payload.maxScore,
      percentage: parseFloat(percentage),
      videoUrl: this.payload.videoUrl,
      videoTitle: this.payload.videoTitle,
      practiceTestUrl: this.payload.practiceTestUrl,
      tutorLink: this.payload.tutorLink,
      actionUrl: this.payload.videoUrl,
      notificationType: "REMEDIAL_BELOW_40PERCENT",
      resources: {
        video: this.payload.videoUrl,
        practice: this.payload.practiceTestUrl,
        tutorSession: this.payload.tutorLink,
      },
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
    payload: RemediatMaterialPayload
  ): RemediatMaterial {
    return new RemediatMaterial(studentid, payload);
  }
}

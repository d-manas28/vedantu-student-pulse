/**
 * TestAssessment Notification Type
 * Real-time notification when student completes test and report is ready
 */
import { NotificationCategory, NotificationPriority, NotificationDeliveryStrategy, } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export class TestAssessment extends BaseNotification {
    constructor(studentid, payload) {
        super(studentid, NotificationCategory.TEST_ASSESSMENT, NotificationPriority.HIGH);
        this.payload = null;
        this.payload = payload;
    }
    generateMessage() {
        if (!this.payload) {
            return "Your test report is ready";
        }
        return `Great! Your test report for ${this.payload.testName} is now ready. Tap to view your report and analyze your performance.`;
    }
    generateMetadata() {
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
    getDeliveryStrategy() {
        return NotificationDeliveryStrategy.REAL_TIME;
    }
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid, payload) {
        return new TestAssessment(studentid, payload);
    }
}
//# sourceMappingURL=testAssessment.js.map
/**
 * RemediatMaterial Notification Type
 * Real-time notification when student scores < 40% in a test
 * Provides remedial resources for improvement
 */
import { NotificationCategory, NotificationPriority, NotificationDeliveryStrategy, } from "../../constants/index";
import { BaseNotification } from "./baseNotification";
export class RemediatMaterial extends BaseNotification {
    constructor(studentid, payload) {
        super(studentid, NotificationCategory.REMEDIAL, NotificationPriority.CRITICAL);
        this.payload = null;
        this.payload = payload;
    }
    generateMessage() {
        if (!this.payload) {
            return "Here's some remedial material to help you improve";
        }
        const percentage = ((this.payload.score / this.payload.maxScore) * 100).toFixed(1);
        return `Your score in ${this.payload.testName} was ${percentage}%. Don't worry! We've prepared revision materials and practice tests to help you improve. Watch the recommended video: "${this.payload.videoTitle}"`;
    }
    generateMetadata() {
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
    getDeliveryStrategy() {
        return NotificationDeliveryStrategy.REAL_TIME;
    }
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid, payload) {
        return new RemediatMaterial(studentid, payload);
    }
}
//# sourceMappingURL=remedialMaterial.js.map
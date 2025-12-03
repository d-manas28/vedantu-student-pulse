/**
 * RemediatMaterial Notification Type
 * Real-time notification when student scores < 40% in a test
 * Provides remedial resources for improvement
 */
import { NotificationDeliveryStrategy } from "../../constants/index";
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
export declare class RemediatMaterial extends BaseNotification {
    private payload;
    constructor(studentid: number, payload: RemediatMaterialPayload);
    generateMessage(): string;
    generateMetadata(): Record<string, any>;
    getDeliveryStrategy(): NotificationDeliveryStrategy;
    /**
     * Builder method for fluent API
     */
    static createBuilder(studentid: number, payload: RemediatMaterialPayload): RemediatMaterial;
}
//# sourceMappingURL=remedialMaterial.d.ts.map
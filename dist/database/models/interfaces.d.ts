/**
 * Database Models - Interface Definitions
 */
import { NotificationStatus, NotificationCategory } from "../../constants/index";
export interface INotification {
    _id?: string;
    msgid: number;
    studentid: number;
    category: NotificationCategory;
    status: NotificationStatus;
    message: string;
    metadata?: {
        sessionId?: number;
        testId?: number;
        courseId?: number;
        actionUrl?: string;
        videoUrl?: string;
        score?: number;
    };
    createdAt: Date;
    updatedAt: Date;
    readAt?: Date;
    deliveredAt?: Date;
}
export interface INotificationDocument extends INotification {
    _id: string;
}
export interface IStudent {
    stu_id: number;
    stu_name: string;
    std: string;
    category?: string;
    courses_enrolled: number[];
    created_at: Date;
    updated_at: Date;
}
export interface ICourse {
    course_id: number;
    course_name: string;
    capacity: number;
    currently_enrolled: number;
    instructor_id: number;
    created_at: Date;
    updated_at?: Date;
}
export interface IInstructor {
    instructor_id: number;
    name: string;
    email?: string;
    phone?: string;
    created_at?: Date;
    updated_at?: Date;
}
export interface ISession {
    session_id: number;
    course_id: number;
    instructor_id: number;
    start_time: Date;
    end_time: Date;
    status: "scheduled" | "ongoing" | "completed" | "cancelled";
    recording_url?: string;
    created_at: Date;
}
export interface ITest {
    test_id: number;
    course_id: number;
    name: string;
    max_score: number;
    duration_minutes: number;
    created_at: Date;
}
export interface ITestResult {
    result_id: number;
    test_id: number;
    student_id: number;
    score: number;
    completed_at: Date;
    report_url?: string;
}
export interface INotificationFeedQuery {
    studentid: number;
    page: number;
    limit: number;
    status?: NotificationStatus;
}
export interface INotificationFeedResponse {
    data: INotificationDocument[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        hasMore: boolean;
    };
    timestamp: Date;
}
export interface INotificationCountResponse {
    studentid: number;
    total: number;
    byStatus: {
        [key in NotificationStatus]?: number;
    };
}
//# sourceMappingURL=interfaces.d.ts.map
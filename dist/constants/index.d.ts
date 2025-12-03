/**
 * Constants and Enums
 */
export declare enum NotificationCategory {
    CLASS_REMINDER = "CLASS_REMINDER",
    MISSED_SESSION = "MISSED_SESSION",
    TEST_ASSESSMENT = "TEST_ASSESSMENT",
    REMEDIAL = "REMEDIAL"
}
export declare enum NotificationStatus {
    FRESH = "fresh",
    UNREAD = "unread",
    DELIVERED = "delivered",
    READ = "read"
}
export declare enum NotificationPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CRITICAL = "critical"
}
export declare enum NotificationDeliveryStrategy {
    REAL_TIME = "real_time",
    BATCH = "batch",
    SCHEDULED = "scheduled"
}
export declare const NOTIFICATION_CATEGORIES: {
    CLASS_REMINDER: {
        name: string;
        template: string;
        deliveryStrategy: NotificationDeliveryStrategy;
    };
    MISSED_SESSION: {
        name: string;
        template: string;
        deliveryStrategy: NotificationDeliveryStrategy;
    };
    TEST_ASSESSMENT: {
        name: string;
        template: string;
        deliveryStrategy: NotificationDeliveryStrategy;
    };
    REMEDIAL: {
        name: string;
        template: string;
        deliveryStrategy: NotificationDeliveryStrategy;
    };
};
export declare const QUEUE_CONFIG: {
    DB_QUEUE_NAME: string;
    PUSH_QUEUE_NAME: string;
    BATCH_QUEUE_NAME: string;
};
export declare const CACHE_KEYS: {
    NOTIFICATION_FEED: (studentId: number, page: number) => string;
    NOTIFICATION_COUNT: (studentId: number, status?: string) => string;
    STUDENT_PREFERENCES: (studentId: number) => string;
};
export declare const PAGINATION: {
    DEFAULT_PAGE: number;
    DEFAULT_LIMIT: number;
    MAX_LIMIT: number;
};
export declare const TIMEOUTS: {
    DB_QUERY: number;
    API_REQUEST: number;
    QUEUE_PROCESS: number;
    CACHE_FETCH: number;
};
export declare const RETRY_CONFIG: {
    MAX_ATTEMPTS: number;
    INITIAL_BACKOFF: number;
    MAX_BACKOFF: number;
    BACKOFF_MULTIPLIER: number;
};
//# sourceMappingURL=index.d.ts.map
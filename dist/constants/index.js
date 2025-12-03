/**
 * Constants and Enums
 */
export var NotificationCategory;
(function (NotificationCategory) {
    NotificationCategory["CLASS_REMINDER"] = "CLASS_REMINDER";
    NotificationCategory["MISSED_SESSION"] = "MISSED_SESSION";
    NotificationCategory["TEST_ASSESSMENT"] = "TEST_ASSESSMENT";
    NotificationCategory["REMEDIAL"] = "REMEDIAL";
})(NotificationCategory || (NotificationCategory = {}));
export var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["FRESH"] = "fresh";
    NotificationStatus["UNREAD"] = "unread";
    NotificationStatus["DELIVERED"] = "delivered";
    NotificationStatus["READ"] = "read";
})(NotificationStatus || (NotificationStatus = {}));
export var NotificationPriority;
(function (NotificationPriority) {
    NotificationPriority["LOW"] = "low";
    NotificationPriority["MEDIUM"] = "medium";
    NotificationPriority["HIGH"] = "high";
    NotificationPriority["CRITICAL"] = "critical";
})(NotificationPriority || (NotificationPriority = {}));
export var NotificationDeliveryStrategy;
(function (NotificationDeliveryStrategy) {
    NotificationDeliveryStrategy["REAL_TIME"] = "real_time";
    NotificationDeliveryStrategy["BATCH"] = "batch";
    NotificationDeliveryStrategy["SCHEDULED"] = "scheduled";
})(NotificationDeliveryStrategy || (NotificationDeliveryStrategy = {}));
export const NOTIFICATION_CATEGORIES = {
    CLASS_REMINDER: {
        name: "Class Reminder",
        template: "Your class starts in 15 minutes",
        deliveryStrategy: NotificationDeliveryStrategy.REAL_TIME,
    },
    MISSED_SESSION: {
        name: "Missed Session",
        template: "You missed the session. Watch the recording.",
        deliveryStrategy: NotificationDeliveryStrategy.BATCH,
    },
    TEST_ASSESSMENT: {
        name: "Test Assessment",
        template: "Your test report is ready",
        deliveryStrategy: NotificationDeliveryStrategy.REAL_TIME,
    },
    REMEDIAL: {
        name: "Remedial Material",
        template: "Your score was below 40%. Here's revision material.",
        deliveryStrategy: NotificationDeliveryStrategy.REAL_TIME,
    },
};
export const QUEUE_CONFIG = {
    DB_QUEUE_NAME: "notification_db_queue",
    PUSH_QUEUE_NAME: "notification_push_queue",
    BATCH_QUEUE_NAME: "notification_batch_queue",
};
export const CACHE_KEYS = {
    NOTIFICATION_FEED: (studentId, page) => `notifications:feed:${studentId}:${page}`,
    NOTIFICATION_COUNT: (studentId, status) => `notifications:count:${studentId}${status ? `:${status}` : ""}`,
    STUDENT_PREFERENCES: (studentId) => `student:prefs:${studentId}`,
};
export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
};
export const TIMEOUTS = {
    DB_QUERY: 10000,
    API_REQUEST: 30000,
    QUEUE_PROCESS: 60000,
    CACHE_FETCH: 5000,
};
export const RETRY_CONFIG = {
    MAX_ATTEMPTS: 3,
    INITIAL_BACKOFF: 1000,
    MAX_BACKOFF: 30000,
    BACKOFF_MULTIPLIER: 2,
};
//# sourceMappingURL=index.js.map
/**
 * Notification Repository - Data Access Layer for MongoDB
 * Implements Repository Pattern for SOLID compliance
 */

import { Db, Collection, Filter, FindOptions, UpdateFilter } from "mongodb";
import {
  INotification,
  INotificationDocument,
  INotificationFeedQuery,
} from "../models/interfaces";
import {
  NotificationStatus,
  NotificationCategory,
  PAGINATION,
} from "../../constants/index";
import logger from "../../config/logger";
import { mongodbConnection } from "../mongoConnection";
import { v4 as uuidv4 } from "uuid";

export interface INotificationRepository {
  create(notification: Omit<INotification, "_id">): Promise<INotificationDocument>;
  getById(msgid: number): Promise<INotificationDocument | null>;
  getFeedByStudent(query: INotificationFeedQuery): Promise<{
    notifications: INotificationDocument[];
    total: number;
  }>;
  updateStatus(msgid: number, status: NotificationStatus): Promise<void>;
  markAsRead(msgid: number): Promise<void>;
  markAllAsRead(studentid: number): Promise<void>;
  delete(msgid: number): Promise<void>;
  deleteByStudent(studentid: number): Promise<number>;
  getCountByStatus(studentid: number): Promise<Record<string, number>>;
  bulkInsert(notifications: Omit<INotification, "_id">[]): Promise<number>;
  setupIndexes(): Promise<void>;
}

class NotificationRepository implements INotificationRepository {
  private collection: Collection<INotificationDocument> | null = null;
  private db: Db | null = null;

  constructor() {
    this.initialize();
  }

  private initialize(): void {
    this.db = mongodbConnection.getDatabase();
    this.collection = this.db.collection(
      "notifications"
    ) as Collection<INotificationDocument>;
  }

  async setupIndexes(): Promise<void> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      // Composite index on studentid and status for frequent queries
      await this.collection.createIndex({ studentid: 1, status: 1 });

      // Index on createdAt for chronological retrieval
      await this.collection.createIndex({ studentid: 1, createdAt: -1 });

      // Index on status for global filtering
      await this.collection.createIndex({ status: 1 });

      // Index on msgid (unique)
      await this.collection.createIndex({ msgid: 1 }, { unique: true });

      logger.info("Notification collection indexes created successfully");
    } catch (error) {
      logger.error("Failed to create indexes", {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async create(
    notification: Omit<INotification, "_id">
  ): Promise<INotificationDocument> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const doc: any = {
        ...notification,
        _id: uuidv4(),
      };

      const result = await this.collection.insertOne(doc);

      logger.debug("Notification created", {
        msgid: notification.msgid,
        studentid: notification.studentid,
      });

      return { ...doc };
    } catch (error) {
      logger.error("Failed to create notification", {
        error: error instanceof Error ? error.message : String(error),
        msgid: notification.msgid,
      });
      throw error;
    }
  }

  async bulkInsert(
    notifications: Omit<INotification, "_id">[]
  ): Promise<number> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const docsToInsert = notifications.map((notif) => ({
        ...notif,
        _id: uuidv4(),
      }));

      const result = await this.collection.insertMany(docsToInsert);

      logger.info("Bulk insert completed", {
        inserted: result.insertedCount,
        total: notifications.length,
      });

      return result.insertedCount;
    } catch (error) {
      logger.error("Failed to bulk insert notifications", {
        error: error instanceof Error ? error.message : String(error),
        count: notifications.length,
      });
      throw error;
    }
  }

  async getById(msgid: number): Promise<INotificationDocument | null> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const notification = await this.collection.findOne({ msgid });

      if (notification) {
        logger.debug("Notification fetched", { msgid });
      }

      return notification;
    } catch (error) {
      logger.error("Failed to fetch notification", {
        error: error instanceof Error ? error.message : String(error),
        msgid,
      });
      throw error;
    }
  }

  async getFeedByStudent(
    query: INotificationFeedQuery
  ): Promise<{ notifications: INotificationDocument[]; total: number }> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const { studentid, page, limit, status } = query;

      // Validate pagination
      const validLimit = Math.min(limit, PAGINATION.MAX_LIMIT);
      const skip = (page - 1) * validLimit;

      // Build filter
      const filter: Filter<INotificationDocument> = { studentid };

      if (status) {
        filter.status = status;
      }

      // Execute queries in parallel
      const [notifications, total] = await Promise.all([
        this.collection
          .find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(validLimit)
          .toArray(),
        this.collection.countDocuments(filter),
      ]);

      logger.debug("Feed fetched for student", {
        studentid,
        page,
        limit: validLimit,
        returned: notifications.length,
        total,
      });

      return { notifications, total };
    } catch (error) {
      logger.error("Failed to fetch student feed", {
        error: error instanceof Error ? error.message : String(error),
        studentid: query.studentid,
      });
      throw error;
    }
  }

  async updateStatus(msgid: number, status: NotificationStatus): Promise<void> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const update: UpdateFilter<INotificationDocument> = {
        $set: {
          status,
          updatedAt: new Date(),
          ...(status === NotificationStatus.READ && { readAt: new Date() }),
          ...(status === NotificationStatus.DELIVERED && {
            deliveredAt: new Date(),
          }),
        },
      };

      const result = await this.collection.updateOne({ msgid }, update);

      if (result.matchedCount === 0) {
        logger.warn("Notification not found for status update", { msgid });
      } else {
        logger.debug("Notification status updated", { msgid, status });
      }
    } catch (error) {
      logger.error("Failed to update notification status", {
        error: error instanceof Error ? error.message : String(error),
        msgid,
        status,
      });
      throw error;
    }
  }

  async markAsRead(msgid: number): Promise<void> {
    await this.updateStatus(msgid, NotificationStatus.READ);
  }

  async markAllAsRead(studentid: number): Promise<void> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const update: UpdateFilter<INotificationDocument> = {
        $set: {
          status: NotificationStatus.READ,
          readAt: new Date(),
          updatedAt: new Date(),
        },
      };

      const result = await this.collection.updateMany(
        {
          studentid,
          status: { $ne: NotificationStatus.READ },
        },
        update
      );

      logger.info("All notifications marked as read", {
        studentid,
        modifiedCount: result.modifiedCount,
      });
    } catch (error) {
      logger.error("Failed to mark all as read", {
        error: error instanceof Error ? error.message : String(error),
        studentid,
      });
      throw error;
    }
  }

  async delete(msgid: number): Promise<void> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const result = await this.collection.deleteOne({ msgid });

      if (result.deletedCount === 0) {
        logger.warn("Notification not found for deletion", { msgid });
      } else {
        logger.debug("Notification deleted", { msgid });
      }
    } catch (error) {
      logger.error("Failed to delete notification", {
        error: error instanceof Error ? error.message : String(error),
        msgid,
      });
      throw error;
    }
  }

  async deleteByStudent(studentid: number): Promise<number> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const result = await this.collection.deleteMany({ studentid });

      logger.info("Notifications deleted for student", {
        studentid,
        deletedCount: result.deletedCount,
      });

      return result.deletedCount;
    } catch (error) {
      logger.error("Failed to delete student notifications", {
        error: error instanceof Error ? error.message : String(error),
        studentid,
      });
      throw error;
    }
  }

  async getCountByStatus(
    studentid: number
  ): Promise<Record<string, number>> {
    if (!this.collection) {
      throw new Error("Collection not initialized");
    }

    try {
      const counts: Record<string, number> = {};

      const statusValues = Object.values(NotificationStatus);

      const results = await Promise.all(
        statusValues.map((status) =>
          this.collection!.countDocuments({ studentid, status })
        )
      );

      statusValues.forEach((status, index) => {
        counts[status] = results[index];
      });

      logger.debug("Status counts fetched", {
        studentid,
        counts,
      });

      return counts;
    } catch (error) {
      logger.error("Failed to get status counts", {
        error: error instanceof Error ? error.message : String(error),
        studentid,
      });
      throw error;
    }
  }
}

export const notificationRepository = new NotificationRepository();

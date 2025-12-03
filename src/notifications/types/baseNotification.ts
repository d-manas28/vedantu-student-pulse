/**
 * Base Abstract Notification Class
 * Implements Strategy pattern and Template Method pattern
 */

import {
  NotificationCategory,
  NotificationPriority,
  NotificationDeliveryStrategy,
  NotificationStatus,
} from "../../constants/index";
import { INotification } from "../../database/models/interfaces";

/**
 * Abstract base class for all notification types
 * Defines common behavior and enforces contract for subclasses
 */
export abstract class BaseNotification {
  protected msgid: number | undefined;
  protected studentid: number;
  protected category: NotificationCategory;
  protected status: NotificationStatus;
  protected message: string;
  protected priority: NotificationPriority;
  protected deliveryStrategy: NotificationDeliveryStrategy = NotificationDeliveryStrategy.REAL_TIME;
  protected metadata: Record<string, any>;
  protected createdAt: Date;
  protected updatedAt: Date;

  constructor(
    studentid: number,
    category: NotificationCategory,
    priority: NotificationPriority = NotificationPriority.MEDIUM
  ) {
    this.studentid = studentid;
    this.category = category;
    this.priority = priority;
    this.status = NotificationStatus.FRESH;
    this.message = "";
    this.metadata = {};
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Abstract method - subclasses must implement
   * Generates the notification message based on context
   */
  abstract generateMessage(): string;

  /**
   * Abstract method - subclasses must implement
   * Generates metadata specific to the notification type
   */
  abstract generateMetadata(): Record<string, any>;

  /**
   * Abstract method - subclasses must implement
   * Returns the delivery strategy for this notification
   */
  abstract getDeliveryStrategy(): NotificationDeliveryStrategy;

  /**
   * Build method for fluent API
   * Generates message and metadata
   */
  public build(): this {
    this.message = this.generateMessage();
    this.metadata = this.generateMetadata();
    this.deliveryStrategy = this.getDeliveryStrategy();
    return this;
  }

  /**
   * Set custom message
   */
  public setMessage(message: string): this {
    this.message = message;
    return this;
  }

  /**
   * Set custom metadata
   */
  public setMetadata(metadata: Record<string, any>): this {
    this.metadata = { ...this.metadata, ...metadata };
    return this;
  }

  /**
   * Set priority
   */
  public setPriority(priority: NotificationPriority): this {
    this.priority = priority;
    return this;
  }

  /**
   * Set message ID (assigned by DB)
   */
  public setMsgId(msgid: number): this {
    this.msgid = msgid;
    return this;
  }

  /**
   * Validate notification is ready for persistence
   */
  public validate(): boolean {
    if (!this.studentid) {
      throw new Error("Student ID is required");
    }

    if (!this.message) {
      throw new Error("Message is required. Call build() first.");
    }

    if (!this.category) {
      throw new Error("Category is required");
    }

    return true;
  }

  /**
   * Convert to MongoDB document
   */
  public toDocument(): Omit<INotification, "_id"> {
    this.validate();

    return {
      msgid: this.msgid || 0,
      studentid: this.studentid,
      category: this.category,
      status: this.status,
      message: this.message,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Create a copy of the notification
   */
  public clone(): BaseNotification {
    const cloned = Object.create(Object.getPrototypeOf(this));
    Object.assign(cloned, JSON.parse(JSON.stringify(this)));
    return cloned;
  }

  // Getters
  public getMsgId(): number | undefined {
    return this.msgid;
  }

  public getStudentId(): number {
    return this.studentid;
  }

  public getCategory(): NotificationCategory {
    return this.category;
  }

  public getStatus(): NotificationStatus {
    return this.status;
  }

  public getMessage(): string {
    return this.message;
  }

  public getPriority(): NotificationPriority {
    return this.priority;
  }

  public getMetadata(): Record<string, any> {
    return this.metadata;
  }

  public getCreatedAt(): Date {
    return this.createdAt;
  }
}

/**
 * Student Repository - Data Access Layer for PostgreSQL
 * Implements Repository Pattern for SOLID compliance
 */

import { IStudent, ICourse } from "../models/interfaces";
import { postgresConnection } from "../connections";
import logger from "../../config/logger";

export interface IStudentRepository {
  getById(stu_id: number): Promise<IStudent | null>;
  getByIdWithCourses(stu_id: number): Promise<(IStudent & { courses?: ICourse[] }) | null>;
  create(student: Omit<IStudent, "stu_id" | "created_at" | "updated_at">): Promise<IStudent>;
  update(stu_id: number, updates: Partial<IStudent>): Promise<void>;
  delete(stu_id: number): Promise<void>;
  enrollCourse(stu_id: number, course_id: number): Promise<void>;
  getCoursesEnrolled(stu_id: number): Promise<ICourse[]>;
  exists(stu_id: number): Promise<boolean>;
}

class StudentRepository implements IStudentRepository {
  async getById(stu_id: number): Promise<IStudent | null> {
    try {
      const query = `
        SELECT * FROM students WHERE stu_id = $1
      `;

      const result = await postgresConnection.query(query, [stu_id]);

      if (result.rows.length === 0) {
        logger.debug("Student not found", { stu_id });
        return null;
      }

      logger.debug("Student fetched", { stu_id });
      return result.rows[0] as IStudent;
    } catch (error) {
      logger.error("Failed to fetch student", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
      });
      throw error;
    }
  }

  async getByIdWithCourses(stu_id: number): Promise<(IStudent & { courses?: ICourse[] }) | null> {
    try {
      const student = await this.getById(stu_id);
      if (!student) return null;

      const courses = await this.getCoursesEnrolled(stu_id);

      return {
        ...student,
        courses,
      };
    } catch (error) {
      logger.error("Failed to fetch student with courses", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
      });
      throw error;
    }
  }

  async create(
    student: Omit<IStudent, "stu_id" | "created_at" | "updated_at">
  ): Promise<IStudent> {
    try {
      const query = `
        INSERT INTO students (stu_name, std, category, courses_enrolled)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;

      const result = await postgresConnection.query(query, [
        student.stu_name,
        student.std,
        student.category || null,
        student.courses_enrolled || [],
      ]);

      logger.info("Student created", {
        stu_id: result.rows[0].stu_id,
        stu_name: student.stu_name,
      });

      return result.rows[0] as IStudent;
    } catch (error) {
      logger.error("Failed to create student", {
        error: error instanceof Error ? error.message : String(error),
        stu_name: student.stu_name,
      });
      throw error;
    }
  }

  async update(stu_id: number, updates: Partial<IStudent>): Promise<void> {
    try {
      const allowedFields = ["stu_name", "std", "category", "courses_enrolled"];
      const updateFields: string[] = [];
      const values: any[] = [];

      let paramCount = 1;

      for (const [key, value] of Object.entries(updates)) {
        if (allowedFields.includes(key) && value !== undefined) {
          updateFields.push(`${key} = $${paramCount}`);
          values.push(value);
          paramCount++;
        }
      }

      if (updateFields.length === 0) {
        logger.warn("No valid fields to update", { stu_id });
        return;
      }

      updateFields.push(`updated_at = $${paramCount}`);
      values.push(new Date());
      values.push(stu_id);

      const query = `
        UPDATE students 
        SET ${updateFields.join(", ")}
        WHERE stu_id = $${paramCount + 1}
      `;

      await postgresConnection.query(query, values);

      logger.debug("Student updated", { stu_id });
    } catch (error) {
      logger.error("Failed to update student", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
      });
      throw error;
    }
  }

  async delete(stu_id: number): Promise<void> {
    try {
      const query = `DELETE FROM students WHERE stu_id = $1`;

      await postgresConnection.query(query, [stu_id]);

      logger.info("Student deleted", { stu_id });
    } catch (error) {
      logger.error("Failed to delete student", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
      });
      throw error;
    }
  }

  async enrollCourse(stu_id: number, course_id: number): Promise<void> {
    try {
      const query = `
        UPDATE students 
        SET courses_enrolled = array_append(courses_enrolled, $1),
            updated_at = $2
        WHERE stu_id = $3 AND NOT $1 = ANY(courses_enrolled)
      `;

      await postgresConnection.query(query, [course_id, new Date(), stu_id]);

      logger.debug("Student enrolled in course", { stu_id, course_id });
    } catch (error) {
      logger.error("Failed to enroll student in course", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
        course_id,
      });
      throw error;
    }
  }

  async getCoursesEnrolled(stu_id: number): Promise<ICourse[]> {
    try {
      const student = await this.getById(stu_id);

      if (!student || !student.courses_enrolled?.length) {
        return [];
      }

      const placeholders = student.courses_enrolled
        .map((_, i) => `$${i + 1}`)
        .join(",");

      const query = `
        SELECT * FROM courses WHERE course_id IN (${placeholders})
      `;

      const result = await postgresConnection.query(
        query,
        student.courses_enrolled
      );

      logger.debug("Courses fetched for student", {
        stu_id,
        courseCount: result.rows.length,
      });

      return result.rows as ICourse[];
    } catch (error) {
      logger.error("Failed to fetch student courses", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
      });
      throw error;
    }
  }

  async exists(stu_id: number): Promise<boolean> {
    try {
      const query = `SELECT EXISTS(SELECT 1 FROM students WHERE stu_id = $1)`;
      const result = await postgresConnection.query(query, [stu_id]);

      return result.rows[0].exists;
    } catch (error) {
      logger.error("Failed to check student existence", {
        error: error instanceof Error ? error.message : String(error),
        stu_id,
      });
      throw error;
    }
  }
}

export const studentRepository = new StudentRepository();

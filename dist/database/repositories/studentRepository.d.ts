/**
 * Student Repository - Data Access Layer for PostgreSQL
 * Implements Repository Pattern for SOLID compliance
 */
import { IStudent, ICourse } from "../models/interfaces";
export interface IStudentRepository {
    getById(stu_id: number): Promise<IStudent | null>;
    getByIdWithCourses(stu_id: number): Promise<(IStudent & {
        courses?: ICourse[];
    }) | null>;
    create(student: Omit<IStudent, "stu_id" | "created_at" | "updated_at">): Promise<IStudent>;
    update(stu_id: number, updates: Partial<IStudent>): Promise<void>;
    delete(stu_id: number): Promise<void>;
    enrollCourse(stu_id: number, course_id: number): Promise<void>;
    getCoursesEnrolled(stu_id: number): Promise<ICourse[]>;
    exists(stu_id: number): Promise<boolean>;
}
declare class StudentRepository implements IStudentRepository {
    getById(stu_id: number): Promise<IStudent | null>;
    getByIdWithCourses(stu_id: number): Promise<(IStudent & {
        courses?: ICourse[];
    }) | null>;
    create(student: Omit<IStudent, "stu_id" | "created_at" | "updated_at">): Promise<IStudent>;
    update(stu_id: number, updates: Partial<IStudent>): Promise<void>;
    delete(stu_id: number): Promise<void>;
    enrollCourse(stu_id: number, course_id: number): Promise<void>;
    getCoursesEnrolled(stu_id: number): Promise<ICourse[]>;
    exists(stu_id: number): Promise<boolean>;
}
export declare const studentRepository: StudentRepository;
export {};
//# sourceMappingURL=studentRepository.d.ts.map
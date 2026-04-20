-- 1.1 Student Table
CREATE TABLE students (
    id SERIAL PRIMARY KEY,                           -- auto-incrementing unique identifier
    name VARCHAR(100) NOT NULL,                      -- student name, required
    email VARCHAR(100) UNIQUE NOT NULL,              -- unique email, required
    registration_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- defaults to current time at insertion
);

-- 1.2 Course Table
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,                           -- auto-incrementing unique identifier
    course_name VARCHAR(100) NOT NULL,               -- course name, required
    instructor VARCHAR(100) NOT NULL,                -- instructor name, required
    credit_hours SMALLINT NOT NULL                   -- small integer type (saves space)
        CHECK (credit_hours > 0)                     -- must be strictly positive
);

-- 1.3 Enrollment Table
CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,                           -- auto-incrementing unique identifier

    student_id INTEGER NOT NULL,                     -- references student.id
    course_id INTEGER NOT NULL,                      -- references course.id

    assignment1 DECIMAL(5,2)                         -- up to 999.99, but constrained below
        CHECK (assignment1 BETWEEN 0 AND 100),

    assignment2 DECIMAL(5,2)
        CHECK (assignment2 BETWEEN 0 AND 100),

    midterm_exam DECIMAL(5,2)
        CHECK (midterm_exam BETWEEN 0 AND 100),

    final_exam DECIMAL(5,2)
        CHECK (final_exam BETWEEN 0 AND 100),

    final_project DECIMAL(5,2)
        CHECK (final_project BETWEEN 0 AND 100),

    -- Foreign key constraints enforce referential integrity
    CONSTRAINT fk_student
        FOREIGN KEY (student_id)
        REFERENCES student(id)
        ON DELETE CASCADE,                           -- if a student is deleted, remove enrollments

    CONSTRAINT fk_course
        FOREIGN KEY (course_id)
        REFERENCES course(id)
        ON DELETE CASCADE,                           -- if a course is deleted, remove enrollments

    -- Optional but usually desirable: prevent duplicate enrollments
    CONSTRAINT unique_enrollment UNIQUE (student_id, course_id)
);
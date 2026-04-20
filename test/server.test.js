const request = require("supertest");
const { app, pool } = require("../server");

beforeAll(async () => {
    await pool.query("DELETE FROM enrollments");
    await pool.query("DELETE FROM students");
    await pool.query("DELETE FROM courses");
});

afterAll(async () => {
    await pool.end();
});

describe("Comprehensive API Tests", () => {
    let studentId, courseId, enrollmentId;

    // --- STUDENTS ---
    it("1. Create student - Success", async () => {
        const res = await request(app).post("/api/students").send({ name: "Alice", email: "alice@test.com" });
        expect(res.statusCode).toBe(201);
        studentId = res.body.id;
    });

    it("2. Create student - Failure (Missing fields)", async () => {
        const res = await request(app).post("/api/students").send({ name: "Bob" });
        expect(res.statusCode).toBe(400);
        // Error: no email
    });

    it("3. Get all students", async () => {
        const res = await request(app).get("/api/students");
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("4. Get student by ID", async () => {
        const res = await request(app).get(`/api/students/${studentId}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe("Alice");
    });

    it("5. Get non-existent student", async () => {
        const res = await request(app).get("/api/students/9999");
        expect(res.statusCode).toBe(404);
    });

    it("6. Update student info", async () => {
        const res = await request(app).put(`/api/students/${studentId}`).send({ name: "Alice Smith", email: "alice_new@test.com" });
        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe("Alice Smith");
    });

    // --- COURSES ---
    it("7. Create course - Success", async () => {
        const res = await request(app).post("/api/courses").send({ course_name: "NodeJS", instructor: "Dr. Smith", credit_hours: 3 });
        expect(res.statusCode).toBe(201);
        courseId = res.body.id;
    });

    it("8. Get all courses", async () => {
        const res = await request(app).get("/api/courses");
        expect(res.statusCode).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
    });

    // --- ENROLLMENTS ---
    it("9. Enroll student in course", async () => {
        const res = await request(app).post("/api/enrollments").send({ student_id: studentId, course_id: courseId });
        expect(res.statusCode).toBe(201);
        enrollmentId = res.body.id;
    });

    it("10. Add grades to enrollment", async () => {
        const res = await request(app).put(`/api/enrollments/${enrollmentId}`).send({
            assignment1: 80, assignment2: 85, midterm_exam: 70, final_exam: 90, final_project: 100
        });
        expect(res.statusCode).toBe(200);
    });

    it("11. Calculate final grade - Accuracy check", async () => {
        const res = await request(app).get(`/api/enrollments/${enrollmentId}/final-grade`);
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("finalGrade");
        // (80*0.15 + 85*0.15 + 70*0.3 + 90*0.3 + 100*0.1) = 82.75
        expect(res.body.finalGrade).toBe("82.75");
    });

    it("12. Get final grade for non-existent enrollment", async () => {
        const res = await request(app).get("/api/enrollments/9999/final-grade");
        expect(res.statusCode).toBe(404);
    });

    // --- VALIDATIONS & DELETE ---
    it("13. Delete student - Success", async () => {
        const res = await request(app).delete(`/api/students/${studentId}`);
        expect(res.statusCode).toBe(200);
    });

    it("14. Delete non-existent student", async () => {
        const res = await request(app).delete("/api/students/9999");
        expect(res.statusCode).toBe(404);
    });

    it("15. Final check: Get student after deletion", async () => {
        const res = await request(app).get(`/api/students/${studentId}`);
        expect(res.statusCode).toBe(404);
    });
});
const express = require("express");
const { Pool } = require("pg");
require("dotenv").config()

const app = express();
app.use(express.json());

const pool = new Pool({
    host:     process.env.PG_HOST,
    user:     process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PORT === "4000" || process.env.NODE_ENV === "test"
        ? process.env.PG_DATABASE_TEST
        : process.env.PG_DATABASE,
    port: parseInt(process.env.PG_PORT, 10),
});

/* ===================== STUDENTS ===================== */

// CREATE
app.post("/api/students", async (req, res) => {
    const { name, email } = req.body;
    if (!name || !email)
        return res.status(400).json({ error: "Invalid input" });

    const result = await pool.query(
        "INSERT INTO students(name, email) VALUES($1,$2) RETURNING *",
        [name, email]
    );

    res.status(201).json(result.rows[0]);
});

// READ ALL
app.get("/api/students", async (req, res) => {
    const result = await pool.query("SELECT * FROM students");
    res.json(result.rows);
});

// READ ONE
app.get("/api/students/:id", async (req, res) => {
    const result = await pool.query(
        "SELECT * FROM students WHERE id=$1",
        [req.params.id]
    );

    if (result.rows.length === 0)
        return res.status(404).json({ error: "Not found" });

    res.json(result.rows[0]);
});

// UPDATE
app.put("/api/students/:id", async (req, res) => {
    const { name, email } = req.body;
    const { id } = req.params;

    const setClauses = [];
    const values = [];
    let paramIdx = 1; // PostgreSQL uses 1‑based positional params

    if (name !== undefined) { // use !== to allow empty string / null
        setClauses.push(`name = $${paramIdx++}`);
        values.push(name);
    }

    if (email !== undefined) {
        setClauses.push(`email = $${paramIdx++}`);
        values.push(email);
    }

    // If nothing to update, bail out
    if (setClauses.length === 0) {
        return res.status(400).json({ error: "Nothing to update" });
    }

    // Add the id as the final parameter
    values.push(id);

    const query = `
    UPDATE students
    SET ${setClauses.join(", ")}
    WHERE id = $${paramIdx}
    RETURNING *
  `;

    try {
        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Not found" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});


// DELETE
app.delete("/api/students/:id", async (req, res) => {
    const result = await pool.query(
        "DELETE FROM students WHERE id=$1 RETURNING *",
        [req.params.id]
    );

    if (result.rows.length === 0)
        return res.status(404).json({ error: "Not found" });

    res.json({ message: "Deleted" });
});

/* ===================== COURSES ===================== */

app.post("/api/courses", async (req, res) => {
    const { course_name, instructor, credit_hours } = req.body;

    const result = await pool.query(
        "INSERT INTO courses(course_name, instructor, credit_hours) VALUES($1,$2,$3) RETURNING *",
        [course_name, instructor, credit_hours]
    );

    res.status(201).json(result.rows[0]);
});

app.get("/api/courses", async (req, res) => {
    const result = await pool.query("SELECT * FROM courses");
    res.json(result.rows);
});

/* ===================== ENROLLMENTS ===================== */

// enroll student
app.post("/api/enrollments", async (req, res) => {
    const { student_id, course_id } = req.body;

    const result = await pool.query(
        "INSERT INTO enrollments(student_id, course_id) VALUES($1,$2) RETURNING *",
        [student_id, course_id]
    );

    res.status(201).json(result.rows[0]);
});

// add grades
app.put("/api/enrollments/:id", async (req, res) => {
    const {
        assignment1,
        assignment2,
        midterm_exam,
        final_exam,
        final_project,
    } = req.body;
    const { id } = req.params;

    const setClauses = [];
    const values = [];
    let idx = 1;

    if (assignment1 !== undefined) {
        setClauses.push(`assignment1 = $${idx++}`);
        values.push(assignment1);
    }
    if (assignment2 !== undefined) {
        setClauses.push(`assignment2 = $${idx++}`);
        values.push(assignment2);
    }
    if (midterm_exam !== undefined) {
        setClauses.push(`midterm_exam = $${idx++}`);
        values.push(midterm_exam);
    }
    if (final_exam !== undefined) {
        setClauses.push(`final_exam = $${idx++}`);
        values.push(final_exam);
    }
    if (final_project !== undefined) {
        setClauses.push(`final_project = $${idx++}`);
        values.push(final_project);
    }

    if (setClauses.length === 0) {
        return res.status(400).json({ error: "Nothing to update" });
    }

    values.push(id);

    const query = `
    UPDATE enrollments
    SET ${setClauses.join(", ")}
    WHERE id = $${idx}
    RETURNING *
  `;

    try {
        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Not found" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

// calculate final grade
app.get("/api/enrollments/:id/final-grade", async (req, res) => {
    const result = await pool.query(
        "SELECT * FROM enrollments WHERE id=$1",
        [req.params.id]
    );

    if (result.rows.length === 0)
        return res.status(404).json({ error: "Not found" });

    const e = result.rows[0];

    const final =
        e.assignment1 * 0.15 +
        e.assignment2 * 0.15 +
        e.midterm_exam * 0.3 +
        e.final_exam * 0.3 +
        e.final_project * 0.1;

    res.json({ finalGrade: final.toFixed(2) });
});

/* ===================== SERVER ===================== */

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, () =>
        console.log(`Server running on http://localhost:${PORT}`)
    );
}

module.exports = { app, pool };
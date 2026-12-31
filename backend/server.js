
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));
app.use(express.json());

// Home API
app.get('/', (req, res) => {
    res.send('Student Management API is running');
});

// GET - View all students
app.get('/students', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM students ORDER BY id'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Unable to fetch students'
        });
    }
});

// POST - Add student
app.post('/students', async (req, res) => {
    try {
        const { name, email, course } = req.body;

        if (!name?.trim() || !email?.trim() || !course?.trim()) {
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        const result = await pool.query(
            `INSERT INTO students (name, email, course)
             VALUES ($1, $2, $3) RETURNING *`,
            [name.trim(), email.trim(), course.trim()]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email already exists'
            });
        }

        res.status(500).json({
            error: 'Unable to add student'
        });
    }
});

// PUT - Update student
app.put('/students/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, course } = req.body;

        if (!name?.trim() || !email?.trim() || !course?.trim()) {
            return res.status(400).json({
                error: 'All fields are required'
            });
        }

        const result = await pool.query(
            `UPDATE students
             SET name = $1, email = $2, course = $3
             WHERE id = $4 RETURNING *`,
            [name.trim(), email.trim(), course.trim(), id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Student not found'
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email already exists'
            });
        }

        res.status(500).json({
            error: 'Unable to update student'
        });
    }
});

// DELETE - Delete student
app.delete('/students/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM students WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Student not found'
            });
        }

        res.json({
            message: 'Student deleted successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Unable to delete student'
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend running on port ${PORT}`);
});




// require('dotenv').config();

// const express = require('express');
// const cors = require('cors');
// const pool = require('./db');

// const app = express();

// app.use(cors());
// app.use(express.json());

// app.get('/students', async (req, res) => {
//     try {
//         const result = await pool.query(
//             'SELECT * FROM students ORDER BY id'
//         );
//         res.json(result.rows);
//     } catch (error) {
//         res.status(500).json({
//             error: 'Database error'
//         });
//     }
// });

// app.post('/students', async (req, res) => {
//     try {
//         const { name, email, course } = req.body;

//         const result = await pool.query(
//             `INSERT INTO students (name, email, course)
//              VALUES ($1, $2, $3) RETURNING *`,
//             [name, email, course]
//         );

//         res.status(201).json(result.rows[0]);
//     } catch (error) {
//         res.status(500).json({
//             error: 'Unable to add student'
//         });
//     }
// });

// app.listen(process.env.PORT || 5000, () => {
//     console.log('Backend server is running');
// });
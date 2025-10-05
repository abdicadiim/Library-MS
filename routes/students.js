const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all students
router.get('/', (req, res) => {
    const { search, sort } = req.query;
    let query = 'SELECT * FROM students';
    let params = [];

    if (search) {
        query += ' WHERE name LIKE ? OR student_id LIKE ? OR department LIKE ?';
        params = [`%${search}%`, `%${search}%`, `%${search}%`];
    }

    if (sort) {
        const validSorts = ['name', 'student_id', 'department'];
        if (validSorts.includes(sort)) {
            query += ` ORDER BY ${sort}`;
        }
    } else {
        query += ' ORDER BY created_at DESC';
    }

    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error fetching students:', err);
            return res.status(500).json({ error: 'Failed to fetch students' });
        }
        res.json(results);
    });
});

// Get student by ID
router.get('/:id', (req, res) => {
    const { id } = req.params;
    db.execute('SELECT * FROM students WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error fetching student:', err);
            return res.status(500).json({ error: 'Failed to fetch student' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(results[0]);
    });
});

// Add new student
router.post('/', (req, res) => {
    const { name, student_id, department, contact } = req.body;
    
    if (!name || !student_id || !department || !contact) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = 'INSERT INTO students (name, student_id, department, contact) VALUES (?, ?, ?, ?)';
    const params = [name, student_id, department, contact];

    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error adding student:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Student ID already exists' });
            }
            return res.status(500).json({ error: 'Failed to add student' });
        }
        res.status(201).json({ 
            message: 'Student added successfully', 
            id: results.insertId 
        });
    });
});

// Update student
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { name, student_id, department, contact } = req.body;
    
    if (!name || !student_id || !department || !contact) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = 'UPDATE students SET name = ?, student_id = ?, department = ?, contact = ? WHERE id = ?';
    const params = [name, student_id, department, contact, id];

    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error updating student:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Student ID already exists' });
            }
            return res.status(500).json({ error: 'Failed to update student' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student updated successfully' });
    });
});

// Delete student
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    
    db.execute('DELETE FROM students WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error deleting student:', err);
            return res.status(500).json({ error: 'Failed to delete student' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    });
});

module.exports = router;

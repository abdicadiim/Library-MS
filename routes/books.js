const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all books
router.get('/', (req, res) => {
    const { search, sort } = req.query;
    let query = 'SELECT * FROM books';
    let params = [];

    if (search) {
        query += ' WHERE title LIKE ? OR author LIKE ? OR category LIKE ?';
        params = [`%${search}%`, `%${search}%`, `%${search}%`];
    }

    if (sort) {
        const validSorts = ['title', 'author', 'category', 'quantity', 'published_date'];
        if (validSorts.includes(sort)) {
            query += ` ORDER BY ${sort}`;
        }
    } else {
        query += ' ORDER BY created_at DESC';
    }

    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error fetching books:', err);
            return res.status(500).json({ error: 'Failed to fetch books' });
        }
        res.json(results);
    });
});

// Get book by ID
router.get('/:id', (req, res) => {
    const { id } = req.params;
    db.execute('SELECT * FROM books WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error fetching book:', err);
            return res.status(500).json({ error: 'Failed to fetch book' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json(results[0]);
    });
});

// Add new book
router.post('/', (req, res) => {
    console.log('Received book data:', req.body);
    
    const { title, author, category, quantity, published_date } = req.body;
    
    if (!title || !author || !category || !quantity || !published_date) {
        console.log('Validation failed - missing fields');
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = 'INSERT INTO books (title, author, category, quantity, published_date) VALUES (?, ?, ?, ?, ?)';
    const params = [title, author, category, parseInt(quantity), published_date];

    console.log('Executing query:', query, 'with params:', params);

    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error adding book:', err);
            return res.status(500).json({ error: 'Failed to add book: ' + err.message });
        }
        console.log('Book added successfully:', results);
        res.status(201).json({ 
            message: 'Book added successfully', 
            id: results.insertId 
        });
    });
});

// Update book
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { title, author, category, quantity, published_date } = req.body;
    
    if (!title || !author || !category || !quantity || !published_date) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const query = 'UPDATE books SET title = ?, author = ?, category = ?, quantity = ?, published_date = ? WHERE id = ?';
    const params = [title, author, category, parseInt(quantity), published_date, id];

    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error updating book:', err);
            return res.status(500).json({ error: 'Failed to update book' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json({ message: 'Book updated successfully' });
    });
});

// Delete book
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    
    db.execute('DELETE FROM books WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error deleting book:', err);
            return res.status(500).json({ error: 'Failed to delete book' });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json({ message: 'Book deleted successfully' });
    });
});

module.exports = router;

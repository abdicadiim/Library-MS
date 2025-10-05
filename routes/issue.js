const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all issued books
router.get('/', (req, res) => {
    const query = `
        SELECT 
            ib.*,
            s.name as student_name,
            s.student_id as student_number,
            b.title as book_title,
            b.author as book_author
        FROM issued_books ib
        JOIN students s ON ib.student_id = s.id
        JOIN books b ON ib.book_id = b.id
        ORDER BY ib.created_at DESC
    `;
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching issued books:', err);
            return res.status(500).json({ error: 'Failed to fetch issued books' });
        }
        res.json(results);
    });
});

// Issue a book
router.post('/', (req, res) => {
    const { student_id, book_id, issue_date, return_date } = req.body;
    
    console.log('Received issue request:', req.body);
    
    if (!student_id || !book_id || !issue_date || !return_date) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if book is available first
    db.execute('SELECT quantity FROM books WHERE id = ?', [book_id], (err, results) => {
        if (err) {
            console.error('Error checking book quantity:', err);
            return res.status(500).json({ error: 'Failed to check book availability' });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (results[0].quantity <= 0) {
            return res.status(400).json({ error: 'Book is not available' });
        }

        // Insert issued book record
        const insertQuery = 'INSERT INTO issued_books (student_id, book_id, issue_date, return_date) VALUES (?, ?, ?, ?)';
        db.execute(insertQuery, [student_id, book_id, issue_date, return_date], (err, results) => {
            if (err) {
                console.error('Error issuing book:', err);
                return res.status(500).json({ error: 'Failed to issue book: ' + err.message });
            }

            console.log('Book issued successfully, updating quantity...');

            // Update book quantity
            const updateQuery = 'UPDATE books SET quantity = quantity - 1 WHERE id = ?';
            db.execute(updateQuery, [book_id], (err) => {
                if (err) {
                    console.error('Error updating book quantity:', err);
                    return res.status(500).json({ error: 'Failed to update book quantity: ' + err.message });
                }

                console.log('Book quantity updated successfully');
                res.status(201).json({ 
                    message: 'Book issued successfully', 
                    id: results.insertId 
                });
            });
        });
    });
});

// Get issued books by student ID
router.get('/student/:student_id', (req, res) => {
    const { student_id } = req.params;
    const query = `
        SELECT 
            ib.*,
            s.name as student_name,
            s.student_id as student_number,
            b.title as book_title,
            b.author as book_author
        FROM issued_books ib
        JOIN students s ON ib.student_id = s.id
        JOIN books b ON ib.book_id = b.id
        WHERE s.student_id = ? AND ib.status = 'issued'
        ORDER BY ib.created_at DESC
    `;
    
    db.execute(query, [student_id], (err, results) => {
        if (err) {
            console.error('Error fetching student issued books:', err);
            return res.status(500).json({ error: 'Failed to fetch student issued books' });
        }
        res.json(results);
    });
});

module.exports = router;

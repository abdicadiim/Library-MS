const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all returned books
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
        WHERE ib.status = 'returned'
        ORDER BY ib.updated_at DESC
    `;
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching returned books:', err);
            return res.status(500).json({ error: 'Failed to fetch returned books' });
        }
        res.json(results);
    });
});

// Return a book
router.put('/:id', (req, res) => {
    const { id } = req.params;
    
    console.log('Received return request for issue ID:', id);
    
    // Get issued book details
    const getQuery = 'SELECT * FROM issued_books WHERE id = ? AND status = "issued"';
    db.execute(getQuery, [id], (err, results) => {
        if (err) {
            console.error('Error fetching issued book:', err);
            return res.status(500).json({ error: 'Failed to fetch issued book: ' + err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: 'Issued book not found or already returned' });
        }

        const issuedBook = results[0];
        console.log('Found issued book:', issuedBook);

        // Update issued book status
        const updateQuery = 'UPDATE issued_books SET status = "returned" WHERE id = ?';
        db.execute(updateQuery, [id], (err) => {
            if (err) {
                console.error('Error updating issued book status:', err);
                return res.status(500).json({ error: 'Failed to update book status: ' + err.message });
            }

            console.log('Book status updated to returned, updating quantity...');

            // Update book quantity
            const quantityQuery = 'UPDATE books SET quantity = quantity + 1 WHERE id = ?';
            db.execute(quantityQuery, [issuedBook.book_id], (err) => {
                if (err) {
                    console.error('Error updating book quantity:', err);
                    return res.status(500).json({ error: 'Failed to update book quantity: ' + err.message });
                }

                console.log('Book quantity updated successfully');
                res.json({ message: 'Book returned successfully' });
            });
        });
    });
});

// Search issued books by student ID or book title
router.get('/search', (req, res) => {
    const { student_id, book_title } = req.query;
    
    if (!student_id && !book_title) {
        return res.status(400).json({ error: 'Please provide student_id or book_title' });
    }

    let query = `
        SELECT 
            ib.*,
            s.name as student_name,
            s.student_id as student_number,
            b.title as book_title,
            b.author as book_author
        FROM issued_books ib
        JOIN students s ON ib.student_id = s.id
        JOIN books b ON ib.book_id = b.id
        WHERE ib.status = 'issued'
    `;
    
    let params = [];
    
    if (student_id) {
        query += ' AND s.student_id LIKE ?';
        params.push(`%${student_id}%`);
    }
    
    if (book_title) {
        query += ' AND b.title LIKE ?';
        params.push(`%${book_title}%`);
    }
    
    query += ' ORDER BY ib.created_at DESC';
    
    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Error searching issued books:', err);
            return res.status(500).json({ error: 'Failed to search issued books' });
        }
        res.json(results);
    });
});

module.exports = router;

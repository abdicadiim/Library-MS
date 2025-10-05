const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

// Import database connection
const db = require('./db');

// Import routes
const booksRoutes = require('./routes/books');
const studentsRoutes = require('./routes/students');
const issueRoutes = require('./routes/issue');
const returnRoutes = require('./routes/return');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/books', booksRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/issue', issueRoutes);
app.use('/api/return', returnRoutes);

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/books', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'books.html'));
});

app.get('/students', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'students.html'));
});

app.get('/issue-book', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'issue-book.html'));
});

app.get('/return-book', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'return-book.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

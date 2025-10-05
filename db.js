const mysql = require('mysql2');
require('dotenv').config();

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'library_management',
    port: process.env.DB_PORT || 3306
};

// Create connection pool
const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Create database if it doesn't exist
// const createDatabase = () => {
//     const connection = mysql.createConnection({
//         host: dbConfig.host,
//         user: dbConfig.user,
//         password: dbConfig.password,
//         port: dbConfig.port
//     });

//     connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`, (err) => {
//         if (err) {
//             console.error('Error creating database:', err);
//         } else {
//             console.log(`Database ${dbConfig.database} created or already exists`);
//         }
//         connection.end();
//     });
// };

// Create tables
// const createTables = () => {
//     const queries = [
//         `CREATE TABLE IF NOT EXISTS books (
//             id INT AUTO_INCREMENT PRIMARY KEY,
//             title VARCHAR(255) NOT NULL,
//             author VARCHAR(255) NOT NULL,
//             category VARCHAR(100) NOT NULL,
//             quantity INT NOT NULL DEFAULT 0,
//             published_date DATE NOT NULL,
//             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//         )`,
//         `CREATE TABLE IF NOT EXISTS students (
//             id INT AUTO_INCREMENT PRIMARY KEY,
//             name VARCHAR(255) NOT NULL,
//             student_id VARCHAR(50) UNIQUE NOT NULL,
//             department VARCHAR(100) NOT NULL,
//             contact VARCHAR(20) NOT NULL,
//             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//         )`,
//         `CREATE TABLE IF NOT EXISTS issued_books (
//             id INT AUTO_INCREMENT PRIMARY KEY,
//             student_id INT NOT NULL,
//             book_id INT NOT NULL,
//             issue_date DATE NOT NULL,
//             return_date DATE NOT NULL,
//             status ENUM('issued', 'returned') DEFAULT 'issued',
//             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//             FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
//             FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
//         )`
//     ];

//     queries.forEach((query, index) => {
//         pool.execute(query, (err) => {
//             if (err) {
//                 console.error(`Error creating table ${index + 1}:`, err);
//             } else {
//                 console.log(`Table ${index + 1} created or already exists`);
//             }
//         });
//     });
// };

// Initialize database
// const initializeDatabase = () => {
//     createDatabase();
//     setTimeout(() => {
//         createTables();
//     }, 1000);
// };

// Test connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to database:', err);
    } else {
        console.log('Connected to MySQL database');
        connection.release();
        // initializeDatabase();
    }
});

module.exports = pool;

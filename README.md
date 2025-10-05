# Library Management System

A complete web-based Library Management System built with Node.js, Express.js, MySQL, and Bootstrap.

## 🚀 Features

- **Books Management**: Add, edit, delete, and view books with search and sort functionality
- **Student Management**: Manage student information and registrations
- **Issue Books**: Issue books to students with automatic quantity updates
- **Return Books**: Process book returns and update inventory
- **Contact System**: Contact form with FAQ section
- **Responsive Design**: Modern Bootstrap UI with mobile support
- **Real-time Statistics**: Dashboard with library statistics

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Bootstrap 5, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Styling**: Bootstrap 5, Font Awesome icons
- **API**: RESTful API design

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm (Node Package Manager)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd library-management-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Setup

#### Option A: Using phpMyAdmin (Recommended)
1. Open phpMyAdmin in your browser
2. Create a new database named `library_management`
3. The application will automatically create the required tables on first run

#### Option B: Using MySQL Command Line
```sql
CREATE DATABASE library_management;
USE library_management;
```

### 4. Environment Configuration
Create a `.env` file in the root directory with the following content:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=library_management
DB_PORT=3306

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 5. Run the Application
```bash
# Development mode with auto-restart
npm run dev

# Or production mode
npm start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
library-management-system/
├── public/                 # Frontend files
│   ├── css/
│   │   └── style.css      # Custom CSS styles
│   ├── js/
│   │   ├── main.js        # Main JavaScript utilities
│   │   ├── books.js       # Books management
│   │   ├── students.js    # Students management
│   │   ├── issue-book.js  # Issue book functionality
│   │   ├── return-book.js # Return book functionality
│   │   └── contact.js     # Contact form
│   ├── index.html         # Home page
│   ├── books.html         # Books management page
│   ├── students.html      # Students management page
│   ├── issue-book.html    # Issue book page
│   ├── return-book.html   # Return book page
│   └── contact.html       # Contact page
├── routes/                # API routes
│   ├── books.js          # Books API endpoints
│   ├── students.js       # Students API endpoints
│   ├── issue.js          # Issue book API endpoints
│   └── return.js         # Return book API endpoints
├── db.js                 # Database connection and setup
├── server.js             # Main server file
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## 🗄️ Database Schema

### Books Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `title` (VARCHAR(255), NOT NULL)
- `author` (VARCHAR(255), NOT NULL)
- `category` (VARCHAR(100), NOT NULL)
- `quantity` (INT, NOT NULL, DEFAULT 0)
- `published_date` (DATE, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)

### Students Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `name` (VARCHAR(255), NOT NULL)
- `student_id` (VARCHAR(50), UNIQUE, NOT NULL)
- `department` (VARCHAR(100), NOT NULL)
- `contact` (VARCHAR(20), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)

### Issued Books Table
- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `student_id` (INT, NOT NULL, FOREIGN KEY)
- `book_id` (INT, NOT NULL, FOREIGN KEY)
- `issue_date` (DATE, NOT NULL)
- `return_date` (DATE, NOT NULL)
- `status` (ENUM('issued', 'returned'), DEFAULT 'issued')
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)

## 🔧 API Endpoints

### Books API (`/api/books`)
- `GET /` - Get all books (with search and sort)
- `GET /:id` - Get book by ID
- `POST /` - Add new book
- `PUT /:id` - Update book
- `DELETE /:id` - Delete book

### Students API (`/api/students`)
- `GET /` - Get all students (with search and sort)
- `GET /:id` - Get student by ID
- `POST /` - Add new student
- `PUT /:id` - Update student
- `DELETE /:id` - Delete student

### Issue API (`/api/issue`)
- `GET /` - Get all issued books
- `POST /` - Issue a book
- `GET /student/:student_id` - Get issued books by student

### Return API (`/api/return`)
- `GET /` - Get all returned books
- `PUT /:id` - Return a book
- `GET /search` - Search issued books

## 🎨 Features Overview

### Home Page
- Welcome message and navigation
- Quick access cards for all features
- Real-time library statistics
- Modern hero section with Bootstrap

### Books Management
- Add new books with validation
- Edit existing book information
- Delete books with confirmation
- Search books by title, author, or category
- Sort books by various criteria
- Responsive table with hover effects

### Student Management
- Add new students with unique student ID validation
- Edit student information
- Delete students with confirmation
- Search students by name, ID, or department
- Sort students by various criteria

### Issue Book
- Select student and book from dropdowns
- Set issue and return dates
- Automatic book quantity updates
- Book and student details display
- Recently issued books list

### Return Book
- Search issued books by student ID or book title
- Mark books as returned
- Automatic quantity updates
- Overdue book highlighting
- Recently returned books list

### Contact Page
- Contact form with validation
- Contact information display
- FAQ section with accordion
- Quick links to other sections

## 🚀 Usage

1. **Start the server**: Run `npm start` or `npm run dev`
2. **Access the application**: Open `http://localhost:3000` in your browser
3. **Add books**: Go to Books section and add your library's book collection
4. **Add students**: Go to Students section and register students
5. **Issue books**: Use the Issue Book section to lend books to students
6. **Return books**: Use the Return Book section to process returns

## 🔒 Security Features

- Input validation on both frontend and backend
- SQL injection prevention with parameterized queries
- XSS protection with proper data sanitization
- CORS configuration for API security

## 🎯 Future Enhancements

- User authentication and authorization
- Email notifications for overdue books
- Book reservation system
- Advanced reporting and analytics
- Mobile app integration
- Barcode scanning for books and students

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check MySQL service is running
   - Verify database credentials in `.env` file
   - Ensure database exists

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing process using the port

3. **Module Not Found Error**
   - Run `npm install` to install dependencies
   - Check Node.js version compatibility

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions, please use the contact form in the application or create an issue in the repository.

---

**Happy Library Managing! 📚**
#   L i b r a r y - M S 
 
 #   L i b r a r y M S 
 
 #   L i b r a r y - M S 
 
 

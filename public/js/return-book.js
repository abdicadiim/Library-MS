// Return Book JavaScript

let allIssuedBooks = [];
let filteredIssuedBooks = [];
let recentReturns = [];

// Load data on page load
const loadData = async () => {
    try {
        const [issuedBooks, returnedBooks] = await Promise.all([
            LibrarySystem.apiRequest('/issue'),
            LibrarySystem.apiRequest('/return')
        ]);
        
        allIssuedBooks = issuedBooks.filter(book => book.status === 'issued');
        filteredIssuedBooks = [...allIssuedBooks];
        recentReturns = returnedBooks.slice(0, 10); // Get last 10 returns
        
        displayIssuedBooks();
        displayRecentReturns();
    } catch (error) {
        console.error('Error loading data:', error);
        LibrarySystem.showAlert('Failed to load data: ' + error.message, 'danger');
    }
};

// Display issued books in table
const displayIssuedBooks = () => {
    if (filteredIssuedBooks.length === 0) {
        document.getElementById('issuedBooksTable').innerHTML = '<div class="alert alert-info">No issued books found</div>';
        return;
    }

    const columns = [
        { key: 'student_name', header: 'Student Name' },
        { key: 'student_number', header: 'Student ID' },
        { key: 'book_title', header: 'Book Title' },
        { key: 'book_author', header: 'Author' },
        { 
            key: 'issue_date', 
            header: 'Issue Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        },
        { 
            key: 'return_date', 
            header: 'Due Date',
            formatter: (value) => {
                const dueDate = new Date(value);
                const today = new Date();
                const isOverdue = dueDate < today;
                
                let html = LibrarySystem.formatDate(value);
                if (isOverdue) {
                    html += ' <span class="badge bg-danger ms-1">Overdue</span>';
                }
                return html;
            }
        }
    ];

    const actions = [
        {
            class: 'success',
            icon: 'fas fa-check',
            title: 'Return Book',
            onClick: 'returnBook'
        }
    ];

    const tableHtml = LibrarySystem.createTable(filteredIssuedBooks, columns, actions);
    document.getElementById('issuedBooksTable').innerHTML = tableHtml;
};

// Display recent returns
const displayRecentReturns = () => {
    if (recentReturns.length === 0) {
        document.getElementById('recentReturns').innerHTML = '<div class="alert alert-info">No recent returns found</div>';
        return;
    }

    const columns = [
        { key: 'student_name', header: 'Student Name' },
        { key: 'student_number', header: 'Student ID' },
        { key: 'book_title', header: 'Book Title' },
        { key: 'book_author', header: 'Author' },
        { 
            key: 'issue_date', 
            header: 'Issue Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        },
        { 
            key: 'return_date', 
            header: 'Due Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        },
        { 
            key: 'updated_at', 
            header: 'Returned On',
            formatter: (value) => LibrarySystem.formatDateTime(value)
        }
    ];

    const tableHtml = LibrarySystem.createTable(recentReturns, columns);
    document.getElementById('recentReturns').innerHTML = tableHtml;
};

// Search issued books
const searchIssuedBooks = async () => {
    const studentId = document.getElementById('searchStudentId').value.trim();
    const bookTitle = document.getElementById('searchBookTitle').value.trim();
    
    if (!studentId && !bookTitle) {
        LibrarySystem.showAlert('Please enter student ID or book title to search', 'warning');
        return;
    }

    try {
        LibrarySystem.showLoading(document.getElementById('issuedBooksTable'));
        
        const params = new URLSearchParams();
        if (studentId) params.append('student_id', studentId);
        if (bookTitle) params.append('book_title', bookTitle);
        
        const results = await LibrarySystem.apiRequest(`/return/search?${params.toString()}`);
        
        filteredIssuedBooks = results;
        displayIssuedBooks();
        
        if (results.length === 0) {
            LibrarySystem.showAlert('No issued books found matching your search criteria', 'info');
        }
    } catch (error) {
        console.error('Error searching issued books:', error);
        LibrarySystem.showAlert('Failed to search issued books: ' + error.message, 'danger');
    }
};

// Load all issued books
const loadAllIssuedBooks = async () => {
    try {
        LibrarySystem.showLoading(document.getElementById('issuedBooksTable'));
        
        const results = await LibrarySystem.apiRequest('/issue');
        allIssuedBooks = results.filter(book => book.status === 'issued');
        filteredIssuedBooks = [...allIssuedBooks];
        
        displayIssuedBooks();
        
        // Clear search fields
        document.getElementById('searchStudentId').value = '';
        document.getElementById('searchBookTitle').value = '';
    } catch (error) {
        console.error('Error loading issued books:', error);
        LibrarySystem.showAlert('Failed to load issued books: ' + error.message, 'danger');
    }
};

// Return book
const returnBook = (button) => {
    const issueId = button.getAttribute('data-id');
    const issuedBook = filteredIssuedBooks.find(book => book.id == issueId);
    
    if (!issuedBook) {
        LibrarySystem.showAlert('Issued book not found', 'danger');
        return;
    }

    // Check if book is overdue
    const dueDate = new Date(issuedBook.return_date);
    const today = new Date();
    const isOverdue = dueDate < today;
    
    let message = `Are you sure you want to return "<strong>${issuedBook.book_title}</strong>" by ${issuedBook.book_author}?<br><br>`;
    message += `<strong>Student:</strong> ${issuedBook.student_name} (${issuedBook.student_number})<br>`;
    message += `<strong>Due Date:</strong> ${LibrarySystem.formatDate(issuedBook.return_date)}<br><br>`;
    
    if (isOverdue) {
        message += '<span class="text-danger"><strong>⚠️ This book is overdue!</strong></span><br><br>';
    }
    
    message += 'This action will update the book quantity and mark it as returned.';

    LibrarySystem.showModal(
        'Return Book',
        message,
        async () => {
            try {
                await LibrarySystem.apiRequest(`/return/${issueId}`, {
                    method: 'PUT'
                });

                LibrarySystem.showAlert('Book returned successfully!', 'success');
                
                // Reload data
                loadData();
            } catch (error) {
                console.error('Error returning book:', error);
                LibrarySystem.showAlert('Failed to return book: ' + error.message, 'danger');
            }
        }
    );
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Load data on page load
    loadData();
    
    // Add event listeners for search
    document.getElementById('searchStudentId').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchIssuedBooks();
        }
    });
    
    document.getElementById('searchBookTitle').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchIssuedBooks();
        }
    });
});

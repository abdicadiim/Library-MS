// Issue Book JavaScript

let allStudents = [];
let allBooks = [];
let recentIssues = [];

// Load data on page load
const loadData = async () => {
    try {
        const [students, books, issues] = await Promise.all([
            LibrarySystem.apiRequest('/students'),
            LibrarySystem.apiRequest('/books'),
            LibrarySystem.apiRequest('/issue')
        ]);
        
        allStudents = students;
        allBooks = books;
        recentIssues = issues.slice(0, 10); // Get last 10 issues
        
        populateStudentDropdown();
        populateBookDropdown();
        displayRecentIssues();
        
        // Set default dates
        setDefaultDates();
    } catch (error) {
        console.error('Error loading data:', error);
        LibrarySystem.showAlert('Failed to load data: ' + error.message, 'danger');
    }
};

// Populate student dropdown
const populateStudentDropdown = () => {
    const select = document.getElementById('selectStudent');
    select.innerHTML = '<option value="">Choose a student...</option>';
    
    allStudents.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.student_id}) - ${student.department}`;
        select.appendChild(option);
    });
};

// Populate book dropdown
const populateBookDropdown = () => {
    const select = document.getElementById('selectBook');
    select.innerHTML = '<option value="">Choose a book...</option>';
    
    allBooks.forEach(book => {
        if (book.quantity > 0) {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = `${book.title} by ${book.author} (Available: ${book.quantity})`;
            select.appendChild(option);
        }
    });
};

// Set default dates
const setDefaultDates = () => {
    const today = new Date();
    const returnDate = new Date();
    returnDate.setDate(today.getDate() + 14); // 14 days from today
    
    document.getElementById('issueDate').value = today.toISOString().split('T')[0];
    document.getElementById('returnDate').value = returnDate.toISOString().split('T')[0];
};

// Display recent issues
const displayRecentIssues = () => {
    if (recentIssues.length === 0) {
        document.getElementById('recentIssues').innerHTML = '<div class="alert alert-info">No recent issues found</div>';
        return;
    }

    const columns = [
        { key: 'student_name', header: 'Student' },
        { key: 'book_title', header: 'Book' },
        { 
            key: 'issue_date', 
            header: 'Issue Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        },
        { 
            key: 'return_date', 
            header: 'Return Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        },
        { 
            key: 'status', 
            header: 'Status',
            formatter: (value) => {
                const badgeClass = value === 'issued' ? 'warning' : 'success';
                return `<span class="badge bg-${badgeClass}">${value.charAt(0).toUpperCase() + value.slice(1)}</span>`;
            }
        }
    ];

    const tableHtml = LibrarySystem.createTable(recentIssues, columns);
    document.getElementById('recentIssues').innerHTML = tableHtml;
};

// Show book details
const showBookDetails = (bookId) => {
    const book = allBooks.find(b => b.id == bookId);
    if (!book) return;

    const bookDetails = document.getElementById('bookDetails');
    bookDetails.innerHTML = `
        <div class="row">
            <div class="col-4">
                <i class="fas fa-book fa-3x text-primary"></i>
            </div>
            <div class="col-8">
                <h6 class="fw-bold">${book.title}</h6>
                <p class="text-muted mb-1">by ${book.author}</p>
                <p class="mb-1"><strong>Category:</strong> ${book.category}</p>
                <p class="mb-1"><strong>Available:</strong> ${book.quantity}</p>
                <p class="mb-0"><strong>Published:</strong> ${LibrarySystem.formatDate(book.published_date)}</p>
            </div>
        </div>
    `;
};

// Show student details
const showStudentDetails = (studentId) => {
    const student = allStudents.find(s => s.id == studentId);
    if (!student) return;

    const studentDetails = document.getElementById('studentDetails');
    studentDetails.innerHTML = `
        <div class="row">
            <div class="col-4">
                <i class="fas fa-user fa-3x text-success"></i>
            </div>
            <div class="col-8">
                <h6 class="fw-bold">${student.name}</h6>
                <p class="text-muted mb-1">${student.student_id}</p>
                <p class="mb-1"><strong>Department:</strong> ${student.department}</p>
                <p class="mb-0"><strong>Contact:</strong> ${student.contact}</p>
            </div>
        </div>
    `;
};

// Issue book
const issueBook = async () => {
    const formData = {
        student_id: document.getElementById('selectStudent').value,
        book_id: document.getElementById('selectBook').value,
        issue_date: document.getElementById('issueDate').value,
        return_date: document.getElementById('returnDate').value
    };

    const errors = LibrarySystem.validateForm(formData, ['student_id', 'book_id', 'issue_date', 'return_date']);
    
    if (errors.length > 0) {
        LibrarySystem.showAlert(errors.join('<br>'), 'danger');
        return;
    }

    // Validate dates
    const issueDate = new Date(formData.issue_date);
    const returnDate = new Date(formData.return_date);
    
    if (returnDate <= issueDate) {
        LibrarySystem.showAlert('Return date must be after issue date', 'danger');
        return;
    }

    // Check if return date is not too far in the future (e.g., 6 months)
    const maxReturnDate = new Date(issueDate);
    maxReturnDate.setMonth(maxReturnDate.getMonth() + 6);
    
    if (returnDate > maxReturnDate) {
        LibrarySystem.showAlert('Return date cannot be more than 6 months from issue date', 'danger');
        return;
    }

    try {
        await LibrarySystem.apiRequest('/issue', {
            method: 'POST',
            body: JSON.stringify(formData)
        });

        LibrarySystem.showAlert('Book issued successfully!', 'success');
        
        // Reset form
        document.getElementById('issueBookForm').reset();
        setDefaultDates();
        
        // Clear details
        document.getElementById('bookDetails').innerHTML = `
            <div class="text-center text-muted">
                <i class="fas fa-book fa-3x mb-3"></i>
                <p>Select a book to view details</p>
            </div>
        `;
        
        document.getElementById('studentDetails').innerHTML = `
            <div class="text-center text-muted">
                <i class="fas fa-user fa-3x mb-3"></i>
                <p>Select a student to view details</p>
            </div>
        `;
        
        // Reload data
        loadData();
    } catch (error) {
        console.error('Error issuing book:', error);
        LibrarySystem.showAlert('Failed to issue book: ' + error.message, 'danger');
    }
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Load data on page load
    loadData();
    
    // Add event listeners for dropdowns
    document.getElementById('selectStudent').addEventListener('change', (e) => {
        if (e.target.value) {
            showStudentDetails(e.target.value);
        } else {
            document.getElementById('studentDetails').innerHTML = `
                <div class="text-center text-muted">
                    <i class="fas fa-user fa-3x mb-3"></i>
                    <p>Select a student to view details</p>
                </div>
            `;
        }
    });
    
    document.getElementById('selectBook').addEventListener('change', (e) => {
        if (e.target.value) {
            showBookDetails(e.target.value);
        } else {
            document.getElementById('bookDetails').innerHTML = `
                <div class="text-center text-muted">
                    <i class="fas fa-book fa-3x mb-3"></i>
                    <p>Select a book to view details</p>
                </div>
            `;
        }
    });
    
    // Add event listener for issue date to auto-update return date
    document.getElementById('issueDate').addEventListener('change', (e) => {
        const issueDate = new Date(e.target.value);
        const returnDate = new Date(issueDate);
        returnDate.setDate(issueDate.getDate() + 14); // 14 days from issue date
        
        document.getElementById('returnDate').value = returnDate.toISOString().split('T')[0];
    });
});

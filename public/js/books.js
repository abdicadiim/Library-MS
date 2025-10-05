// Books Management JavaScript

let allBooks = [];
let filteredBooks = [];

// Load books from API
const loadBooks = async () => {
    try {
        LibrarySystem.showLoading(document.getElementById('booksTable'));
        
        const books = await LibrarySystem.apiRequest('/books');
        allBooks = books;
        filteredBooks = [...books];
        
        displayBooks();
    } catch (error) {
        console.error('Error loading books:', error);
        LibrarySystem.showAlert('Failed to load books: ' + error.message, 'danger');
        document.getElementById('booksTable').innerHTML = '<div class="alert alert-danger">Failed to load books</div>';
    }
};

// Display books in table
const displayBooks = () => {
    const columns = [
        { key: 'id', header: 'ID' },
        { key: 'title', header: 'Title' },
        { key: 'author', header: 'Author' },
        { key: 'category', header: 'Category' },
        { key: 'quantity', header: 'Quantity' },
        { 
            key: 'published_date', 
            header: 'Published Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        }
    ];

    const actions = [
        {
            class: 'primary',
            icon: 'fas fa-edit',
            title: 'Edit Book',
            onClick: 'editBook'
        },
        {
            class: 'danger',
            icon: 'fas fa-trash',
            title: 'Delete Book',
            onClick: 'deleteBook'
        }
    ];

    const tableHtml = LibrarySystem.createTable(filteredBooks, columns, actions);
    document.getElementById('booksTable').innerHTML = tableHtml;
};

// Search books
const searchBooks = (searchTerm) => {
    if (!searchTerm.trim()) {
        filteredBooks = [...allBooks];
    } else {
        filteredBooks = allBooks.filter(book => 
            book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    displayBooks();
};

// Sort books
const sortBooks = (sortBy) => {
    if (!sortBy) {
        filteredBooks = [...allBooks];
    } else {
        filteredBooks.sort((a, b) => {
            if (sortBy === 'quantity') {
                return a[sortBy] - b[sortBy];
            }
            return a[sortBy].localeCompare(b[sortBy]);
        });
    }
    displayBooks();
};

// Add new book
const addBook = async () => {
    console.log('Add book function called');
    
    // Prevent double submission
    const addBookBtn = document.querySelector('#addBookModal .btn-primary');
    if (addBookBtn.disabled) {
        console.log('Button already processing, ignoring duplicate click');
        return;
    }
    
    // Disable button to prevent double submission
    addBookBtn.disabled = true;
    addBookBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    
    try {
        // Get form elements
        const titleEl = document.getElementById('bookTitle');
        const authorEl = document.getElementById('bookAuthor');
        const categoryEl = document.getElementById('bookCategory');
        const quantityEl = document.getElementById('bookQuantity');
        const dateEl = document.getElementById('bookPublishedDate');
        
        console.log('Form elements found:', {
            title: titleEl?.value,
            author: authorEl?.value,
            category: categoryEl?.value,
            quantity: quantityEl?.value,
            date: dateEl?.value
        });
        
        const formData = {
            title: titleEl?.value?.trim() || '',
            author: authorEl?.value?.trim() || '',
            category: categoryEl?.value || '',
            quantity: parseInt(quantityEl?.value) || 0,
            published_date: dateEl?.value || ''
        };

        console.log('Form data processed:', formData);

        // Check if LibrarySystem is available
        if (typeof LibrarySystem === 'undefined') {
            console.error('LibrarySystem is not defined!');
            alert('LibrarySystem is not loaded. Please refresh the page.');
            return;
        }

        const errors = LibrarySystem.validateForm(formData, ['title', 'author', 'category', 'quantity', 'published_date']);
        
        if (errors.length > 0) {
            console.log('Validation errors:', errors);
            LibrarySystem.showAlert(errors.join('<br>'), 'danger');
            return;
        }

        console.log('Sending request to API...');
        const result = await LibrarySystem.apiRequest('/books', {
            method: 'POST',
            body: JSON.stringify(formData)
        });

        console.log('API response:', result);
        LibrarySystem.showAlert('Book added successfully!', 'success');
        
        // Close modal and reset form
        const modal = bootstrap.Modal.getInstance(document.getElementById('addBookModal'));
        if (modal) {
            modal.hide();
        }
        document.getElementById('addBookForm').reset();
        
        // Reload books
        loadBooks();
        
    } catch (error) {
        console.error('Error adding book:', error);
        LibrarySystem.showAlert('Failed to add book: ' + error.message, 'danger');
    } finally {
        // Re-enable button
        addBookBtn.disabled = false;
        addBookBtn.innerHTML = '<i class="fas fa-save"></i> Add Book';
    }
};

// Make addBook function globally accessible
window.addBook = addBook;

// Edit book
const editBook = async (button) => {
    const bookId = button.getAttribute('data-id');
    const book = allBooks.find(b => b.id == bookId);
    
    if (!book) {
        LibrarySystem.showAlert('Book not found', 'danger');
        return;
    }

    // Populate edit form
    document.getElementById('editBookId').value = book.id;
    document.getElementById('editBookTitle').value = book.title;
    document.getElementById('editBookAuthor').value = book.author;
    document.getElementById('editBookCategory').value = book.category;
    document.getElementById('editBookQuantity').value = book.quantity;
    document.getElementById('editBookPublishedDate').value = book.published_date;

    // Show edit modal
    const modal = new bootstrap.Modal(document.getElementById('editBookModal'));
    modal.show();
};

// Update book
const updateBook = async () => {
    const bookId = document.getElementById('editBookId').value;
    const formData = {
        title: document.getElementById('editBookTitle').value.trim(),
        author: document.getElementById('editBookAuthor').value.trim(),
        category: document.getElementById('editBookCategory').value,
        quantity: parseInt(document.getElementById('editBookQuantity').value),
        published_date: document.getElementById('editBookPublishedDate').value
    };

    const errors = LibrarySystem.validateForm(formData, ['title', 'author', 'category', 'quantity', 'published_date']);
    
    if (errors.length > 0) {
        LibrarySystem.showAlert(errors.join('<br>'), 'danger');
        return;
    }

    try {
        await LibrarySystem.apiRequest(`/books/${bookId}`, {
            method: 'PUT',
            body: JSON.stringify(formData)
        });

        LibrarySystem.showAlert('Book updated successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editBookModal'));
        modal.hide();
        
        // Reload books
        loadBooks();
    } catch (error) {
        console.error('Error updating book:', error);
        LibrarySystem.showAlert('Failed to update book: ' + error.message, 'danger');
    }
};

// Delete book
const deleteBook = (button) => {
    const bookId = button.getAttribute('data-id');
    const book = allBooks.find(b => b.id == bookId);
    
    if (!book) {
        LibrarySystem.showAlert('Book not found', 'danger');
        return;
    }

    LibrarySystem.showModal(
        'Delete Book',
        `Are you sure you want to delete "<strong>${book.title}</strong>" by ${book.author}?<br><br>This action cannot be undone.`,
        async () => {
            try {
                await LibrarySystem.apiRequest(`/books/${bookId}`, {
                    method: 'DELETE'
                });

                LibrarySystem.showAlert('Book deleted successfully!', 'success');
                loadBooks();
            } catch (error) {
                console.error('Error deleting book:', error);
                LibrarySystem.showAlert('Failed to delete book: ' + error.message, 'danger');
            }
        }
    );
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    console.log('Books page loaded, initializing...');
    
    // Load books on page load
    loadBooks();
    
    // Setup search
    LibrarySystem.setupSearch('searchBooks', searchBooks);
    
    // Setup sort
    LibrarySystem.setupSort('sortBooks', sortBooks);
    
    // Reset form when modal is closed
    document.getElementById('addBookModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('addBookForm').reset();
    });
    
    document.getElementById('editBookModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('editBookForm').reset();
    });
});

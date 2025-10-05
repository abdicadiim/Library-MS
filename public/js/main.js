// Main JavaScript file for Library Management System

// API Base URL
const API_BASE_URL = '/api';

// Utility Functions
const showAlert = (message, type = 'success') => {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Insert at the top of the page
    const container = document.querySelector('.container') || document.body;
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
};

const showModal = (title, content, onConfirm = null) => {
    const modalHtml = `
        <div class="modal fade" id="confirmModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        ${content}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="confirmBtn">Confirm</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    const existingModal = document.getElementById('confirmModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add new modal
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
    
    if (onConfirm) {
        document.getElementById('confirmBtn').addEventListener('click', () => {
            onConfirm();
            modal.hide();
        });
    }
    
    modal.show();
};

const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// API Functions
const apiRequest = async (url, options = {}) => {
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
};

// Statistics Functions
const loadStatistics = async () => {
    try {
        const [books, students, issuedBooks] = await Promise.all([
            apiRequest('/books'),
            apiRequest('/students'),
            apiRequest('/issue')
        ]);
        
        const totalBooks = books.reduce((sum, book) => sum + book.quantity, 0);
        const issuedCount = issuedBooks.filter(book => book.status === 'issued').length;
        const availableBooks = totalBooks - issuedCount;
        
        // Update statistics on homepage
        const totalBooksEl = document.getElementById('totalBooks');
        const totalStudentsEl = document.getElementById('totalStudents');
        const issuedBooksEl = document.getElementById('issuedBooks');
        const availableBooksEl = document.getElementById('availableBooks');
        
        if (totalBooksEl) totalBooksEl.textContent = books.length;
        if (totalStudentsEl) totalStudentsEl.textContent = students.length;
        if (issuedBooksEl) issuedBooksEl.textContent = issuedCount;
        if (availableBooksEl) availableBooksEl.textContent = availableBooks;
        
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
};

// Form Validation
const validateForm = (formData, requiredFields) => {
    const errors = [];
    
    requiredFields.forEach(field => {
        const value = formData[field];
        if (!value || (typeof value === 'string' && value.trim() === '') || (typeof value === 'number' && value <= 0)) {
            errors.push(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
        }
    });
    
    return errors;
};

// Table Functions
const createTable = (data, columns, actions = null) => {
    if (!data || data.length === 0) {
        return '<div class="alert alert-info">No data available</div>';
    }
    
    let tableHtml = `
        <div class="table-responsive">
            <table class="table table-striped table-hover">
                <thead>
                    <tr>
                        ${columns.map(col => `<th>${col.header}</th>`).join('')}
                        ${actions ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>
                <tbody>
    `;
    
    data.forEach(item => {
        tableHtml += '<tr>';
        columns.forEach(col => {
            let value = item[col.key];
            if (col.formatter) {
                value = col.formatter(value, item);
            }
            tableHtml += `<td>${value}</td>`;
        });
        
        if (actions) {
            tableHtml += '<td>';
            actions.forEach(action => {
                const onClick = action.onClick ? `onclick="${action.onClick}(this)"` : '';
                tableHtml += `
                    <button class="btn btn-sm btn-${action.class}" 
                            data-id="${item.id}" 
                            ${onClick}
                            title="${action.title}">
                        <i class="${action.icon}"></i>
                    </button>
                `;
            });
            tableHtml += '</td>';
        }
        
        tableHtml += '</tr>';
    });
    
    tableHtml += `
                </tbody>
            </table>
        </div>
    `;
    
    return tableHtml;
};

// Search and Filter Functions
const setupSearch = (searchInputId, searchFunction) => {
    const searchInput = document.getElementById(searchInputId);
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                searchFunction(e.target.value);
            }, 300);
        });
    }
};

const setupSort = (sortSelectId, sortFunction) => {
    const sortSelect = document.getElementById(sortSelectId);
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            sortFunction(e.target.value);
        });
    }
};

// Loading States
const showLoading = (element) => {
    if (element) {
        element.innerHTML = `
            <div class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Loading...</p>
            </div>
        `;
    }
};

const hideLoading = (element) => {
    if (element) {
        element.innerHTML = '';
    }
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Add page transition effect
    document.body.classList.add('page-transition');
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
    
    // Load statistics if on homepage
    if (window.location.pathname === '/') {
        loadStatistics();
    }
    
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Export functions for use in other files
window.LibrarySystem = {
    showAlert,
    showModal,
    formatDate,
    formatDateTime,
    apiRequest,
    validateForm,
    createTable,
    setupSearch,
    setupSort,
    showLoading,
    hideLoading
};

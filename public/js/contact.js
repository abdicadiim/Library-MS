// Contact Page JavaScript

// Submit contact form
const submitContactForm = () => {
    const formData = {
        name: document.getElementById('contactName').value.trim(),
        email: document.getElementById('contactEmail').value.trim(),
        subject: document.getElementById('contactSubject').value,
        message: document.getElementById('contactMessage').value.trim()
    };

    const errors = LibrarySystem.validateForm(formData, ['name', 'email', 'subject', 'message']);
    
    if (errors.length > 0) {
        LibrarySystem.showAlert(errors.join('<br>'), 'danger');
        return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
        LibrarySystem.showAlert('Please enter a valid email address', 'danger');
        return;
    }

    // Validate message length
    if (formData.message.length < 10) {
        LibrarySystem.showAlert('Message must be at least 10 characters long', 'danger');
        return;
    }

    // Simulate form submission (in a real application, this would send to a backend)
    LibrarySystem.showAlert('Thank you for your message! We will get back to you within 24 hours.', 'success');
    
    // Reset form
    document.getElementById('contactForm').reset();
    
    // Log the contact form data (in a real application, this would be sent to a server)
    console.log('Contact Form Submission:', formData);
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Add event listener for form submission
    document.getElementById('contactForm').addEventListener('submit', (e) => {
        e.preventDefault();
        submitContactForm();
    });
    
    // Add event listener for Enter key in message textarea
    document.getElementById('contactMessage').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            submitContactForm();
        }
    });
    
    // Add character counter for message
    const messageTextarea = document.getElementById('contactMessage');
    const charCounter = document.createElement('small');
    charCounter.className = 'text-muted';
    charCounter.textContent = '0 characters';
    messageTextarea.parentNode.appendChild(charCounter);
    
    messageTextarea.addEventListener('input', () => {
        const length = messageTextarea.value.length;
        charCounter.textContent = `${length} characters`;
        
        if (length < 10) {
            charCounter.className = 'text-danger';
        } else if (length > 500) {
            charCounter.className = 'text-warning';
        } else {
            charCounter.className = 'text-muted';
        }
    });
});

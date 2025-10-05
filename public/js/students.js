// Students Management JavaScript

let allStudents = [];
let filteredStudents = [];

// Load students from API
const loadStudents = async () => {
    try {
        LibrarySystem.showLoading(document.getElementById('studentsTable'));
        
        const students = await LibrarySystem.apiRequest('/students');
        allStudents = students;
        filteredStudents = [...students];
        
        displayStudents();
    } catch (error) {
        console.error('Error loading students:', error);
        LibrarySystem.showAlert('Failed to load students: ' + error.message, 'danger');
        document.getElementById('studentsTable').innerHTML = '<div class="alert alert-danger">Failed to load students</div>';
    }
};

// Display students in table
const displayStudents = () => {
    const columns = [
        { key: 'id', header: 'ID' },
        { key: 'name', header: 'Name' },
        { key: 'student_id', header: 'Student ID' },
        { key: 'department', header: 'Department' },
        { key: 'contact', header: 'Contact' },
        { 
            key: 'created_at', 
            header: 'Registered Date',
            formatter: (value) => LibrarySystem.formatDate(value)
        }
    ];

    const actions = [
        {
            class: 'primary',
            icon: 'fas fa-edit',
            title: 'Edit Student',
            onClick: 'editStudent'
        },
        {
            class: 'danger',
            icon: 'fas fa-trash',
            title: 'Delete Student',
            onClick: 'deleteStudent'
        }
    ];

    const tableHtml = LibrarySystem.createTable(filteredStudents, columns, actions);
    document.getElementById('studentsTable').innerHTML = tableHtml;
};

// Search students
const searchStudents = (searchTerm) => {
    if (!searchTerm.trim()) {
        filteredStudents = [...allStudents];
    } else {
        filteredStudents = allStudents.filter(student => 
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.department.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    displayStudents();
};

// Sort students
const sortStudents = (sortBy) => {
    if (!sortBy) {
        filteredStudents = [...allStudents];
    } else {
        filteredStudents.sort((a, b) => {
            return a[sortBy].localeCompare(b[sortBy]);
        });
    }
    displayStudents();
};

// Add new student
const addStudent = async () => {
    const formData = {
        name: document.getElementById('studentName').value.trim(),
        student_id: document.getElementById('studentId').value.trim(),
        department: document.getElementById('studentDepartment').value,
        contact: document.getElementById('studentContact').value.trim()
    };

    const errors = LibrarySystem.validateForm(formData, ['name', 'student_id', 'department', 'contact']);
    
    if (errors.length > 0) {
        LibrarySystem.showAlert(errors.join('<br>'), 'danger');
        return;
    }

    // Validate contact number format
    const contactRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (!contactRegex.test(formData.contact)) {
        LibrarySystem.showAlert('Please enter a valid contact number', 'danger');
        return;
    }

    try {
        await LibrarySystem.apiRequest('/students', {
            method: 'POST',
            body: JSON.stringify(formData)
        });

        LibrarySystem.showAlert('Student added successfully!', 'success');
        
        // Close modal and reset form
        const modal = bootstrap.Modal.getInstance(document.getElementById('addStudentModal'));
        modal.hide();
        document.getElementById('addStudentForm').reset();
        
        // Reload students
        loadStudents();
    } catch (error) {
        console.error('Error adding student:', error);
        LibrarySystem.showAlert('Failed to add student: ' + error.message, 'danger');
    }
};

// Edit student
const editStudent = async (button) => {
    const studentId = button.getAttribute('data-id');
    const student = allStudents.find(s => s.id == studentId);
    
    if (!student) {
        LibrarySystem.showAlert('Student not found', 'danger');
        return;
    }

    // Populate edit form
    document.getElementById('editStudentId').value = student.id;
    document.getElementById('editStudentName').value = student.name;
    document.getElementById('editStudentIdField').value = student.student_id;
    document.getElementById('editStudentDepartment').value = student.department;
    document.getElementById('editStudentContact').value = student.contact;

    // Show edit modal
    const modal = new bootstrap.Modal(document.getElementById('editStudentModal'));
    modal.show();
};

// Update student
const updateStudent = async () => {
    const studentId = document.getElementById('editStudentId').value;
    const formData = {
        name: document.getElementById('editStudentName').value.trim(),
        student_id: document.getElementById('editStudentIdField').value.trim(),
        department: document.getElementById('editStudentDepartment').value,
        contact: document.getElementById('editStudentContact').value.trim()
    };

    const errors = LibrarySystem.validateForm(formData, ['name', 'student_id', 'department', 'contact']);
    
    if (errors.length > 0) {
        LibrarySystem.showAlert(errors.join('<br>'), 'danger');
        return;
    }

    // Validate contact number format
    const contactRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (!contactRegex.test(formData.contact)) {
        LibrarySystem.showAlert('Please enter a valid contact number', 'danger');
        return;
    }

    try {
        await LibrarySystem.apiRequest(`/students/${studentId}`, {
            method: 'PUT',
            body: JSON.stringify(formData)
        });

        LibrarySystem.showAlert('Student updated successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('editStudentModal'));
        modal.hide();
        
        // Reload students
        loadStudents();
    } catch (error) {
        console.error('Error updating student:', error);
        LibrarySystem.showAlert('Failed to update student: ' + error.message, 'danger');
    }
};

// Delete student
const deleteStudent = (button) => {
    const studentId = button.getAttribute('data-id');
    const student = allStudents.find(s => s.id == studentId);
    
    if (!student) {
        LibrarySystem.showAlert('Student not found', 'danger');
        return;
    }

    LibrarySystem.showModal(
        'Delete Student',
        `Are you sure you want to delete student "<strong>${student.name}</strong>" (${student.student_id})?<br><br>This action cannot be undone and will also delete all associated book issues.`,
        async () => {
            try {
                await LibrarySystem.apiRequest(`/students/${studentId}`, {
                    method: 'DELETE'
                });

                LibrarySystem.showAlert('Student deleted successfully!', 'success');
                loadStudents();
            } catch (error) {
                console.error('Error deleting student:', error);
                LibrarySystem.showAlert('Failed to delete student: ' + error.message, 'danger');
            }
        }
    );
};

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Load students on page load
    loadStudents();
    
    // Setup search
    LibrarySystem.setupSearch('searchStudents', searchStudents);
    
    // Setup sort
    LibrarySystem.setupSort('sortStudents', sortStudents);
    
    // Reset form when modal is closed
    document.getElementById('addStudentModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('addStudentForm').reset();
    });
    
    document.getElementById('editStudentModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('editStudentForm').reset();
    });
});

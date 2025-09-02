/**
 * UI utility functions
 */

/**
 * Toggle sidebar collapse state
 */
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    
    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('expanded');
}

/**
 * Set the current page title
 * @param {string} title - Title to set
 */
function setPageTitle(title) {
    document.getElementById('currentPageTitle').textContent = title;
}

/**
 * Show a view by ID
 * @param {string} viewId - ID of the view to show
 */
function showView(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Show the requested view
    const view = document.getElementById(`${viewId}-view`);
    if (view) {
        view.classList.add('active');
    }
    
    // Update active state in sidebar
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-view') === viewId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

/**
 * Reset form validation
 * @param {HTMLElement} form - Form element
 */
function resetFormValidation(form) {
    form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
    });
}

/**
 * Validate a form
 * @param {HTMLElement} form - Form element
 * @returns {boolean} Whether the form is valid
 */
function validateForm(form) {
    let isValid = true;
    
    // Title validation
    const titleInput = form.querySelector('#postTitle, #editPostTitle, #announcementTitle, #eventTitle');
    if (titleInput && !titleInput.value.trim()) {
        titleInput.classList.add('is-invalid');
        isValid = false;
    } else if (titleInput) {
        titleInput.classList.remove('is-invalid');
    }
    
    // Category validation
    const categoryInput = form.querySelector('#postCategory, #editPostCategory, #announcementCategory, #eventCategory');
    if (categoryInput && !categoryInput.value) {
        categoryInput.classList.add('is-invalid');
        isValid = false;
    } else if (categoryInput) {
        categoryInput.classList.remove('is-invalid');
    }
    
    // Content validation
    const contentInput = form.querySelector('#postContent, #editPostContent, #announcementContent');
    if (contentInput && !contentInput.value.trim()) {
        contentInput.classList.add('is-invalid');
        isValid = false;
    } else if (contentInput) {
        contentInput.classList.remove('is-invalid');
    }
    
    // Date validation for events
    const startDateInput = form.querySelector('#eventStartDate');
    const endDateInput = form.querySelector('#eventEndDate');
    if (startDateInput && endDateInput) {
        if (!startDateInput.value || !endDateInput.value) {
            if (!startDateInput.value) startDateInput.classList.add('is-invalid');
            if (!endDateInput.value) endDateInput.classList.add('is-invalid');
            isValid = false;
        } else {
            startDateInput.classList.remove('is-invalid');
            endDateInput.classList.remove('is-invalid');
        }
    }
    
    // Location validation for events
    const locationInput = form.querySelector('#eventLocation');
    if (locationInput && !locationInput.value.trim()) {
        locationInput.classList.add('is-invalid');
        isValid = false;
    } else if (locationInput) {
        locationInput.classList.remove('is-invalid');
    }
    
    return isValid;
}

/**
 * Apply role-based access control to UI elements
 * @param {string} role - User role
 */
function applyRoleBasedAccess(role) {
    const adminElements = document.querySelectorAll('.admin-only');
    const contributorElements = document.querySelectorAll('.contributor-only');
    
    if (role === 'viewer') {
        // Hide admin and contributor elements
        adminElements.forEach(el => el.style.display = 'none');
        contributorElements.forEach(el => el.style.display = 'none');
    } else if (role === 'contributor') {
        // Hide admin elements
        adminElements.forEach(el => el.style.display = 'none');
    }
    // Admin sees everything
}
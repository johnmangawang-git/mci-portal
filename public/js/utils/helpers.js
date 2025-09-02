/**
 * Helper functions for the application
 */

/**
 * Get initials from a full name
 * @param {string} name - Full name
 * @returns {string} Initials
 */
function getInitials(name) {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}

/**
 * Format a date to a human-readable string
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
    if (!date) return '';
    
    const now = new Date();
    const targetDate = new Date(date);
    const diffTime = Math.abs(now - targetDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
    } else {
        return targetDate.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: now.getFullYear() !== targetDate.getFullYear() ? 'numeric' : undefined
        });
    }
}

/**
 * Format a timestamp to time string (e.g., "9:15 AM")
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted time string
 */
function formatTime(date) {
    if (!date) return '';
    return new Date(date).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit'
    });
}

/**
 * Generate a random ID
 * @returns {string} Random ID
 */
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

/**
 * Deep clone an object
 * @param {Object} obj - Object to clone
 * @returns {Object} Cloned object
 */
function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Show a success toast notification
 * @param {string} message - Message to display
 */
function showSuccessToast(message) {
    const toastEl = document.getElementById('successToast');
    const toastMessageEl = document.getElementById('successToastMessage');
    
    toastMessageEl.textContent = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

/**
 * Show an error toast notification
 * @param {string} message - Message to display
 */
function showErrorToast(message) {
    const toastEl = document.getElementById('errorToast');
    const toastMessageEl = document.getElementById('errorToastMessage');
    
    toastMessageEl.textContent = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}
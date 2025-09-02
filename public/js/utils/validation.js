/**
 * Validation utility functions
 */

/**
 * Validate an email address
 * @param {string} email - Email to validate
 * @returns {boolean} Whether the email is valid
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate a password
 * @param {string} password - Password to validate
 * @param {Object} [options] - Validation options
 * @param {number} [options.minLength=8] - Minimum length
 * @param {boolean} [options.requireUppercase=true] - Require uppercase letter
 * @param {boolean} [options.requireLowercase=true] - Require lowercase letter
 * @param {boolean} [options.requireNumber=true] - Require number
 * @param {boolean} [options.requireSpecialChar=true] - Require special character
 * @returns {Object} Validation result with isValid and errors
 */
function validatePassword(password, options = {}) {
    const defaults = {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumber: true,
        requireSpecialChar: true
    };
    
    const settings = { ...defaults, ...options };
    const errors = [];
    
    if (password.length < settings.minLength) {
        errors.push(`Password must be at least ${settings.minLength} characters long`);
    }
    
    if (settings.requireUppercase && !/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    
    if (settings.requireLowercase && !/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    
    if (settings.requireNumber && !/[0-9]/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    
    if (settings.requireSpecialChar && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.push('Password must contain at least one special character');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate a required field
 * @param {string} value - Value to validate
 * @returns {boolean} Whether the field has a value
 */
function validateRequired(value) {
    return value && value.trim() !== '';
}

/**
 * Validate a minimum length
 * @param {string} value - Value to validate
 * @param {number} minLength - Minimum length
 * @returns {boolean} Whether the value meets the minimum length
 */
function validateMinLength(value, minLength) {
    return value && value.length >= minLength;
}

/**
 * Validate a maximum length
 * @param {string} value - Value to validate
 * @param {number} maxLength - Maximum length
 * @returns {boolean} Whether the value meets the maximum length
 */
function validateMaxLength(value, maxLength) {
    return !value || value.length <= maxLength;
}

/**
 * Validate a date is in the future
 * @param {Date|string} date - Date to validate
 * @returns {boolean} Whether the date is in the future
 */
function validateFutureDate(date) {
    const targetDate = new Date(date);
    const now = new Date();
    return targetDate > now;
}

/**
 * Validate a date range
 * @param {Date|string} startDate - Start date
 * @param {Date|string} endDate - End date
 * @returns {boolean} Whether the date range is valid
 */
function validateDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return start <= end;
}

/**
 * Validate a form field
 * @param {HTMLElement} input - Input element
 * @param {Object} rules - Validation rules
 * @returns {Object} Validation result with isValid and error message
 */
function validateField(input, rules) {
    const value = input.value;
    let isValid = true;
    let errorMessage = '';
    
    // Required validation
    if (rules.required && !validateRequired(value)) {
        isValid = false;
        errorMessage = rules.requiredMessage || 'This field is required';
        return { isValid, errorMessage };
    }
    
    // Email validation
    if (rules.email && value && !validateEmail(value)) {
        isValid = false;
        errorMessage = rules.emailMessage || 'Please enter a valid email address';
        return { isValid, errorMessage };
    }
    
    // Min length validation
    if (rules.minLength && !validateMinLength(value, rules.minLength)) {
        isValid = false;
        errorMessage = rules.minLengthMessage || 
            `This field must be at least ${rules.minLength} characters`;
        return { isValid, errorMessage };
    }
    
    // Max length validation
    if (rules.maxLength && !validateMaxLength(value, rules.maxLength)) {
        isValid = false;
        errorMessage = rules.maxLengthMessage || 
            `This field must be no more than ${rules.maxLength} characters`;
        return { isValid, errorMessage };
    }
    
    // Custom validation function
    if (rules.validate && !rules.validate(value)) {
        isValid = false;
        errorMessage = rules.errorMessage || 'Invalid value';
        return { isValid, errorMessage };
    }
    
    return { isValid, errorMessage };
}

/**
 * Validate an entire form
 * @param {HTMLElement} form - Form element
 * @param {Object} rules - Validation rules for each field
 * @returns {boolean} Whether the form is valid
 */
function validateForm(form, rules) {
    let isValid = true;
    
    // Clear previous errors
    const errorElements = form.querySelectorAll('.invalid-feedback');
    errorElements.forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
    
    const inputElements = form.querySelectorAll('input, textarea, select');
    inputElements.forEach(input => {
        const fieldName = input.name || input.id;
        const fieldRules = rules[fieldName];
        
        if (fieldRules) {
            const { isValid: fieldIsValid, errorMessage } = validateField(input, fieldRules);
            
            if (!fieldIsValid) {
                isValid = false;
                
                // Show error message
                let errorElement = input.nextElementSibling;
                if (!errorElement || !errorElement.classList.contains('invalid-feedback')) {
                    errorElement = document.createElement('div');
                    errorElement.classList.add('invalid-feedback');
                    input.parentNode.appendChild(errorElement);
                }
                
                errorElement.textContent = errorMessage;
                errorElement.style.display = 'block';
                
                // Add invalid class
                input.classList.add('is-invalid');
            } else {
                // Remove invalid class
                input.classList.remove('is-invalid');
            }
        }
    });
    
    return isValid;
}

/**
 * Set up real-time validation for a field
 * @param {HTMLElement} input - Input element
 * @param {Object} rules - Validation rules
 */
function setupRealTimeValidation(input, rules) {
    input.addEventListener('blur', () => {
        const { isValid, errorMessage } = validateField(input, rules);
        
        // Remove existing error
        let errorElement = input.nextElementSibling;
        if (errorElement && errorElement.classList.contains('invalid-feedback')) {
            errorElement.remove();
        }
        
        if (!isValid) {
            // Show error message
            errorElement = document.createElement('div');
            errorElement.classList.add('invalid-feedback');
            errorElement.textContent = errorMessage;
            input.parentNode.appendChild(errorElement);
            
            // Add invalid class
            input.classList.add('is-invalid');
        } else {
            // Remove invalid class
            input.classList.remove('is-invalid');
        }
    });
    
    // Clear validation on input
    input.addEventListener('input', () => {
        // Remove error message
        let errorElement = input.nextElementSibling;
        if (errorElement && errorElement.classList.contains('invalid-feedback')) {
            errorElement.remove();
        }
        
        // Remove invalid class
        input.classList.remove('is-invalid');
    });
}

/**
 * Set up real-time validation for an entire form
 * @param {HTMLElement} form - Form element
 * @param {Object} rules - Validation rules for each field
 */
function setupFormValidation(form, rules) {
    Object.keys(rules).forEach(fieldName => {
        const input = form.querySelector(`[name="${fieldName}"], [id="${fieldName}"]`);
        if (input) {
            setupRealTimeValidation(input, rules[fieldName]);
        }
    });
}

/**
 * Get validation rules for a bulletin post form
 * @returns {Object} Validation rules
 */
function getPostValidationRules() {
    return {
        postTitle: {
            required: true,
            minLength: 5,
            maxLength: 100,
            requiredMessage: 'Please enter a title for your post',
            minLengthMessage: 'Title must be at least 5 characters',
            maxLengthMessage: 'Title must be no more than 100 characters'
        },
        postCategory: {
            required: true,
            requiredMessage: 'Please select a category'
        },
        postContent: {
            required: true,
            minLength: 10,
            requiredMessage: 'Please enter content for your post',
            minLengthMessage: 'Content must be at least 10 characters'
        }
    };
}

/**
 * Get validation rules for an announcement form
 * @returns {Object} Validation rules
 */
function getAnnouncementValidationRules() {
    return {
        announcementTitle: {
            required: true,
            minLength: 5,
            maxLength: 100,
            requiredMessage: 'Please enter a title for your announcement',
            minLengthMessage: 'Title must be at least 5 characters',
            maxLengthMessage: 'Title must be no more than 100 characters'
        },
        announcementCategory: {
            required: true,
            requiredMessage: 'Please select a category'
        },
        announcementContent: {
            required: true,
            minLength: 10,
            requiredMessage: 'Please enter content for your announcement',
            minLengthMessage: 'Content must be at least 10 characters'
        }
    };
}

/**
 * Get validation rules for an event form
 * @returns {Object} Validation rules
 */
function getEventValidationRules() {
    return {
        eventTitle: {
            required: true,
            minLength: 5,
            maxLength: 100,
            requiredMessage: 'Please enter an event title',
            minLengthMessage: 'Title must be at least 5 characters',
            maxLengthMessage: 'Title must be no more than 100 characters'
        },
        eventStartDate: {
            required: true,
            requiredMessage: 'Please select a start date'
        },
        eventStartTime: {
            required: true,
            requiredMessage: 'Please select a start time'
        },
        eventEndDate: {
            required: true,
            requiredMessage: 'Please select an end date'
        },
        eventEndTime: {
            required: true,
            requiredMessage: 'Please select an end time'
        },
        eventLocation: {
            required: true,
            requiredMessage: 'Please enter a location'
        }
    };
}

/**
 * Reset form validation
 * @param {HTMLElement} form - Form element
 */
function resetFormValidation(form) {
    form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
    });
    
    form.querySelectorAll('.invalid-feedback').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
}

export {
    validateEmail,
    validatePassword,
    validateRequired,
    validateMinLength,
    validateMaxLength,
    validateFutureDate,
    validateDateRange,
    validateField,
    validateForm,
    setupRealTimeValidation,
    setupFormValidation,
    getPostValidationRules,
    getAnnouncementValidationRules,
    getEventValidationRules,
    resetFormValidation
};
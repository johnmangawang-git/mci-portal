/**
 * Announcements view
 */

import * as api from '../services/api.js';
import { showView, setPageTitle } from '../utils/ui.js';

let announcements = [];

/**
 * Initialize the announcements view
 */
async function init() {
    setPageTitle('Announcements');
    
    // Load data
    await loadAnnouncements();
    
    // Set up event listeners
    setupEventListeners();
}

/**
 * Load announcements
 */
async function loadAnnouncements() {
    announcements = await api.getAnnouncements();
    renderAnnouncementsList();
}

/**
 * Render announcements list
 */
function renderAnnouncementsList() {
    const announcementsList = document.getElementById('announcementsList');
    announcementsList.innerHTML = '';
    
    announcements.forEach(announcement => {
        const announcementItem = document.createElement('div');
        announcementItem.className = 'announcement-item p-3';
        
        let priorityBadge = '';
        if (announcement.priority === 'urgent') {
            priorityBadge = '<span class="badge bg-danger ms-2">Urgent</span>';
        } else if (announcement.priority === 'high') {
            priorityBadge = '<span class="badge bg-warning text-dark ms-2">High</span>';
        }
        
        announcementItem.innerHTML = `
            <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                    <h5 class="mb-1">${announcement.title}</h5>
                    <div class="d-flex align-items-center">
                        <span class="badge bg-${announcement.category} me-2">${announcement.categoryLabel}</span>
                        ${priorityBadge}
                        <span class="text-muted ms-2">${announcement.date}</span>
                    </div>
                </div>
                <div class="dropdown">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        Actions
                    </button>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#"><i class="bi bi-pencil me-2"></i>Edit</a></li>
                        <li><a class="dropdown-item" href="#"><i class="bi bi-trash me-2"></i>Delete</a></li>
                        <li><a class="dropdown-item" href="#"><i class="bi bi-share me-2"></i>Share</a></li>
                    </ul>
                </div>
            </div>
            <p class="mb-2">${announcement.content}</p>
            <div>
                ${announcement.tags.map(tag => `<span class="badge bg-info me-1">${tag}</span>`).join('')}
            </div>
        `;
        
        announcementsList.appendChild(announcementItem);
    });
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // New announcement button
    const newAnnouncementBtn = document.getElementById('newAnnouncementBtn');
    if (newAnnouncementBtn) {
        newAnnouncementBtn.addEventListener('click', function() {
            // Reset form
            document.getElementById('announcementTitle').value = '';
            document.getElementById('announcementCategory').value = '';
            document.getElementById('announcementContent').value = '';
            document.getElementById('announcementPriority').value = 'normal';
            document.getElementById('announcementSendEmail').checked = false;
            
            // Clear validation
            resetFormValidation(announcementForm);
            
            newAnnouncementModal.show();
        });
    }
    
    // Announcement form submission
    announcementForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!validateForm(announcementForm)) {
            return;
        }
        
        const title = document.getElementById('announcementTitle').value;
        const category = document.getElementById('announcementCategory').value;
        const content = document.getElementById('announcementContent').value;
        const priority = document.getElementById('announcementPriority').value;
        const sendEmail = document.getElementById('announcementSendEmail').checked;
        
        try {
            await api.createAnnouncement({
                title,
                content,
                category,
                priority,
                sendEmail
            });
            
            // Refresh announcements
            await loadAnnouncements();
            
            // Hide modal
            newAnnouncementModal.hide();
        } catch (error) {
            console.error('Error creating announcement:', error);
        }
    });
}

// Export initialization function
export default init;
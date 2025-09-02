/**
 * Dashboard view
 */

import * as api from '../services/api.js';
import { showView, setPageTitle, applyRoleBasedAccess } from '../utils/ui.js';
import { formatDate, formatTime } from '../utils/helpers.js';

let bulletinPosts = [];
let announcements = [];

/**
 * Initialize the dashboard view
 */
async function init() {
    setPageTitle('Community Dashboard');
    
    // Load data
    await loadBulletinPosts();
    await loadAnnouncements();
    renderUserActivity();
    
    // Set up event listeners
    setupEventListeners();
}

/**
 * Load bulletin posts
 */
async function loadBulletinPosts() {
    bulletinPosts = await api.getBulletinPosts();
    renderBulletinPosts();
}

/**
 * Load announcements
 */
async function loadAnnouncements() {
    announcements = await api.getAnnouncements();
    renderAnnouncements();
}

/**
 * Render bulletin posts
 */
function renderBulletinPosts() {
    const bulletinGrid = document.getElementById('bulletinGrid');
    bulletinGrid.innerHTML = '';
    
    // Sort by pinned status and date
    const sortedPosts = [...bulletinPosts].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.date) - new Date(a.date);
    });
    
    sortedPosts.slice(0, 4).forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'col-md-6 mb-3';
        postElement.innerHTML = `
            <div class="card bulletin-card" data-id="${post.id}" draggable="true">
                <div class="card-body">
                    <div class="bulletin-header">
                        <span class="bulletin-category">${post.categoryLabel}</span>
                        <span class="bulletin-date">${post.date}</span>
                    </div>
                    ${post.pinned ? '<span class="badge bg-warning text-dark me-2">Pinned</span>' : ''}
                    <h5 class="bulletin-title">${post.title}</h5>
                    <p class="bulletin-excerpt">${post.content}</p>
                    <div class="bulletin-footer">
                        <div class="d-flex align-items-center">
                            <div class="user-avatar me-2">${post.authorInitials}</div>
                            <span>${post.author}</span>
                        </div>
                        <div>
                            <i class="bi bi-chat-left-text me-1"></i> ${post.comments}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        bulletinGrid.appendChild(postElement);
    });
    
    // Update stats
    document.getElementById('activeBoards').textContent = bulletinPosts.length;
    
    // Set up post events
    setupBulletinPostEvents();
}

/**
 * Render announcements
 */
function renderAnnouncements() {
    const announcementsContainer = document.getElementById('announcementsContainer');
    announcementsContainer.innerHTML = '';
    
    // Create announcement items
    announcements.slice(0, 4).forEach(announcement => {
        const announcementItem = document.createElement('div');
        announcementItem.className = 'announcement-item';
        announcementItem.innerHTML = `
            <div class="announcement-header">
                <h6 class="announcement-title">${announcement.title}</h6>
                <span class="text-muted small">${announcement.date}</span>
            </div>
            <p class="announcement-content">${announcement.content}</p>
            <div class="d-flex">
                <span class="badge bg-${announcement.category} me-2">${announcement.categoryLabel}</span>
                ${announcement.tags.map(tag => `<span class="badge bg-info">${tag}</span>`).join('')}
            </div>
        `;
        
        announcementsContainer.appendChild(announcementItem);
    });
    
    // Add "View All" link
    const viewAllLink = document.createElement('div');
    viewAllLink.className = 'px-3 py-2 text-center border-top';
    viewAllLink.innerHTML = `<a href="#" class="text-decoration-none" data-view="announcements">View All Announcements</a>`;
    announcementsContainer.appendChild(viewAllLink);
    
    // Update new announcements count
    document.getElementById('newAnnouncements').textContent = `${announcements.length} New`;
    
    // Add event listener to View All link
    viewAllLink.querySelector('a').addEventListener('click', function(e) {
        e.preventDefault();
        showView('announcements');
    });
}

/**
 * Render user activity
 */
function renderUserActivity() {
    const userActivity = [
        {
            id: 1,
            action: "Posted in Engineering",
            time: "2 hours ago",
            type: "new",
            typeLabel: "New"
        },
        {
            id: 2,
            action: "Commented on Q3 Results",
            time: "Yesterday",
            type: "update",
            typeLabel: "Update"
        },
        {
            id: 3,
            action: "Signed up for Service Day",
            time: "2 days ago",
            type: "success",
            typeLabel: "Confirmed"
        },
        {
            id: 4,
            action: "Viewed New Policy Document",
            time: "3 days ago",
            type: "info",
            typeLabel: "HR"
        }
    ];
    
    const userActivityContainer = document.getElementById('userActivity');
    userActivityContainer.innerHTML = '';
    
    userActivity.forEach(activity => {
        const activityItem = document.createElement('li');
        activityItem.className = 'list-group-item d-flex justify-content-between align-items-center px-0';
        activityItem.innerHTML = `
            <div>
                <div class="fw-medium">${activity.action}</div>
                <small class="text-muted">${activity.time}</small>
            </div>
            <span class="badge bg-${activity.type}">${activity.typeLabel}</span>
        `;
        userActivityContainer.appendChild(activityItem);
    });
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // New post button
    const newPostBtn = document.getElementById('newPostBtn');
    if (newPostBtn) {
        newPostBtn.addEventListener('click', function() {
            // Reset form
            document.getElementById('postTitle').value = '';
            document.getElementById('postCategory').value = '';
            document.getElementById('postContent').value = '';
            document.getElementById('postPinned').checked = false;
            
            // Clear validation
            resetFormValidation(postForm);
            
            newPostModal.show();
        });
    }
    
    // Post form submission
    postForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!validateForm(postForm)) {
            return;
        }
        
        const title = document.getElementById('postTitle').value;
        const category = document.getElementById('postCategory').value;
        const content = document.getElementById('postContent').value;
        const pinned = document.getElementById('postPinned').checked;
        
        try {
            await api.createBulletinPost({
                title,
                content,
                category,
                pinned
            });
            
            // Refresh posts
            await loadBulletinPosts();
            
            // Hide modal
            newPostModal.hide();
        } catch (error) {
            console.error('Error creating post:', error);
        }
    });
    
    // Category filter
    document.querySelectorAll('.category-filter').forEach(filter => {
        filter.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            
            // Update active state
            document.querySelectorAll('.category-filter').forEach(f => f.classList.remove('active'));
            this.classList.add('active');
            
            // Update dropdown text
            const categoryDropdown = document.getElementById('categoryDropdown');
            if (window.innerWidth > 992 && !sidebar.classList.contains('collapsed')) {
                categoryDropdown.textContent = this.textContent;
            } else {
                categoryDropdown.textContent = category === 'all' ? 'All' : this.textContent.substring(0, 3);
            }
            
            // Render filtered posts
            renderBulletinPosts(category);
        });
    });
    
    // View all bulletins button
    const viewAllBulletins = document.getElementById('viewAllBulletins');
    if (viewAllBulletins) {
        viewAllBulletins.addEventListener('click', function() {
            showView('bulletin-boards');
        });
    }
}

/**
 * Set up bulletin post events
 */
function setupBulletinPostEvents() {
    const bulletinCards = document.querySelectorAll('.bulletin-card');
    
    bulletinCards.forEach(card => {
        // Click to view details
        card.addEventListener('click', function() {
            const postId = parseInt(this.getAttribute('data-id'));
            const post = bulletinPosts.find(p => p.id === postId);
            
            if (post) {
                showSuccessToast(`Viewing: ${post.title}`);
            }
        });
        
        // Double click to edit
        card.addEventListener('dblclick', function() {
            const postId = parseInt(this.getAttribute('data-id'));
            editBulletinPost(postId);
        });
        
        // Drag and drop functionality
        card.addEventListener('dragstart', function() {
            this.classList.add('dragging');
            this.setAttribute('aria-grabbed', 'true');
        });
        
        card.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            this.setAttribute('aria-grabbed', 'false');
        });
        
        card.addEventListener('dragover', function(e) {
            e.preventDefault();
            if (!this.classList.contains('dragging')) {
                this.classList.add('drag-over');
            }
        });
        
        card.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        card.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            const draggingCard = document.querySelector('.dragging');
            if (draggingCard && draggingCard !== this) {
                const container = this.closest('.row');
                const cards = Array.from(container.querySelectorAll('.col-md-6'));
                const draggingIndex = cards.indexOf(draggingCard.parentElement);
                const targetIndex = cards.indexOf(this.parentElement);
                
                // Reorder the bulletinPosts array
                const draggedPost = bulletinPosts[draggingIndex];
                bulletinPosts.splice(draggingIndex, 1);
                bulletinPosts.splice(targetIndex, 0, draggedPost);
                
                // Re-render the grid
                const categoryFilter = document.querySelector('.category-filter.active');
                const category = categoryFilter ? categoryFilter.getAttribute('data-category') : 'all';
                renderBulletinPosts(category);
                
                // Show success toast
                showSuccessToast('Post order updated!');
            }
        });
    });
}

/**
 * Edit bulletin post
 * @param {string} postId - Post ID
 */
function editBulletinPost(postId) {
    const post = bulletinPosts.find(p => p.id === postId);
    if (!post) return;
    
    // Populate form
    document.getElementById('editPostId').value = post.id;
    document.getElementById('editPostTitle').value = post.title;
    document.getElementById('editPostCategory').value = post.category;
    document.getElementById('editPostContent').value = post.content;
    document.getElementById('editPostPinned').checked = post.pinned;
    
    // Clear validation
    resetFormValidation(editPostForm);
    
    // Show modal
    editPostModal.show();
}

// Export initialization function
export default init;
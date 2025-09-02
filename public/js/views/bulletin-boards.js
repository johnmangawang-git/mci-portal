/**
 * Bulletin Boards view
 */

import * as api from '../services/api.js';
import { showView, setPageTitle } from '../utils/ui.js';

let bulletinPosts = [];

/**
 * Initialize the bulletin boards view
 */
async function init() {
    setPageTitle('Bulletin Boards');
    
    // Load data
    await loadBulletinPosts();
    
    // Set up event listeners
    setupEventListeners();
}

/**
 * Load bulletin posts
 */
async function loadBulletinPosts() {
    bulletinPosts = await api.getBulletinPosts();
    renderBulletinList();
}

/**
 * Render bulletin list
 */
function renderBulletinList() {
    const bulletinList = document.getElementById('bulletinList');
    bulletinList.innerHTML = '';
    
    bulletinPosts.forEach(post => {
        const postItem = document.createElement('div');
        postItem.className = 'announcement-item p-3';
        
        let pinnedBadge = '';
        if (post.pinned) {
            pinnedBadge = '<span class="badge bg-warning text-dark ms-2">Pinned</span>';
        }
        
        postItem.innerHTML = `
            <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                    <h5 class="mb-1">${post.title}</h5>
                    <div class="d-flex align-items-center">
                        <span class="badge bg-${post.category} me-2">${post.categoryLabel}</span>
                        ${pinnedBadge}
                        <span class="text-muted ms-2">${post.date}</span>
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
                        <li><a class="dropdown-item" href="#"><i class="bi bi-pin me-2"></i>${post.pinned ? 'Unpin' : 'Pin'}</a></li>
                    </ul>
                </div>
            </div>
            <p class="mb-2">${post.content}</p>
            <div class="d-flex justify-content-between align-items-center">
                <div class="d-flex align-items-center">
                    <div class="user-avatar me-2">${post.authorInitials}</div>
                    <span>${post.author}</span>
                </div>
                <div>
                    <i class="bi bi-chat-left-text me-1"></i> ${post.comments}
                </div>
            </div>
        `;
        
        bulletinList.appendChild(postItem);
    });
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // New bulletin post button
    const newBulletinPostBtn = document.getElementById('newBulletinPostBtn');
    if (newBulletinPostBtn) {
        newBulletinPostBtn.addEventListener('click', function() {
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
}

// Export initialization function
export default init;
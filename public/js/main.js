/**
 * Main application entry point
 */

import * as api from './services/api.js';
import { toggleSidebar, showView, setPageTitle, applyRoleBasedAccess } from './utils/ui.js';
import dashboardView from './views/dashboard.js';
import announcementsView from './views/announcements.js';
import bulletinBoardsView from './views/bulletin-boards.js';
import calendarView from './views/calendar.js';
import chatView from './views/chat.js';
import directoryView from './views/directory.js';

// DOM Elements
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('main-content');
const sidebarToggle = document.getElementById('sidebarToggle');
const backdrop = document.getElementById('backdrop');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const signOutBtn = document.getElementById('signOut');

// View elements
const views = {
    dashboard: document.getElementById('dashboard-view'),
    announcements: document.getElementById('announcements-view'),
    'bulletin-boards': document.getElementById('bulletin-boards-view'),
    calendar: document.getElementById('calendar-view'),
    chat: document.getElementById('chat-view'),
    directory: document.getElementById('directory-view')
};

// Initialize the application
async function init() {
    // Initialize API service
    await api.init();
    
    // Set up theme
    setupTheme();
    
    // Set up navigation
    setupNavigation();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize views
    await dashboardView();
    await announcementsView();
    await bulletinBoardsView();
    await calendarView();
    await chatView();
    await directoryView();
    
    // Show dashboard by default
    showView('dashboard');
}

/**
 * Set up theme functionality
 */
function setupTheme() {
    const savedTheme = localStorage.getItem('theme');
    const osPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && osPrefersDark)) {
        document.documentElement.setAttribute('data-bs-theme', 'dark');
        themeIcon.classList.remove('bi-moon-stars');
        themeIcon.classList.add('bi-brightness-high');
    } else {
        document.documentElement.setAttribute('data-bs-theme', 'light');
        themeIcon.classList.remove('bi-brightness-high');
        themeIcon.classList.add('bi-moon-stars');
    }
    
    // Theme toggle
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-bs-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-bs-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update icon
        if (newTheme === 'dark') {
            themeIcon.classList.remove('bi-moon-stars');
            themeIcon.classList.add('bi-brightness-high');
        } else {
            themeIcon.classList.remove('bi-brightness-high');
            themeIcon.classList.add('bi-moon-stars');
        }
    });
}

/**
 * Set up navigation
 */
function setupNavigation() {
    // Set up sidebar navigation
    document.querySelectorAll('.nav-link[data-view]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            showView(view);
        });
    });
    
    // Set up breadcrumb navigation
    document.querySelectorAll('.breadcrumb-item a[data-view]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            showView(view);
        });
    });
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Sidebar toggle
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('show');
        backdrop.style.display = sidebar.classList.contains('show') ? 'block' : 'none';
        
        if (window.innerWidth > 992) {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
        }
    });
    
    // Backdrop click to close sidebar on mobile
    backdrop.addEventListener('click', function() {
        sidebar.classList.remove('show');
        this.style.display = 'none';
    });
    
    // Sign out
    signOutBtn.addEventListener('click', async function(e) {
        e.preventDefault();
        try {
            await api.signOut();
            showSuccessToast('Signed out successfully');
        } catch (error) {
            console.error('Error signing out:', error);
            showErrorToast('Failed to sign out');
        }
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
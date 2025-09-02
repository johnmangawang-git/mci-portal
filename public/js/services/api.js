/**
 * API service - combines all data services
 */

import * as auth from './auth.js';
import * as db from './database.js';
import * as realtime from './realtime.js';
import { showSuccessToast, showErrorToast } from '../utils/helpers.js';

/**
 * Initialize the API service
 */
async function init() {
    // Set up auth state change listener
    auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
            const user = await db.getCurrentUserProfile();
            if (user) {
                // Update UI with user info
                document.getElementById('userName').textContent = user.full_name;
                document.getElementById('userRole').textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
                document.querySelector('.user-avatar').textContent = user.initials;
                
                // Apply role-based access
                applyRoleBasedAccess(user.role);
                
                // Show success toast
                showSuccessToast(`Welcome back, ${user.full_name}!`);
            }
        } else if (event === 'SIGNED_OUT') {
            // Redirect to login page
            window.location.href = 'login.html';
        }
    });
    
    // Check if user is already authenticated
    const isAuthenticated = await auth.isAuthenticated();
    if (isAuthenticated) {
        const user = await db.getCurrentUserProfile();
        if (user) {
            // Update UI with user info
            document.getElementById('userName').textContent = user.full_name;
            document.getElementById('userRole').textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
            document.querySelector('.user-avatar').textContent = user.initials;
            
            // Apply role-based access
            applyRoleBasedAccess(user.role);
        }
    } else {
        // Redirect to login page
        window.location.href = 'login.html';
    }
}

/**
 * Get current user profile
 * @returns {Promise<Object|null>} User profile or null
 */
async function getCurrentUserProfile() {
    try {
        return await db.getCurrentUserProfile();
    } catch (error) {
        console.error('Error getting user profile:', error);
        showErrorToast('Failed to load user profile');
        return null;
    }
}

/**
 * Get bulletin posts
 * @param {Object} [options] - Query options
 * @returns {Promise<Array>} Posts
 */
async function getBulletinPosts(options = {}) {
    try {
        return await db.getBulletinPosts(options);
    } catch (error) {
        console.error('Error getting bulletin posts:', error);
        showErrorToast('Failed to load bulletin posts');
        return [];
    }
}

/**
 * Create a new bulletin post
 * @param {Object} post - Post data
 * @returns {Promise<Object>} Created post
 */
async function createBulletinPost(post) {
    try {
        const newPost = await db.createBulletinPost(post);
        showSuccessToast('Bulletin post created successfully!');
        return newPost;
    } catch (error) {
        console.error('Error creating bulletin post:', error);
        showErrorToast('Failed to create bulletin post');
        throw error;
    }
}

/**
 * Update a bulletin post
 * @param {string} postId - Post ID
 * @param {Object} updates - Post updates
 * @returns {Promise<Object>} Updated post
 */
async function updateBulletinPost(postId, updates) {
    try {
        const updatedPost = await db.updateBulletinPost(postId, updates);
        showSuccessToast('Bulletin post updated successfully!');
        return updatedPost;
    } catch (error) {
        console.error('Error updating bulletin post:', error);
        showErrorToast('Failed to update bulletin post');
        throw error;
    }
}

/**
 * Get announcements
 * @param {Object} [options] - Query options
 * @returns {Promise<Array>} Announcements
 */
async function getAnnouncements(options = {}) {
    try {
        return await db.getAnnouncements(options);
    } catch (error) {
        console.error('Error getting announcements:', error);
        showErrorToast('Failed to load announcements');
        return [];
    }
}

/**
 * Create a new announcement
 * @param {Object} announcement - Announcement data
 * @returns {Promise<Object>} Created announcement
 */
async function createAnnouncement(announcement) {
    try {
        const newAnnouncement = await db.createAnnouncement(announcement);
        showSuccessToast('Announcement created successfully!');
        return newAnnouncement;
    } catch (error) {
        console.error('Error creating announcement:', error);
        showErrorToast('Failed to create announcement');
        throw error;
    }
}

/**
 * Get calendar events
 * @param {Object} [options] - Query options
 * @returns {Promise<Array>} Events
 */
async function getCalendarEvents(options = {}) {
    try {
        return await db.getCalendarEvents(options);
    } catch (error) {
        console.error('Error getting calendar events:', error);
        showErrorToast('Failed to load calendar events');
        return [];
    }
}

/**
 * Create a new calendar event
 * @param {Object} event - Event data
 * @returns {Promise<Object>} Created event
 */
async function createCalendarEvent(event) {
    try {
        const newEvent = await db.createCalendarEvent(event);
        showSuccessToast('Event created successfully!');
        return newEvent;
    } catch (error) {
        console.error('Error creating calendar event:', error);
        showErrorToast('Failed to create event');
        throw error;
    }
}

/**
 * Get chat channels
 * @returns {Promise<Array>} Chat channels
 */
async function getChatChannels() {
    try {
        return await db.getChatChannels();
    } catch (error) {
        console.error('Error getting chat channels:', error);
        showErrorToast('Failed to load chat channels');
        return [];
    }
}

/**
 * Get chat messages for a channel
 * @param {string} channelId - Channel ID
 * @returns {Promise<Array>} Chat messages
 */
async function getChatMessages(channelId) {
    try {
        return await db.getChatMessages(channelId);
    } catch (error) {
        console.error('Error getting chat messages:', error);
        showErrorToast('Failed to load chat messages');
        return [];
    }
}

/**
 * Send a chat message
 * @param {string} channelId - Channel ID
 * @param {string} content - Message content
 * @returns {Promise<Object>} Sent message
 */
async function sendChatMessage(channelId, content) {
    try {
        return await db.sendChatMessage(channelId, content);
    } catch (error) {
        console.error('Error sending chat message:', error);
        showErrorToast('Failed to send message');
        throw error;
    }
}

/**
 * Get team members
 * @returns {Promise<Array>} Team members
 */
async function getTeamMembers() {
    try {
        return await db.getTeamMembers();
    } catch (error) {
        console.error('Error getting team members:', error);
        showErrorToast('Failed to load team members');
        return [];
    }
}

/**
 * Subscribe to new bulletin posts
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToNewPosts(callback) {
    return realtime.subscribeToNewPosts(callback);
}

/**
 * Subscribe to updated bulletin posts
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToUpdatedPosts(callback) {
    return realtime.subscribeToUpdatedPosts(callback);
}

/**
 * Subscribe to new announcements
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToNewAnnouncements(callback) {
    return realtime.subscribeToNewAnnouncements(callback);
}

/**
 * Subscribe to chat messages
 * @param {string} channelId - Channel ID
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToChatMessages(channelId, callback) {
    return realtime.subscribeToChatMessages(channelId, callback);
}

export {
    init,
    getCurrentUserProfile,
    getBulletinPosts,
    createBulletinPost,
    updateBulletinPost,
    getAnnouncements,
    createAnnouncement,
    getCalendarEvents,
    createCalendarEvent,
    getChatChannels,
    getChatMessages,
    sendChatMessage,
    getTeamMembers,
    subscribeToNewPosts,
    subscribeToUpdatedPosts,
    subscribeToNewAnnouncements,
    subscribeToChatMessages
};
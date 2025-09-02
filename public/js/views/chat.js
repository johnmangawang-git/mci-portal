/**
 * Chat view
 */

import * as api from '../services/api.js';
import { showView, setPageTitle } from '../utils/ui.js';
import { getInitials, formatTime } from '../utils/helpers.js';

let chatConversations = [];
let currentChannelId = null;
let chatSubscriptions = [];

/**
 * Initialize the chat view
 */
async function init() {
    setPageTitle('Team Chat');
    
    // Load data
    await loadChatConversations();
    
    // Set up event listeners
    setupEventListeners();
}

/**
 * Load chat conversations
 */
async function loadChatConversations() {
    chatConversations = await api.getChatChannels();
    renderChatConversations();
    
    // Load the first conversation by default
    if (chatConversations.length > 0) {
        loadChatConversation(chatConversations[0].id);
        currentChannelId = chatConversations[0].id;
        
        // Set up realtime subscription
        setupRealtimeChat();
    }
}

/**
 * Render chat conversations
 */
function renderChatConversations() {
    const chatConversationsEl = document.getElementById('chatConversations');
    chatConversationsEl.innerHTML = '';
    
    chatConversations.forEach(convo => {
        const convoElement = document.createElement('a');
        convoElement.href = '#';
        convoElement.className = `list-group-item list-group-item-action d-flex justify-content-between align-items-start ${convo.unread > 0 ? 'fw-bold' : ''}`;
        convoElement.dataset.convoId = convo.id;
        
        let unreadBadge = '';
        if (convo.unread > 0) {
            unreadBadge = `<span class="badge bg-primary rounded-pill">${convo.unread}</span>`;
        }
        
        convoElement.innerHTML = `
            <div class="ms-2 me-auto">
                <div class="fw-bold">${convo.name}</div>
                <small>Latest message preview...</small>
            </div>
            <div class="d-flex flex-column align-items-end">
                <small class="text-muted">Just now</small>
                ${unreadBadge}
            </div>
        `;
        
        convoElement.addEventListener('click', function(e) {
            e.preventDefault();
            const convoId = this.dataset.convoId;
            loadChatConversation(convoId);
            currentChannelId = convoId;
            
            // Clean up previous subscription
            if (chatSubscriptions.length > 0) {
                chatSubscriptions.forEach(sub => sub.unsubscribe());
                chatSubscriptions = [];
            }
            
            // Set up new subscription
            setupRealtimeChat();
        });
        
        chatConversationsEl.appendChild(convoElement);
    });
}

/**
 * Load chat conversation
 * @param {string} convoId - Conversation ID
 */
async function loadChatConversation(convoId) {
    const conversation = chatConversations.find(c => c.id === convoId);
    if (!conversation) return;
    
    // Update chat header
    document.getElementById('currentChatTitle').textContent = conversation.name;
    document.getElementById('currentChatMembers').textContent = `${conversation.members || 5} members`;
    
    // Render messages
    const messages = await api.getChatMessages(convoId);
    renderChatMessages(messages);
    
    // Scroll to bottom
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Render chat messages
 * @param {Array} messages - Array of messages
 */
function renderChatMessages(messages) {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = '';
    
    messages.forEach(message => {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.type}`;
        
        messageElement.innerHTML = `
            ${message.content}
            <div class="message-time">${message.time}</div>
        `;
        
        chatMessages.appendChild(messageElement);
    });
}

/**
 * Set up realtime chat subscription
 */
function setupRealtimeChat() {
    if (!currentChannelId) return;
    
    // Subscribe to new messages
    const subscription = api.subscribeToChatMessages(currentChannelId, (message) => {
        renderNewMessage(message);
    });
    
    chatSubscriptions.push(subscription);
}

/**
 * Render a new message
 * @param {Object} message - Message object
 */
function renderNewMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    
    const messageElement = document.createElement('div');
    messageElement.className = `message ${message.type}`;
    
    messageElement.innerHTML = `
        ${message.content}
        <div class="message-time">${message.time}</div>
    `;
    
    chatMessages.appendChild(messageElement);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // New chat button
    const newChatBtn = document.getElementById('newChatBtn');
    if (newChatBtn) {
        newChatBtn.addEventListener('click', function() {
            showSuccessToast('Starting a new chat...');
        });
    }
    
    // Message input
    const messageInput = document.getElementById('messageInput');
    messageInput.addEventListener('keypress', async function(e) {
        if (e.key === 'Enter' && this.value.trim() !== '') {
            try {
                await api.sendChatMessage(currentChannelId, this.value);
                this.value = '';
                
                // Scroll to bottom
                const chatMessages = document.getElementById('chatMessages');
                chatMessages.scrollTop = chatMessages.scrollHeight;
            } catch (error) {
                console.error('Error sending message:', error);
            }
        }
    });
}

// Export initialization function
export default init;
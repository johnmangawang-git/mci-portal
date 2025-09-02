/**
 * Database service using Supabase
 */

import { supabaseClient } from './auth.js';
import { getInitials } from '../utils/helpers.js';

/**
 * Get all departments
 * @returns {Promise<Array>} Departments
 */
async function getDepartments() {
    const { data, error } = await supabaseClient
        .from('departments')
        .select('*')
        .order('name', { ascending: true });
    
    if (error) throw error;
    return data;
}

/**
 * Get all users
 * @returns {Promise<Array>} Users
 */
async function getUsers() {
    const { data, error } = await supabaseClient
        .from('users')
        .select(`
            id,
            email,
            full_name,
            avatar_url,
            role,
            departments (id, name)
        `)
        .order('full_name', { ascending: true });
    
    if (error) throw error;
    
    // Format user data
    return data.map(user => ({
        ...user,
        initials: getInitials(user.full_name),
        department: user.departments ? user.departments.name : 'N/A'
    }));
}

/**
 * Get current user profile
 * @returns {Promise<Object|null>} User profile or null
 */
async function getCurrentUserProfile() {
    const user = await getCurrentUser();
    if (!user) return null;
    
    const { data, error } = await supabaseClient
        .from('users')
        .select(`
            id,
            email,
            full_name,
            avatar_url,
            role,
            departments (id, name)
        `)
        .eq('id', user.id)
        .single();
    
    if (error) throw error;
    
    return {
        ...data,
        initials: getInitials(data.full_name),
        department: data.departments ? data.departments.name : 'N/A'
    };
}

/**
 * Get bulletin posts
 * @param {Object} [options] - Query options
 * @param {string} [options.category] - Filter by category
 * @param {boolean} [options.pinned] - Filter by pinned status
 * @returns {Promise<Array>} Posts
 */
async function getBulletinPosts(options = {}) {
    let query = supabaseClient
        .from('posts')
        .select(`
            id,
            title,
            content,
            category,
            pinned,
            created_at,
            users (
                id,
                full_name,
                avatar_url
            )
        `)
        .order('created_at', { ascending: false });
    
    if (options.category) {
        query = query.eq('category', options.category);
    }
    
    if (options.pinned !== undefined) {
        query = query.eq('pinned', options.pinned);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // Format post data
    return data.map(post => ({
        id: post.id,
        title: post.title,
        content: post.content,
        category: post.category,
        categoryLabel: getCategoryLabel(post.category, 'posts'),
        pinned: post.pinned,
        date: formatDate(post.created_at),
        author: post.users.full_name,
        authorInitials: getInitials(post.users.full_name),
        comments: 0 // In a real app, this would be a count from a comments table
    }));
}

/**
 * Create a new bulletin post
 * @param {Object} post - Post data
 * @returns {Promise<Object>} Created post
 */
async function createBulletinPost(post) {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabaseClient
        .from('posts')
        .insert({
            title: post.title,
            content: post.content,
            category: post.category,
            pinned: post.pinned || false,
            author_id: user.id
        })
        .select()
        .single();
    
    if (error) throw error;
    
    return {
        id: data.id,
        title: data.title,
        content: data.content,
        category: data.category,
        categoryLabel: getCategoryLabel(data.category, 'posts'),
        pinned: data.pinned,
        date: 'Just now',
        author: user.user_metadata.full_name,
        authorInitials: getInitials(user.user_metadata.full_name),
        comments: 0
    };
}

/**
 * Update a bulletin post
 * @param {string} postId - Post ID
 * @param {Object} updates - Post updates
 * @returns {Promise<Object>} Updated post
 */
async function updateBulletinPost(postId, updates) {
    const { data, error } = await supabaseClient
        .from('posts')
        .update(updates)
        .eq('id', postId)
        .select()
        .single();
    
    if (error) throw error;
    
    return {
        id: data.id,
        title: data.title,
        content: data.content,
        category: data.category,
        categoryLabel: getCategoryLabel(data.category, 'posts'),
        pinned: data.pinned,
        date: 'Edited just now',
        author: data.users.full_name,
        authorInitials: getInitials(data.users.full_name),
        comments: 0
    };
}

/**
 * Get announcements
 * @param {Object} [options] - Query options
 * @param {string} [options.category] - Filter by category
 * @param {string} [options.priority] - Filter by priority
 * @returns {Promise<Array>} Announcements
 */
async function getAnnouncements(options = {}) {
    let query = supabaseClient
        .from('announcements')
        .select(`
            id,
            title,
            content,
            category,
            priority,
            created_at,
            users (
                id,
                full_name,
                avatar_url
            )
        `)
        .order('created_at', { ascending: false });
    
    if (options.category) {
        query = query.eq('category', options.category);
    }
    
    if (options.priority) {
        query = query.eq('priority', options.priority);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // Format announcement data
    return data.map(announcement => ({
        id: announcement.id,
        title: announcement.title,
        content: announcement.content,
        category: announcement.category,
        categoryLabel: getCategoryLabel(announcement.category, 'announcements'),
        priority: announcement.priority,
        date: formatDate(announcement.created_at),
        author: announcement.users.full_name,
        authorInitials: getInitials(announcement.users.full_name),
        tags: []
    }));
}

/**
 * Create a new announcement
 * @param {Object} announcement - Announcement data
 * @returns {Promise<Object>} Created announcement
 */
async function createAnnouncement(announcement) {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabaseClient
        .from('announcements')
        .insert({
            title: announcement.title,
            content: announcement.content,
            category: announcement.category,
            priority: announcement.priority,
            author_id: user.id
        })
        .select()
        .single();
    
    if (error) throw error;
    
    return {
        id: data.id,
        title: data.title,
        content: data.content,
        category: data.category,
        categoryLabel: getCategoryLabel(data.category, 'announcements'),
        priority: data.priority,
        date: 'Just now',
        author: user.user_metadata.full_name,
        authorInitials: getInitials(user.user_metadata.full_name),
        tags: announcement.sendEmail ? ['Email'] : []
    };
}

/**
 * Get calendar events
 * @param {Object} [options] - Query options
 * @param {string} [options.startDate] - Start date filter
 * @param {string} [options.endDate] - End date filter
 * @param {string} [options.category] - Category filter
 * @returns {Promise<Array>} Events
 */
async function getCalendarEvents(options = {}) {
    let query = supabaseClient
        .from('events')
        .select(`
            id,
            title,
            description,
            start_time,
            end_time,
            location,
            category,
            created_by,
            users (
                id,
                full_name,
                avatar_url
            )
        `)
        .order('start_time', { ascending: true });
    
    if (options.startDate) {
        query = query.gte('start_time', options.startDate);
    }
    
    if (options.endDate) {
        query = query.lte('end_time', options.endDate);
    }
    
    if (options.category) {
        query = query.eq('category', options.category);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // Format event data
    return data.map(event => ({
        id: event.id,
        title: event.title,
        description: event.description,
        start: event.start_time,
        end: event.end_time,
        location: event.location,
        category: event.category,
        host: {
            name: event.users.full_name,
            department: 'N/A' // In a real app, this would come from user data
        }
    }));
}

/**
 * Create a new calendar event
 * @param {Object} event - Event data
 * @returns {Promise<Object>} Created event
 */
async function createCalendarEvent(event) {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabaseClient
        .from('events')
        .insert({
            title: event.title,
            description: event.description,
            start_time: event.start,
            end_time: event.end,
            location: event.location,
            category: event.category,
            created_by: user.id
        })
        .select()
        .single();
    
    if (error) throw error;
    
    return {
        id: data.id,
        title: data.title,
        description: data.description,
        start: data.start_time,
        end: data.end_time,
        location: data.location,
        category: data.category,
        host: {
            name: user.user_metadata.full_name,
            department: 'Your Department' // In a real app, this would come from user data
        }
    };
}

/**
 * Get chat channels for current user
 * @returns {Promise<Array>} Chat channels
 */
async function getChatChannels() {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabaseClient
        .from('channel_members')
        .select(`
            chat_channels (
                id,
                name,
                type
            )
        `)
        .eq('user_id', user.id);
    
    if (error) throw error;
    
    // Format channel data
    return data.map(item => ({
        id: item.chat_channels.id,
        name: item.chat_channels.name,
        type: item.chat_channels.type,
        unread: 0 // In a real app, this would be calculated based on unread messages
    }));
}

/**
 * Get messages for a chat channel
 * @param {string} channelId - Channel ID
 * @returns {Promise<Array>} Messages
 */
async function getChatMessages(channelId) {
    const { data, error } = await supabaseClient
        .from('chat_messages')
        .select(`
            id,
            content,
            created_at,
            users (
                id,
                full_name,
                avatar_url
            )
        `)
        .eq('channel_id', channelId)
        .order('created_at', { ascending: true });
    
    if (error) throw error;
    
    // Format message data
    return data.map(message => ({
        id: message.id,
        content: message.content,
        time: formatTime(message.created_at),
        sender: message.users.full_name,
        senderInitials: getInitials(message.users.full_name),
        type: message.users.id === (getCurrentUser().id) ? 'sent' : 'received'
    }));
}

/**
 * Send a chat message
 * @param {string} channelId - Channel ID
 * @param {string} content - Message content
 * @returns {Promise<Object>} Sent message
 */
async function sendChatMessage(channelId, content) {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabaseClient
        .from('chat_messages')
        .insert({
            channel_id: channelId,
            user_id: user.id,
            content: content
        })
        .select()
        .single();
    
    if (error) throw error;
    
    return {
        id: data.id,
        content: data.content,
        time: formatTime(new Date()),
        sender: user.user_metadata.full_name,
        senderInitials: getInitials(user.user_metadata.full_name),
        type: 'sent'
    };
}

/**
 * Get team members
 * @returns {Promise<Array>} Team members
 */
async function getTeamMembers() {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');
    
    const { data, error } = await supabaseClient
        .from('users')
        .select(`
            id,
            full_name,
            avatar_url,
            role,
            departments (id, name)
        `)
        .neq('id', user.id) // Exclude current user
        .order('full_name', { ascending: true });
    
    if (error) throw error;
    
    // Format team member data
    return data.map(member => ({
        id: member.id,
        name: member.full_name,
        initials: getInitials(member.full_name),
        title: 'Team Member', // In a real app, this would come from user data
        department: member.departments ? member.departments.name : 'N/A',
        email: member.email,
        phone: 'N/A', // In a real app, this would come from user data
        status: 'online' // In a real app, this would come from presence
    }));
}

/**
 * Get category label based on category key
 * @param {string} category - Category key
 * @param {string} type - Content type (posts, announcements)
 * @returns {string} Category label
 */
function getCategoryLabel(category, type) {
    const labels = {
        'posts': {
            'company-news': 'Company News',
            'team-updates': 'Team Updates',
            'events': 'Events',
            'resources': 'Resources'
        },
        'announcements': {
            'company': 'Company',
            'hr': 'HR',
            'facilities': 'Facilities',
            'it': 'IT'
        }
    };
    
    return labels[type] && labels[type][category] ? labels[type][category] : category;
}

export {
    getDepartments,
    getUsers,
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
    getTeamMembers
};
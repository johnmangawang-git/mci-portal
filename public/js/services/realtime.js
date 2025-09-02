/**
 * Realtime service using Supabase
 */

import { supabaseClient } from './auth.js';
import { getInitials } from '../utils/helpers.js';

/**
 * Subscribe to new bulletin posts
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToNewPosts(callback) {
    return supabaseClient
        .channel('posts')
        .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'posts'
        }, async (payload) => {
            const { data, error } = await supabaseClient
                .from('users')
                .select('full_name, avatar_url')
                .eq('id', payload.new.author_id)
                .single();
            
            if (error) {
                console.error('Error fetching user:', error);
                return;
            }
            
            const post = {
                id: payload.new.id,
                title: payload.new.title,
                content: payload.new.content,
                category: payload.new.category,
                categoryLabel: getCategoryLabel(payload.new.category, 'posts'),
                pinned: payload.new.pinned,
                date: 'Just now',
                author: data.full_name,
                authorInitials: getInitials(data.full_name),
                comments: 0
            };
            
            callback(post);
        })
        .subscribe();
}

/**
 * Subscribe to updated bulletin posts
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToUpdatedPosts(callback) {
    return supabaseClient
        .channel('posts-updates')
        .on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'posts'
        }, async (payload) => {
            const { data, error } = await supabaseClient
                .from('users')
                .select('full_name, avatar_url')
                .eq('id', payload.new.author_id)
                .single();
            
            if (error) {
                console.error('Error fetching user:', error);
                return;
            }
            
            const post = {
                id: payload.new.id,
                title: payload.new.title,
                content: payload.new.content,
                category: payload.new.category,
                categoryLabel: getCategoryLabel(payload.new.category, 'posts'),
                pinned: payload.new.pinned,
                date: 'Edited just now',
                author: data.full_name,
                authorInitials: getInitials(data.full_name),
                comments: 0
            };
            
            callback(post);
        })
        .subscribe();
}

/**
 * Subscribe to new announcements
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToNewAnnouncements(callback) {
    return supabaseClient
        .channel('announcements')
        .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'announcements'
        }, async (payload) => {
            const { data, error } = await supabaseClient
                .from('users')
                .select('full_name, avatar_url')
                .eq('id', payload.new.author_id)
                .single();
            
            if (error) {
                console.error('Error fetching user:', error);
                return;
            }
            
            const announcement = {
                id: payload.new.id,
                title: payload.new.title,
                content: payload.new.content,
                category: payload.new.category,
                categoryLabel: getCategoryLabel(payload.new.category, 'announcements'),
                priority: payload.new.priority,
                date: 'Just now',
                author: data.full_name,
                authorInitials: getInitials(data.full_name),
                tags: []
            };
            
            callback(announcement);
        })
        .subscribe();
}

/**
 * Subscribe to new chat messages
 * @param {string} channelId - Channel ID
 * @param {Function} callback - Callback function
 * @returns {Object} Subscription object
 */
function subscribeToChatMessages(channelId, callback) {
    return supabaseClient
        .channel(`chat-channel-${channelId}`)
        .on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'chat_messages',
            filter: `channel_id=eq.${channelId}`
        }, async (payload) => {
            const { data, error } = await supabaseClient
                .from('users')
                .select('full_name, avatar_url')
                .eq('id', payload.new.user_id)
                .single();
            
            if (error) {
                console.error('Error fetching user:', error);
                return;
            }
            
            const message = {
                id: payload.new.id,
                content: payload.new.content,
                time: formatTime(new Date()),
                sender: data.full_name,
                senderInitials: getInitials(data.full_name),
                type: data.id === (await getCurrentUser()).id ? 'sent' : 'received'
            };
            
            callback(message);
        })
        .subscribe();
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

export {
    subscribeToNewPosts,
    subscribeToUpdatedPosts,
    subscribeToNewAnnouncements,
    subscribeToChatMessages
};
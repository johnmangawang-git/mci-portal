/**
 * Calendar view
 */

import * as api from '../services/api.js';
import { showView, setPageTitle } from '../utils/ui.js';

let calendar;
let calendarEvents = [];

/**
 * Initialize the calendar view
 */
async function init() {
    setPageTitle('Events Calendar');
    
    // Load data
    await loadCalendarEvents();
    
    // Initialize calendar
    initFullCalendar();
    
    // Set up event listeners
    setupEventListeners();
}

/**
 * Load calendar events
 */
async function loadCalendarEvents() {
    calendarEvents = await api.getCalendarEvents();
}

/**
 * Initialize FullCalendar
 */
function initFullCalendar() {
    const calendarEl = document.getElementById('calendar');
    
    if (calendar) {
        calendar.destroy();
    }
    
    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        events: calendarEvents.map(event => ({
            title: event.title,
            start: event.start,
            end: event.end,
            description: event.description,
            location: event.location,
            extendedProps: {
                category: event.category,
                host: event.host
            }
        })),
        eventContent: function(info) {
            let categoryClass = '';
            switch (info.event.extendedProps.category) {
                case 'company': categoryClass = 'bg-primary'; break;
                case 'team': categoryClass = 'bg-warning text-dark'; break;
                case 'community': categoryClass = 'bg-success'; break;
                case 'training': categoryClass = 'bg-info'; break;
                default: categoryClass = 'bg-secondary';
            }
            
            return {
                html: `
                    <div class="fc-event-main-frame">
                        <div class="d-flex justify-content-between">
                            <div class="text-truncate">${info.event.title}</div>
                            <span class="badge ${categoryClass}">${info.event.extendedProps.category}</span>
                        </div>
                    </div>
                `
            };
        },
        dateClick: function(info) {
            // Open new event modal with date pre-filled
            const date = new Date(info.dateStr);
            document.getElementById('eventStartDate').value = info.dateStr;
            document.getElementById('eventEndDate').value = info.dateStr;
            newEventModal.show();
        },
        eventClick: function(info) {
            // Show event details
            const event = calendarEvents.find(e => e.title === info.event.title && e.start === info.event.start.toISOString());
            
            if (event) {
                showSuccessToast(`Viewing: ${event.title}`);
            }
        }
    });
    
    calendar.render();
}

/**
 * Render upcoming events
 */
function renderUpcomingEvents() {
    // This is already handled in the HTML structure
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // Previous month button
    document.getElementById('prevMonth').addEventListener('click', function() {
        calendar.prev();
    });
    
    // Next month button
    document.getElementById('nextMonth').addEventListener('click', function() {
        calendar.next();
    });
    
    // Today button
    document.getElementById('todayBtn').addEventListener('click', function() {
        calendar.today();
    });
    
    // New event button
    const newEventBtn = document.getElementById('newEventBtn');
    if (newEventBtn) {
        newEventBtn.addEventListener('click', function() {
            // Reset form
            const now = new Date();
            const today = now.toISOString().split('T')[0];
            document.getElementById('eventTitle').value = '';
            document.getElementById('eventStartDate').value = today;
            document.getElementById('eventStartTime').value = '09:00';
            document.getElementById('eventEndDate').value = today;
            document.getElementById('eventEndTime').value = '10:00';
            document.getElementById('eventLocation').value = '';
            document.getElementById('eventDescription').value = '';
            document.getElementById('eventCategory').value = 'company';
            document.getElementById('eventAllDay').checked = false;
            
            // Clear validation
            resetFormValidation(eventForm);
            
            newEventModal.show();
        });
    }
    
    // Event form submission
    eventForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!validateForm(eventForm)) {
            return;
        }
        
        const title = document.getElementById('eventTitle').value;
        const startDate = document.getElementById('eventStartDate').value;
        const startTime = document.getElementById('eventStartTime').value;
        const endDate = document.getElementById('eventEndDate').value;
        const endTime = document.getElementById('eventEndTime').value;
        const location = document.getElementById('eventLocation').value;
        const description = document.getElementById('eventDescription').value;
        const category = document.getElementById('eventCategory').value;
        const allDay = document.getElementById('eventAllDay').checked;
        
        try {
            await api.createCalendarEvent({
                title,
                description,
                start: allDay ? startDate : `${startDate}T${startTime}`,
                end: allDay ? endDate : `${endDate}T${endTime}`,
                location,
                category
            });
            
            // Refresh events
            await loadCalendarEvents();
            
            // Re-render calendar
            initFullCalendar();
            
            // Hide modal
            newEventModal.hide();
        } catch (error) {
            console.error('Error creating event:', error);
        }
    });
}

// Export initialization function
export default init;
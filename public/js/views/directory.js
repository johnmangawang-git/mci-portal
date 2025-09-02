/**
 * Directory view
 */

import * as api from '../services/api.js';
import { showView, setPageTitle } from '../utils/ui.js';
import { getInitials } from '../utils/helpers.js';

let employees = [];

/**
 * Initialize the directory view
 */
async function init() {
    setPageTitle('Employee Directory');
    
    // Load data
    await loadEmployees();
    
    // Set up event listeners
    setupEventListeners();
}

/**
 * Load employees
 */
async function loadEmployees() {
    employees = await api.getTeamMembers();
    renderEmployeeTable();
    renderTeamGrid();
}

/**
 * Render employee table
 */
function renderEmployeeTable() {
    const employeeTable = document.getElementById('employeeTable');
    employeeTable.innerHTML = '';
    
    employees.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="d-flex align-items-center">
                    <div class="user-avatar me-2">${getInitials(employee.name)}</div>
                    <div>
                        <div class="fw-bold">${employee.name}</div>
                        <small class="text-muted">${employee.email}</small>
                    </div>
                </div>
            </td>
            <td>${employee.department}</td>
            <td>${employee.title}</td>
            <td>${employee.location}</td>
            <td>
                <div class="d-flex">
                    <a href="tel:${employee.phone}" class="btn btn-sm btn-outline-secondary me-1" title="Call">
                        <i class="bi bi-telephone"></i>
                    </a>
                    <a href="mailto:${employee.email}" class="btn btn-sm btn-outline-secondary" title="Email">
                        <i class="bi bi-envelope"></i>
                    </a>
                </div>
            </td>
        `;
        employeeTable.appendChild(row);
    });
}

/**
 * Render team grid
 */
function renderTeamGrid() {
    const teamGrid = document.getElementById('teamGrid');
    teamGrid.innerHTML = '';
    
    employees.slice(0, 6).forEach(member => {
        const memberCol = document.createElement('div');
        memberCol.className = 'col-md-6 mb-4';
        
        let statusBadge = '';
        if (member.status === 'online') {
            statusBadge = '<span class="position-absolute top-0 end-0 translate-middle badge bg-success rounded-circle" style="width: 12px; height: 12px; border: 2px solid var(--card-bg);"></span>';
        } else if (member.status === 'busy') {
            statusBadge = '<span class="position-absolute top-0 end-0 translate-middle badge bg-danger rounded-circle" style="width: 12px; height: 12px; border: 2px solid var(--card-bg);"></span>';
        } else if (member.status === 'away') {
            statusBadge = '<span class="position-absolute top-0 end-0 translate-middle badge bg-warning rounded-circle" style="width: 12px; height: 12px; border: 2px solid var(--card-bg);"></span>';
        } else {
            statusBadge = '<span class="position-absolute top-0 end-0 translate-middle badge bg-secondary rounded-circle" style="width: 12px; height: 12px; border: 2px solid var(--card-bg);"></span>';
        }
        
        memberCol.innerHTML = `
            <div class="employee-card card h-100">
                <div class="card-body text-center position-relative">
                    ${statusBadge}
                    <div class="employee-avatar">${getInitials(member.name)}</div>
                    <h5 class="employee-name">${member.name}</h5>
                    <div class="employee-position">${member.title}</div>
                    <div class="employee-department text-muted">${member.department}</div>
                    <div class="employee-contact">
                        <a href="tel:${member.phone}" title="Call"><i class="bi bi-telephone"></i></a>
                        <a href="mailto:${member.email}" title="Email"><i class="bi bi-envelope"></i></a>
                        <a href="#" title="Chat"><i class="bi bi-chat-left-text"></i></a>
                    </div>
                </div>
            </div>
        `;
        
        teamGrid.appendChild(memberCol);
    });
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    // New employee button
    const newEmployeeBtn = document.getElementById('newEmployeeBtn');
    if (newEmployeeBtn) {
        newEmployeeBtn.addEventListener('click', function() {
            showSuccessToast('Adding new employee...');
        });
    }
}

// Export initialization function
export default init;
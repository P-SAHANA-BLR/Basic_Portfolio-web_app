// API Base URL - Update this to your backend URL
const API_BASE_URL = 'http://localhost:3000/api';

// State management
let currentUser = null;
let portfolioData = {
    personal: {},
    skills: [],
    projects: []
};

// DOM Elements
const sections = {
    auth: document.getElementById('auth-section'),
    dashboard: document.getElementById('dashboard-section'),
    editor: document.getElementById('editor-section'),
    preview: document.getElementById('preview-section')
};

// Authentication functions
async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            currentUser = data.user;
            showToast('Login successful!', 'success');
            loadPortfolioData();
            showSection('dashboard');
        } else {
            showToast(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

async function register(name, email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        
        if (response.ok) {
            showToast('Registration successful! Please login.', 'success');
            showLoginForm();
        } else {
            showToast(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

// Portfolio CRUD Operations
async function loadPortfolioData() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/portfolio`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            portfolioData = data.portfolio || {
                personal: {},
                skills: [],
                projects: []
            };
            updateDashboardStats();
            populateEditorForms();
        }
    } catch (error) {
        console.error('Error loading portfolio data:', error);
    }
}

async function savePersonalInfo(personalData) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/portfolio/personal`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(personalData)
        });

        if (response.ok) {
            portfolioData.personal = personalData;
            showToast('Personal information saved!', 'success');
        } else {
            showToast('Failed to save personal information', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

async function addSkill(skill) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/portfolio/skills`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ skill })
        });

        if (response.ok) {
            portfolioData.skills.push(skill);
            renderSkillsList();
            showToast('Skill added!', 'success');
        } else {
            showToast('Failed to add skill', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

async function deleteSkill(index) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/portfolio/skills/${index}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            portfolioData.skills.splice(index, 1);
            renderSkillsList();
            showToast('Skill deleted!', 'success');
        } else {
            showToast('Failed to delete skill', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

async function addProject(project) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/portfolio/projects`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(project)
        });

        if (response.ok) {
            portfolioData.projects.push(project);
            renderProjectsList();
            showToast('Project added!', 'success');
        } else {
            showToast('Failed to add project', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

async function deleteProject(index) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/portfolio/projects/${index}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            portfolioData.projects.splice(index, 1);
            renderProjectsList();
            showToast('Project deleted!', 'success');
        } else {
            showToast('Failed to delete project', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    }
}

// UI Rendering Functions
function renderSkillsList() {
    const skillsList = document.getElementById('skills-list');
    if (!skillsList) return;
    
    skillsList.innerHTML = '';
    
    portfolioData.skills.forEach((skill, index) => {
        const skillItem = document.createElement('div');
        skillItem.className = 'skill-item';
        skillItem.innerHTML = `
            <span>${skill}</span>
            <div class="skill-actions">
                <button class="btn-danger" onclick="deleteSkill(${index})">Delete</button>
            </div>
        `;
        skillsList.appendChild(skillItem);
    });
}

function renderProjectsList() {
    const projectsList = document.getElementById('projects-list');
    if (!projectsList) return;
    
    projectsList.innerHTML = '';
    
    portfolioData.projects.forEach((project, index) => {
        const projectItem = document.createElement('div');
        projectItem.className = 'project-item';
        projectItem.innerHTML = `
            <div>
                <strong>${project.title}</strong>
                <p>${project.description}</p>
                <small class="project-tech">Technologies: ${project.technologies}</small>
            </div>
            <div class="project-actions">
                <button class="btn-danger" onclick="deleteProject(${index})">Delete</button>
            </div>
        `;
        projectsList.appendChild(projectItem);
    });
}

function populateEditorForms() {
    // Personal Information
    const personalName = document.getElementById('personal-name');
    if (personalName) personalName.value = portfolioData.personal.name || '';
    
    const personalTitle = document.getElementById('personal-title');
    if (personalTitle) personalTitle.value = portfolioData.personal.title || '';
    
    const personalBio = document.getElementById('personal-bio');
    if (personalBio) personalBio.value = portfolioData.personal.bio || '';
    
    const personalEmail = document.getElementById('personal-email');
    if (personalEmail) personalEmail.value = portfolioData.personal.email || '';
    
    const personalPhone = document.getElementById('personal-phone');
    if (personalPhone) personalPhone.value = portfolioData.personal.phone || '';
    
    const personalLocation = document.getElementById('personal-location');
    if (personalLocation) personalLocation.value = portfolioData.personal.location || '';
    
    // Skills and Projects
    renderSkillsList();
    renderProjectsList();
}

function updatePreview() {
    // Personal Information
    const previewName = document.getElementById('preview-name');
    if (previewName) previewName.textContent = portfolioData.personal.name || 'Your Name';
    
    const previewTitle = document.getElementById('preview-title');
    if (previewTitle) previewTitle.textContent = portfolioData.personal.title || 'Your Title';
    
    const previewBio = document.getElementById('preview-bio');
    if (previewBio) previewBio.textContent = portfolioData.personal.bio || 'Your bio will appear here...';
    
    const previewEmail = document.getElementById('preview-email');
    if (previewEmail) previewEmail.textContent = portfolioData.personal.email || 'email@example.com';
    
    const previewPhone = document.getElementById('preview-phone');
    if (previewPhone) previewPhone.textContent = portfolioData.personal.phone || '+1234567890';
    
    const previewLocation = document.getElementById('preview-location');
    if (previewLocation) previewLocation.textContent = portfolioData.personal.location || 'Your Location';
    
    // Skills
    const skillsPreview = document.getElementById('preview-skills');
    if (skillsPreview) {
        skillsPreview.innerHTML = '';
        portfolioData.skills.forEach(skill => {
            const skillTag = document.createElement('span');
            skillTag.className = 'skill-tag';
            skillTag.textContent = skill;
            skillsPreview.appendChild(skillTag);
        });
    }
    
    // Projects
    const projectsPreview = document.getElementById('preview-projects');
    if (projectsPreview) {
        projectsPreview.innerHTML = '';
        portfolioData.projects.forEach(project => {
            const projectCard = document.createElement('div');
            projectCard.className = 'project-card';
            projectCard.innerHTML = `
                <h4>${project.title}</h4>
                <p>${project.description}</p>
                <p class="project-tech">Technologies: ${project.technologies}</p>
                ${project.url ? `<a href="${project.url}" target="_blank" class="project-link">View Project</a>` : ''}
            `;
            projectsPreview.appendChild(projectCard);
        });
    }
}

function updateDashboardStats() {
    const projectCount = document.getElementById('project-count');
    if (projectCount) projectCount.textContent = portfolioData.projects.length;
    
    const skillCount = document.getElementById('skill-count');
    if (skillCount) skillCount.textContent = portfolioData.skills.length;
}

// Utility Functions
function showSection(sectionName) {
    Object.values(sections).forEach(section => {
        if (section) section.classList.remove('active');
    });
    if (sections[sectionName]) {
        sections[sectionName].classList.add('active');
    }
}

function showToast(message, type) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showLoginForm() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    if (loginForm) loginForm.style.display = 'block';
    if (registerForm) registerForm.style.display = 'none';
}

function showRegisterForm() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    if (loginForm) loginForm.style.display = 'none';
    if (registerForm) registerForm.style.display = 'block';
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    portfolioData = { personal: {}, skills: [], projects: [] };
    showSection('auth');
}

// Safe event listener function
function safeAddEventListener(elementId, event, handler) {
    const element = document.getElementById(elementId);
    if (element) {
        element.addEventListener(event, handler);
    } else {
        console.warn(`Element with id '${elementId}' not found`);
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, setting up event listeners...');
    
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentUser = JSON.parse(user);
        loadPortfolioData();
        showSection('dashboard');
    } else {
        showSection('auth');
    }
    
    // Safe event listeners with null checks
    safeAddEventListener('loginForm', 'submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email')?.value || '';
        const password = document.getElementById('login-password')?.value || '';
        if (email && password) {
            login(email, password);
        }
    });
    
    safeAddEventListener('registerForm', 'submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('register-name')?.value || '';
        const email = document.getElementById('register-email')?.value || '';
        const password = document.getElementById('register-password')?.value || '';
        if (name && email && password) {
            register(name, email, password);
        }
    });
    
    safeAddEventListener('show-register', 'click', showRegisterForm);
    safeAddEventListener('show-login', 'click', showLoginForm);
    safeAddEventListener('personal-form', 'submit', function(e) {
        e.preventDefault();
        const personalData = {
            name: document.getElementById('personal-name')?.value || '',
            title: document.getElementById('personal-title')?.value || '',
            bio: document.getElementById('personal-bio')?.value || '',
            email: document.getElementById('personal-email')?.value || '',
            phone: document.getElementById('personal-phone')?.value || '',
            location: document.getElementById('personal-location')?.value || ''
        };
        savePersonalInfo(personalData);
    });
    
    safeAddEventListener('skills-form', 'submit', function(e) {
        e.preventDefault();
        const skill = document.getElementById('skill-input')?.value?.trim() || '';
        if (skill) {
            addSkill(skill);
            document.getElementById('skill-input').value = '';
        }
    });
    
    safeAddEventListener('project-form', 'submit', function(e) {
        e.preventDefault();
        const project = {
            title: document.getElementById('project-title')?.value || '',
            description: document.getElementById('project-description')?.value || '',
            technologies: document.getElementById('project-technologies')?.value || '',
            url: document.getElementById('project-url')?.value || ''
        };
        if (project.title && project.description) {
            addProject(project);
            document.getElementById('project-form')?.reset();
        }
    });
    
    safeAddEventListener('edit-portfolio-btn', 'click', function() {
        showSection('editor');
    });
    
    safeAddEventListener('preview-portfolio-btn', 'click', function() {
        updatePreview();
        showSection('preview');
    });
    
    safeAddEventListener('back-to-dashboard', 'click', function() {
        showSection('dashboard');
    });
    
    safeAddEventListener('back-from-preview', 'click', function() {
        showSection('dashboard');
    });
    
    safeAddEventListener('logout-btn', 'click', logout);
    safeAddEventListener('dashboard-link', 'click', function(e) {
        e.preventDefault();
        showSection('dashboard');
    });
    
    safeAddEventListener('portfolio-link', 'click', function(e) {
        e.preventDefault();
        updatePreview();
        showSection('preview');
    });
    
    console.log('All event listeners set up successfully');
});


// Global variables
let allStyles = [];
let filteredStyles = [];
let allCategories = [];
let currentEditingId = null;
let deleteStyleId = null;

// API Base URL - Use absolute URL for production deployment
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
  ? '/api/v1' 
  : `${window.location.protocol}//${window.location.host}/api/v1`;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Admin Panel Initialized');
    console.log('📍 API Base URL:', API_BASE);
    console.log('🌐 Current Location:', window.location.href);
    loadInitialData();
});

// Load initial data
async function loadInitialData() {
    showLoading(true);
    try {
        await Promise.all([
            loadCategories(),
            loadStats(),
            loadStyles()
        ]);
    } catch (error) {
        showToast('Failed to load initial data', 'error');
        console.error('Error loading initial data:', error);
    } finally {
        showLoading(false);
    }
}

// Load categories from API
async function loadCategories() {
    try {
        console.log('📁 Loading categories from:', `${API_BASE}/categories`);
        const response = await fetch(`${API_BASE}/categories`);
        console.log('📁 Categories response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('📁 Categories data received:', data);
        
        if (data.success) {
            allCategories = data.data;
            updateCategoryDropdowns();
        } else {
            console.error('❌ Failed to load categories - API returned success: false');
            showToast('Failed to load categories', 'error');
        }
    } catch (error) {
        console.error('❌ Error loading categories:', error);
        showToast(`Error loading categories: ${error.message}`, 'error');
        // Fallback to hardcoded categories if API fails
        allCategories = [
            { id: 'objects', name: 'objects', displayName: 'Objects', icon: '🎨' },
            { id: 'female', name: 'female', displayName: 'Female', icon: '👩' },
            { id: 'male', name: 'male', displayName: 'Male', icon: '👨' },
            { id: 'kid', name: 'kid', displayName: 'Kid (0-6)', icon: '👶' },
            { id: 'twez', name: 'twez', displayName: 'Twez (7-16)', icon: '🧒' },
            { id: 'teen', name: 'teen', displayName: 'Teen (13-18)', icon: '🧑' }
        ];
        updateCategoryDropdowns();
    }
}

// Update category dropdowns with loaded categories
function updateCategoryDropdowns() {
    // Update filter dropdown
    const categoryFilter = document.getElementById('categoryFilter');
    categoryFilter.innerHTML = '<option value="">All Categories</option>';
    
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.name;
        option.textContent = `${category.icon} ${category.displayName}`;
        categoryFilter.appendChild(option);
    });
    
    // Update modal dropdown
    const styleCategory = document.getElementById('styleCategory');
    styleCategory.innerHTML = '<option value="">Select Category</option>';
    
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.name;
        option.textContent = `${category.icon} ${category.displayName}`;
        styleCategory.appendChild(option);
    });
}

// Load system stats
async function loadStats() {
    try {
        console.log('📊 Loading stats from:', `${API_BASE}/styles?limit=1`);
        const response = await fetch(`${API_BASE}/styles?limit=1`);
        console.log('📊 Stats response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('📊 Stats data received:', data);
        
        if (data.success) {
            // Get total styles count
            const totalResponse = await fetch(`${API_BASE}/styles?limit=100`);
            const totalData = await totalResponse.json();
            const totalStyles = totalData.success ? totalData.data.length : 0;
            const activeStyles = totalData.success ? totalData.data.filter(s => s.isActive).length : 0;
            
            document.getElementById('totalStyles').textContent = totalStyles;
            document.getElementById('activeStyles').textContent = activeStyles;
            document.getElementById('totalCategories').textContent = allCategories.length;
            
            // Check server health
            await checkServerHealth();
        }
    } catch (error) {
        console.error('Error loading stats:', error);
        document.getElementById('serverStatus').textContent = 'Error';
        document.getElementById('serverStatus').style.color = '#e53e3e';
    }
}

// Check server health
async function checkServerHealth() {
    const statusElement = document.getElementById('serverStatus');
    const healthCard = statusElement.closest('.stat-card');
    const icon = healthCard.querySelector('.stat-icon i');
    
    try {
        // Show loading state
        statusElement.textContent = 'Checking...';
        statusElement.style.color = '#f3892b';
        icon.className = 'fas fa-spinner fa-spin';
        healthCard.style.borderColor = 'rgba(243, 137, 43, 0.3)';
        
        const healthResponse = await fetch(`${API_BASE}/health`);
        const healthData = await healthResponse.json();
        
        if (healthData.success) {
            statusElement.textContent = 'Healthy';
            statusElement.style.color = '#38a169';
            icon.className = 'fas fa-check-circle';
            healthCard.style.borderColor = 'rgba(56, 161, 105, 0.3)';
            showToast('✅ Server is healthy and running!', 'success');
        } else {
            statusElement.textContent = 'Unhealthy';
            statusElement.style.color = '#e53e3e';
            icon.className = 'fas fa-exclamation-triangle';
            healthCard.style.borderColor = 'rgba(229, 62, 62, 0.3)';
            showToast('⚠️ Server health check failed', 'warning');
        }
    } catch (error) {
        console.error('Health check failed:', error);
        statusElement.textContent = 'Error';
        statusElement.style.color = '#e53e3e';
        icon.className = 'fas fa-times-circle';
        healthCard.style.borderColor = 'rgba(229, 62, 62, 0.3)';
        showToast('❌ Cannot connect to server', 'error');
    }
    
    // Reset icon after 3 seconds
    setTimeout(() => {
        icon.className = 'fas fa-server';
    }, 3000);
}

// Load all styles
async function loadStyles() {
    try {
        console.log('🎨 Loading styles from:', `${API_BASE}/styles?limit=100`);
        const response = await fetch(`${API_BASE}/styles?limit=100`);
        console.log('🎨 Styles response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('🎨 Styles data received:', data);
        
        if (data.success) {
            allStyles = data.data;
            filteredStyles = [...allStyles];
            renderStylesTable();
        } else {
            console.error('❌ Failed to load styles - API returned success: false');
            showToast('Failed to load styles', 'error');
        }
    } catch (error) {
        console.error('❌ Error loading styles:', error);
        showToast(`Error loading styles: ${error.message}`, 'error');
    }
}

// Render styles table
function renderStylesTable() {
    const tbody = document.getElementById('stylesTableBody');
    
    if (filteredStyles.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 2rem; color: #718096;">
                    <i class="fas fa-inbox" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i>
                    No styles found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = filteredStyles.map(style => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    ${style.imageUrl ? 
                        `<img src="${style.imageUrl}" alt="${style.title}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover; border: 2px solid #e2e8f0;">` : 
                        `<div style="width: 40px; height: 40px; border-radius: 8px; background: #f7fafc; border: 2px dashed #e2e8f0; display: flex; align-items: center; justify-content: center; color: #cbd5e0;"><i class="fas fa-image"></i></div>`
                    }
                    <div>
                        <div style="font-weight: 600; color: #2d3748; margin-bottom: 0.25rem;">${style.title}</div>
                        <div style="font-size: 0.75rem; color: #718096;">${truncateText(style.description || '', 50)}</div>
                    </div>
                </div>
            </td>
            <td>
                <span style="font-size: 1.2rem;">${getCategoryIcon(style.category)}</span>
                ${capitalizeFirst(style.category)}
            </td>
            <td>
                <span class="difficulty-badge difficulty-${style.metadata?.difficulty?.toLowerCase() || 'medium'}">
                    ${style.metadata?.difficulty || 'Medium'}
                </span>
            </td>
            <td>
                <span class="status-badge ${style.isActive ? 'status-active' : 'status-inactive'}">
                    ${style.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td style="font-size: 0.875rem; color: #718096;">
                ${formatDate(style.createdAt)}
            </td>
            <td>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-secondary btn-small" onclick="editStyle('${style.id || style._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-small" onclick="showDeleteModal('${style.id || style._id}', '${style.title}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Filter styles
function filterStyles() {
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    filteredStyles = allStyles.filter(style => {
        const categoryMatch = !categoryFilter || style.category === categoryFilter;
        const statusMatch = !statusFilter || style.isActive.toString() === statusFilter;
        return categoryMatch && statusMatch;
    });
    
    renderStylesTable();
}

// Search styles
function searchStyles() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (!searchTerm) {
        filterStyles();
        return;
    }
    
    filteredStyles = allStyles.filter(style => {
        const titleMatch = style.title.toLowerCase().includes(searchTerm);
        const descMatch = (style.description || '').toLowerCase().includes(searchTerm);
        const tagsMatch = (style.metadata?.tags || []).some(tag => 
            tag.toLowerCase().includes(searchTerm)
        );
        return titleMatch || descMatch || tagsMatch;
    });
    
    renderStylesTable();
}

// Show create modal
function showCreateModal() {
    currentEditingId = null;
    document.getElementById('modalTitle').textContent = 'Create New Style';
    document.getElementById('styleForm').reset();
    document.getElementById('styleDifficulty').value = 'Medium';
    document.getElementById('styleTime').value = '15';
    document.getElementById('styleSortOrder').value = '1';
    document.getElementById('styleActive').checked = true;
    document.getElementById('styleImage').value = ''; // Clear file input
    
    // Hide optional fields by default
    document.getElementById('optionalFieldsContainer').style.display = 'none';
    
    showModal('styleModal');
}

// Toggle optional fields
function toggleOptionalFields() {
    const container = document.getElementById('optionalFieldsContainer');
    const button = event.target.closest('button');
    const span = button.querySelector('span');
    
    if (container.style.display === 'none') {
        container.style.display = 'block';
        span.textContent = 'Hide Advanced Options';
        button.classList.add('active');
    } else {
        container.style.display = 'none';
        span.textContent = 'Advanced Options';
        button.classList.remove('active');
    }
}

// Edit style
async function editStyle(styleId) {
    try {
        const style = allStyles.find(s => (s.id || s._id) === styleId);
        if (!style) {
            showToast('Style not found', 'error');
            return;
        }
        
        currentEditingId = styleId;
        document.getElementById('modalTitle').textContent = 'Edit Style';
        
        // Populate form
        document.getElementById('styleTitle').value = style.title;
        document.getElementById('styleDescription').value = style.description || '';
        document.getElementById('stylePrompt').value = style.prompt;
        document.getElementById('styleCategory').value = style.category;
        document.getElementById('styleDifficulty').value = style.metadata?.difficulty || 'Medium';
        document.getElementById('styleTime').value = style.metadata?.estimatedTime || 15;
        document.getElementById('styleSortOrder').value = style.sortOrder || 1;
        document.getElementById('styleTags').value = (style.metadata?.tags || []).join(', ');
        document.getElementById('styleActive').checked = style.isActive;
        
        showModal('styleModal');
    } catch (error) {
        showToast('Error loading style for editing', 'error');
        console.error('Error editing style:', error);
    }
}

// Save style
async function saveStyle(event) {
    event.preventDefault();
    
    const imageFile = document.getElementById('styleImage').files[0];
    
    // Check if image is required for new styles
    if (!currentEditingId && !imageFile) {
        showToast('⚠️ Image file is required for creating new styles. Please select an image.', 'error');
        return;
    }
    
    // Validate image file type and size
    if (imageFile && !currentEditingId) {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validTypes.includes(imageFile.type)) {
            showToast('⚠️ Please select a valid image file (JPEG, PNG, or WebP)', 'error');
            return;
        }
        
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (imageFile.size > maxSize) {
            showToast('⚠️ Image file is too large. Maximum size is 10MB.', 'error');
            return;
        }
    }
    
    // Prepare form data
    let requestBody;
    let requestHeaders = {};
    
    if (imageFile && !currentEditingId) {
        // Use multipart form data for new styles with images
        const formData = new FormData();
        
        // Add the 4 essential fields
        formData.append('title', document.getElementById('styleTitle').value);
        formData.append('prompt', document.getElementById('stylePrompt').value);
        formData.append('category', document.getElementById('styleCategory').value);
        formData.append('image', imageFile);
        
        // Add optional fields only if they have values
        const description = document.getElementById('styleDescription').value;
        if (description) {
            formData.append('description', description);
        }
        
        const isActive = document.getElementById('styleActive').checked;
        formData.append('isActive', isActive);
        
        const sortOrder = parseInt(document.getElementById('styleSortOrder').value) || 1;
        formData.append('sortOrder', sortOrder);
        
        // Add metadata as JSON string (with defaults)
        const metadata = {
            difficulty: document.getElementById('styleDifficulty').value || 'Medium',
            estimatedTime: parseInt(document.getElementById('styleTime').value) || 15,
            tags: document.getElementById('styleTags').value
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag.length > 0)
        };
        formData.append('metadata', JSON.stringify(metadata));
        
        requestBody = formData;
        // Don't set Content-Type header for FormData - browser will set it with boundary
    } else {
        // Use JSON for updates or styles without images
        const jsonData = {
            title: document.getElementById('styleTitle').value,
            description: document.getElementById('styleDescription').value,
            prompt: document.getElementById('stylePrompt').value,
            category: document.getElementById('styleCategory').value,
            isActive: document.getElementById('styleActive').checked,
            sortOrder: parseInt(document.getElementById('styleSortOrder').value) || 1,
            metadata: {
                difficulty: document.getElementById('styleDifficulty').value,
                estimatedTime: parseInt(document.getElementById('styleTime').value) || 15,
                tags: document.getElementById('styleTags').value
                    .split(',')
                    .map(tag => tag.trim())
                    .filter(tag => tag.length > 0)
            }
        };
        
        requestBody = JSON.stringify(jsonData);
        requestHeaders['Content-Type'] = 'application/json';
    }
    
    try {
        let response;
        if (currentEditingId) {
            // Update existing style (always JSON)
            response = await fetch(`${API_BASE}/styles/${currentEditingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: document.getElementById('styleTitle').value,
                    description: document.getElementById('styleDescription').value,
                    prompt: document.getElementById('stylePrompt').value,
                    category: document.getElementById('styleCategory').value,
                    isActive: document.getElementById('styleActive').checked,
                    sortOrder: parseInt(document.getElementById('styleSortOrder').value) || 1,
                    metadata: {
                        difficulty: document.getElementById('styleDifficulty').value,
                        estimatedTime: parseInt(document.getElementById('styleTime').value) || 15,
                        tags: document.getElementById('styleTags').value
                            .split(',')
                            .map(tag => tag.trim())
                            .filter(tag => tag.length > 0)
                    }
                })
            });
        } else {
            // Create new style
            response = await fetch(`${API_BASE}/styles`, {
                method: 'POST',
                headers: requestHeaders,
                body: requestBody
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            let message = currentEditingId ? 'Style updated successfully' : 'Style created successfully';
            let toastType = 'success';
            
            // Handle image upload status for new styles
            if (!currentEditingId && imageFile) {
                if (data.imageUploadSuccess === true) {
                    message = `✅ Style created successfully! Image uploaded to: ${data.data.imageUrl}`;
                    console.log('🎉 Image uploaded successfully to:', data.data.imageUrl);
                } else if (data.imageUploadSuccess === false) {
                    message = '⚠️ Style created but image upload failed. Please check server logs.';
                    toastType = 'warning';
                }
            }
            
            showToast(message, toastType);
            closeModal();
            await loadStyles();
            await loadStats();
        } else {
            showToast(data.error?.message || 'Failed to save style', 'error');
        }
    } catch (error) {
        showToast('Error saving style', 'error');
        console.error('Error saving style:', error);
    }
}

// Show delete modal
function showDeleteModal(styleId, styleName) {
    deleteStyleId = styleId;
    document.getElementById('deleteStyleName').textContent = styleName;
    showModal('deleteModal');
}

// Confirm delete
async function confirmDelete() {
    if (!deleteStyleId) return;
    
    try {
        const response = await fetch(`${API_BASE}/styles/${deleteStyleId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Style deleted successfully', 'success');
            closeDeleteModal();
            await loadStyles();
            await loadStats();
        } else {
            showToast(data.error?.message || 'Failed to delete style', 'error');
        }
    } catch (error) {
        showToast('Error deleting style', 'error');
        console.error('Error deleting style:', error);
    }
}

// Modal functions
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('styleModal');
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
    currentEditingId = null;
}

function closeDeleteModal() {
    const modal = document.getElementById('deleteModal');
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
    deleteStyleId = null;
}

// Refresh data
async function refreshData() {
    await loadInitialData();
    showToast('Data refreshed', 'success');
}

// Show loading spinner
function showLoading(show) {
    const spinner = document.getElementById('loadingSpinner');
    const table = document.querySelector('.table-container');
    
    if (show) {
        spinner.classList.add('show');
        table.style.opacity = '0.5';
    } else {
        spinner.classList.remove('show');
        table.style.opacity = '1';
    }
}

// Show toast notification
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
    
    // Remove on click
    toast.addEventListener('click', () => {
        toast.remove();
    });
}

// Utility functions
function truncateText(text, length) {
    return text.length > length ? text.substring(0, length) + '...' : text;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function getCategoryIcon(category) {
    const icons = {
        'objects': '🎨',
        'female': '👩',
        'male': '👨',
        'kid': '👶',
        'twez': '🧒',
        'teen': '🧑'
    };
    return icons[category] || '📁';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        if (event.target.id === 'styleModal') {
            closeModal();
        } else if (event.target.id === 'deleteModal') {
            closeDeleteModal();
        }
    }
});

// Close modals with Escape key and add health check shortcut
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
        closeDeleteModal();
    }
    
    // Health check shortcut: Ctrl/Cmd + H
    if ((event.ctrlKey || event.metaKey) && event.key === 'h') {
        event.preventDefault();
        checkServerHealth();
    }
});

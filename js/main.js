// Minecraft Version History Wiki - Main JS

// Simple markdown parser (basic support)
function parseMarkdown(md) {
    let html = md
        // Headers
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        // Bold
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        // Italic
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        // Images
        .replace(/!\[(.*?)\]\((.*?)\)/gim, '<img alt="$1" src="$2">')
        // Links
        .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2">$1</a>')
        // Unordered lists
        .replace(/^\- (.*$)/gim, '<li>$1</li>')
        // Line breaks
        .replace(/\n\n/gim, '</p><p>')
        // Wrap in paragraphs
        .replace(/^(?!<[hulo])/gim, '');
    
    // Wrap loose li elements in ul
    html = html.replace(/(<li>.*<\/li>)/gis, '<ul>$1</ul>');
    // Clean up multiple ul tags
    html = html.replace(/<\/ul>\s*<ul>/gim, '');
    
    return '<p>' + html + '</p>';
}

// Get URL parameter
function getUrlParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Load versions data
async function loadVersionsData() {
    try {
        const response = await fetch('data/versions.json');
        if (!response.ok) throw new Error('Failed to load versions');
        return await response.json();
    } catch (error) {
        console.error('Error loading versions:', error);
        return { categories: [] };
    }
}

// Find version across all categories
function findVersion(data, id) {
    for (const category of data.categories) {
        const version = category.versions.find(v => v.id === id);
        if (version) return version;
    }
    return null;
}

// Homepage: Load version list by categories
async function loadVersionList() {
    const listContainer = document.getElementById('categories-list');
    if (!listContainer) return;

    const data = await loadVersionsData();
    
    if (!data.categories || data.categories.length === 0) {
        listContainer.innerHTML = '<p class="no-versions">No categories available yet.</p>';
        return;
    }

    let html = '';
    for (const category of data.categories) {
        html += `<div class="category-section">`;
        html += `<h3 class="category-title">${category.name}</h3>`;
        
        if (category.versions.length === 0) {
            html += `<p class="no-versions">No versions yet.</p>`;
        } else {
            html += `<div class="version-grid">`;
            for (const version of category.versions) {
                html += `<a href="version.html?v=${version.id}" class="version-item">${version.id}</a>`;
            }
            html += `</div>`;
        }
        html += `</div>`;
    }

    listContainer.innerHTML = html;
}

// Version page: Load version content
async function loadVersionContent() {
    const contentContainer = document.getElementById('version-content');
    if (!contentContainer) return;

    const versionId = getUrlParam('v');
    if (!versionId) {
        contentContainer.innerHTML = '<p>No version specified. <a href="index.html">Go back home</a></p>';
        return;
    }

    // Load versions data for navigation
    const data = await loadVersionsData();
    const versionInfo = findVersion(data, versionId);

    if (!versionInfo) {
        contentContainer.innerHTML = '<p>Version not found. <a href="index.html">Go back home</a></p>';
        return;
    }

    // Update navigation
    updateNavigation(versionInfo);

    // Update page title
    document.title = `${versionId} - Minecraft Version History Wiki`;
    document.getElementById('current-version').textContent = versionId;

    // Load markdown content
    try {
        const response = await fetch(`versions/${versionId}.md`);
        if (!response.ok) throw new Error('Version file not found');
        const markdown = await response.text();
        contentContainer.innerHTML = parseMarkdown(markdown);
    } catch (error) {
        contentContainer.innerHTML = `<p>Content for version ${versionId} not available yet.</p>`;
    }
}

// Update navigation buttons
function updateNavigation(versionInfo) {
    const prevBtn = document.getElementById('prev-version');
    const nextBtn = document.getElementById('next-version');
    const prevBtnBottom = document.getElementById('prev-version-bottom');
    const nextBtnBottom = document.getElementById('next-version-bottom');

    // Previous button
    if (versionInfo.previous === null) {
        // No previous version exists (this is the first)
        prevBtn.classList.add('disabled');
        prevBtn.textContent = '← None';
        prevBtnBottom.classList.add('disabled');
        prevBtnBottom.textContent = '← None';
    } else if (versionInfo.previous === 'unknown') {
        // Previous version might exist but unknown
        prevBtn.classList.add('disabled');
        prevBtn.textContent = '← Unknown';
        prevBtnBottom.classList.add('disabled');
        prevBtnBottom.textContent = '← Unknown';
    } else {
        // Known previous version
        prevBtn.href = `version.html?v=${versionInfo.previous}`;
        prevBtn.textContent = `← ${versionInfo.previous}`;
        prevBtnBottom.href = `version.html?v=${versionInfo.previous}`;
        prevBtnBottom.textContent = `← ${versionInfo.previous}`;
    }

    // Next button
    if (versionInfo.next === null) {
        // No next version exists (this is the last)
        nextBtn.classList.add('disabled');
        nextBtn.textContent = 'None →';
        nextBtnBottom.classList.add('disabled');
        nextBtnBottom.textContent = 'None →';
    } else if (versionInfo.next === 'unknown') {
        // Next version might exist but unknown
        nextBtn.classList.add('disabled');
        nextBtn.textContent = 'Unknown →';
        nextBtnBottom.classList.add('disabled');
        nextBtnBottom.textContent = 'Unknown →';
    } else {
        // Known next version
        nextBtn.href = `version.html?v=${versionInfo.next}`;
        nextBtn.textContent = `${versionInfo.next} →`;
        nextBtnBottom.href = `version.html?v=${versionInfo.next}`;
        nextBtnBottom.textContent = `${versionInfo.next} →`;
    }
}

// Initialize based on current page
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('categories-list')) {
        loadVersionList();
    }
    if (document.getElementById('version-content')) {
        loadVersionContent();
    }
});

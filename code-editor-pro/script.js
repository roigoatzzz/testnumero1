document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');
    const themeSelect = document.getElementById('theme-select');
    const fontSelect = document.getElementById('font-select');
    const fontSizeInput = document.getElementById('font-size');
    const fontSizeValue = document.getElementById('font-size-value');
    const zoomLevelInput = document.getElementById('zoom-level');
    const zoomValue = document.getElementById('zoom-value');
    const languageSelect = document.getElementById('language-select');
    const refreshPreviewBtn = document.getElementById('refresh-preview');
    const previewFrame = document.getElementById('preview-frame');
    const htmlCode = document.getElementById('html-code');
    const cssCode = document.getElementById('css-code');
    const jsCode = document.getElementById('js-code');
    const fileItems = document.querySelectorAll('.file-item');
    const tabs = document.querySelectorAll('.tab');
    const newFileBtn = document.getElementById('new-file-btn');
    const newFileModal = document.getElementById('new-file-modal');
    const cancelNewFile = document.getElementById('cancel-new-file');
    const createFileBtn = document.getElementById('create-file');
    const newFileName = document.getElementById('new-file-name');
    const newFileType = document.getElementById('new-file-type');
    const saveBtn = document.getElementById('save-btn');
    const exportBtn = document.getElementById('export-btn');

    // Store file contents
    const fileContents = {
        'index.html': htmlCode.value,
        'styles.css': cssCode.value,
        'script.js': jsCode.value
    };

    // Initialize settings from localStorage if available
    loadSettings();

    // Update font size value display
    fontSizeValue.textContent = `${fontSizeInput.value}px`;

    // Update zoom level value display
    zoomValue.textContent = `${zoomLevelInput.value}%`;

    // Event listeners for settings
    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('active');
    });

    closeSettings.addEventListener('click', () => {
        settingsModal.classList.remove('active');
        saveSettings();
        applySettings();
    });

    themeSelect.addEventListener('change', applySettings);
    fontSelect.addEventListener('change', applySettings);
    fontSizeInput.addEventListener('input', () => {
        fontSizeValue.textContent = `${fontSizeInput.value}px`;
        applySettings();
    });

    zoomLevelInput.addEventListener('input', () => {
        zoomValue.textContent = `${zoomLevelInput.value}%`;
        applySettings();
    });

    // Refresh preview
    refreshPreviewBtn.addEventListener('click', updatePreview);

    // Update preview when code changes
    [htmlCode, cssCode, jsCode].forEach(editor => {
        editor.addEventListener('input', updatePreview);
    });

    // Tab switching functionality
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Save current content before switching
            saveCurrentContent();
            
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');

            // Hide all editors
            document.querySelectorAll('.editor').forEach(editor => {
                editor.classList.add('hidden');
            });

            // Show corresponding editor
            const fileName = tab.getAttribute('data-tab');
            const editorId = getEditorIdForFile(fileName);
            document.getElementById(editorId).classList.remove('hidden');
            
            // Load content for the selected file
            loadFileContent(fileName);
        });
    });

    // File switching functionality
    fileItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all items
            fileItems.forEach(i => i.classList.remove('active'));
            // Add active class to clicked item
            item.classList.add('active');

            // Switch to corresponding tab
            const fileName = item.getAttribute('data-file');
            tabs.forEach(tab => {
                if(tab.getAttribute('data-tab') === fileName) {
                    // Trigger click event to switch editor
                    tab.click();
                }
            });
        });
    });

    // New file modal
    newFileBtn.addEventListener('click', () => {
        newFileModal.classList.add('active');
    });

    cancelNewFile.addEventListener('click', () => {
        newFileModal.classList.remove('active');
        newFileName.value = '';
    });

    createFileBtn.addEventListener('click', createNewFile);

    // Save button
    saveBtn.addEventListener('click', saveProject);

    // Export button
    exportBtn.addEventListener('click', exportProject);

    // Initial preview update
    updatePreview();

    // Apply settings function
    function applySettings() {
        const theme = themeSelect.value;
        const fontFamily = fontSelect.value;
        const fontSize = fontSizeInput.value;
        const zoomLevel = zoomLevelInput.value / 100;

        // Apply theme
        document.body.setAttribute('data-theme', theme);

        // Apply font settings to body and textareas
        document.body.style.setProperty('--font-family', fontFamily);
        document.body.style.setProperty('--font-size', `${fontSize}px`);

        // Apply zoom level to main container
        const container = document.querySelector('.container');
        container.style.transform = `scale(${zoomLevel})`;
        container.style.transformOrigin = 'top left';
        
        // Also update the textarea font sizes
        const textareas = document.querySelectorAll('textarea');
        textareas.forEach(textarea => {
            textarea.style.fontSize = `${fontSize}px`;
        });
    }

    // Update preview function
    function updatePreview() {
        const html = htmlCode.value;
        const css = cssCode.value;
        const js = jsCode.value;

        // Combine HTML, CSS and JS into a single page
        const fullPage = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>${css}</style>
            </head>
            <body>
                ${html}
                <script>${js}</script>
            </body>
            </html>
        `;

        // Update the iframe source
        previewFrame.srcdoc = fullPage;
    }

    // Save settings to localStorage
    function saveSettings() {
        const settings = {
            theme: themeSelect.value,
            font: fontSelect.value,
            fontSize: fontSizeInput.value,
            zoomLevel: zoomLevelInput.value,
            language: languageSelect.value
        };

        localStorage.setItem('codeEditorSettings', JSON.stringify(settings));
    }

    // Load settings from localStorage
    function loadSettings() {
        const savedSettings = localStorage.getItem('codeEditorSettings');

        if(savedSettings) {
            const settings = JSON.parse(savedSettings);

            if(settings.theme) themeSelect.value = settings.theme;
            if(settings.font) fontSelect.value = settings.font;
            if(settings.fontSize) {
                fontSizeInput.value = settings.fontSize;
                fontSizeValue.textContent = `${settings.fontSize}px`;
            }
            if(settings.zoomLevel) {
                zoomLevelInput.value = settings.zoomLevel;
                zoomValue.textContent = `${settings.zoomLevel}%`;
            }
            if(settings.language) languageSelect.value = settings.language;
        }
        
        // Apply loaded settings
        applySettings();
    }

    // Get editor ID based on file extension
    function getEditorIdForFile(filename) {
        if (filename.endsWith('.html')) return 'html-editor';
        if (filename.endsWith('.css')) return 'css-editor';
        if (filename.endsWith('.js')) return 'js-editor';
        return 'html-editor'; // default
    }

    // Save current content to fileContents object
    function saveCurrentContent() {
        const activeTab = document.querySelector('.tab.active');
        if (activeTab) {
            const fileName = activeTab.getAttribute('data-tab');
            const editorId = getEditorIdForFile(fileName);
            const editor = document.getElementById(editorId).querySelector('textarea');
            
            fileContents[fileName] = editor.value;
        }
    }

    // Load content for specific file
    function loadFileContent(filename) {
        const editorId = getEditorIdForFile(filename);
        const editor = document.getElementById(editorId).querySelector('textarea');
        
        if (fileContents[filename]) {
            editor.value = fileContents[filename];
        } else {
            // Default content based on file type
            if (filename.endsWith('.html')) {
                editor.value = `<!DOCTYPE html>
<html>
<head>
    <title>${filename}</title>
    <link rel="stylesheet" href="${filename.replace('.html', '.css')}">
</head>
<body>
    <h1>${filename}</h1>
    <script src="${filename.replace('.html', '.js')}"></script>
</body>
</html>`;
            } else if (filename.endsWith('.css')) {
                editor.value = `body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f5f5f5;
}`;
            } else if (filename.endsWith('.js')) {
                editor.value = `console.log("${filename} loaded!");`;
            }
        }
    }

    // Create new file
    function createNewFile() {
        const fileName = newFileName.value.trim();
        const fileType = newFileType.value;
        
        if (!fileName) {
            showNotification('Veuillez entrer un nom de fichier', 'error');
            return;
        }
        
        // Add file extension if not present
        let fullFileName = fileName;
        if (!fileName.includes('.')) {
            const ext = fileType === 'html' ? '.html' : 
                       fileType === 'css' ? '.css' : 
                       fileType === 'js' ? '.js' : '.txt';
            fullFileName = fileName + ext;
        }
        
        // Check if file already exists
        if (fileContents[fullFileName]) {
            showNotification('Ce fichier existe déjà', 'error');
            return;
        }
        
        // Add file to fileContents
        fileContents[fullFileName] = getDefaultContent(fullFileName);
        
        // Add file to file list
        const fileList = document.getElementById('file-list');
        const newFileItem = document.createElement('li');
        newFileItem.className = 'file-item';
        newFileItem.setAttribute('data-file', fullFileName);
        newFileItem.textContent = fullFileName;
        
        newFileItem.addEventListener('click', () => {
            // Remove active class from all items
            fileItems.forEach(i => i.classList.remove('active'));
            // Add active class to clicked item
            newFileItem.classList.add('active');

            // Add tab for the file
            addTab(fullFileName);
        });
        
        fileList.appendChild(newFileItem);
        
        // Add tab for the file
        addTab(fullFileName);
        
        // Close modal and reset form
        newFileModal.classList.remove('active');
        newFileName.value = '';
        
        showNotification(`Fichier ${fullFileName} créé avec succès`, 'success');
    }

    // Add tab for a file
    function addTab(filename) {
        // Remove active class from all tabs
        tabs.forEach(t => t.classList.remove('active'));
        
        // Check if tab already exists
        const existingTab = Array.from(document.querySelectorAll('.tab')).find(
            tab => tab.getAttribute('data-tab') === filename
        );
        
        if (existingTab) {
            existingTab.classList.add('active');
        } else {
            // Create new tab
            const tabBar = document.querySelector('.tab-bar');
            const newTab = document.createElement('div');
            newTab.className = 'tab active';
            newTab.setAttribute('data-tab', filename);
            newTab.textContent = filename;
            
            newTab.addEventListener('click', () => {
                // Save current content before switching
                saveCurrentContent();
                
                // Remove active class from all tabs
                tabs.forEach(t => t.classList.remove('active'));
                // Add active class to clicked tab
                newTab.classList.add('active');

                // Hide all editors
                document.querySelectorAll('.editor').forEach(editor => {
                    editor.classList.add('hidden');
                });

                // Show corresponding editor
                const editorId = getEditorIdForFile(filename);
                document.getElementById(editorId).classList.remove('hidden');
                
                // Load content for the selected file
                loadFileContent(filename);
            });
            
            tabBar.appendChild(newTab);
        }
        
        // Load content for the selected file
        loadFileContent(filename);
    }

    // Get default content based on file type
    function getDefaultContent(filename) {
        if (filename.endsWith('.html')) {
            return `<!DOCTYPE html>
<html>
<head>
    <title>${filename}</title>
    <link rel="stylesheet" href="${filename.replace('.html', '.css')}">
</head>
<body>
    <h1>${filename}</h1>
    <script src="${filename.replace('.html', '.js')}"></script>
</body>
</html>`;
        } else if (filename.endsWith('.css')) {
            return `body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f5f5f5;
}

h1 {
    color: #333;
    text-align: center;
}`;
        } else if (filename.endsWith('.js')) {
            return `console.log("${filename} loaded!");

document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM prêt pour ${filename}");
});`;
        } else {
            return '';
        }
    }

    // Save project to localStorage
    function saveProject() {
        // Save current content
        saveCurrentContent();
        
        // Save entire project
        const projectData = {
            files: fileContents,
            settings: {
                theme: themeSelect.value,
                font: fontSelect.value,
                fontSize: fontSizeInput.value,
                zoomLevel: zoomLevelInput.value,
                language: languageSelect.value
            }
        };
        
        localStorage.setItem('codeEditorProject', JSON.stringify(projectData));
        showNotification('Projet sauvegardé avec succès', 'success');
    }

    // Export project as HTML file
    function exportProject() {
        // Save current content
        saveCurrentContent();
        
        // Get the HTML content
        const htmlContent = htmlCode.value;
        
        // Create blob and download link
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'index.html';
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Projet exporté avec succès', 'success');
    }

    // Show notification
    function showNotification(message, type) {
        // Remove any existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(note => note.remove());
        
        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Remove notification after animation completes
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
});
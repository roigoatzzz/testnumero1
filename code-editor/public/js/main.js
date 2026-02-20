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
    const refreshPreviewBtn = document.getElementById('refresh-preview');
    const previewFrame = document.getElementById('preview-frame');
    const htmlCode = document.getElementById('html-code');
    const cssCode = document.getElementById('css-code');
    const jsCode = document.getElementById('js-code');
    const fileItems = document.querySelectorAll('.file-item');
    const tabs = document.querySelectorAll('.tab');
    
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
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Hide all editors
            document.querySelectorAll('.editor').forEach(editor => {
                editor.classList.add('hidden');
            });
            
            // Show corresponding editor
            const editorId = tab.textContent.includes('html') ? 'html-editor' : 
                            tab.textContent.includes('css') ? 'css-editor' : 'js-editor';
            document.getElementById(editorId).classList.remove('hidden');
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
            const fileName = item.textContent;
            tabs.forEach(tab => {
                if(tab.textContent === fileName) {
                    // Trigger click event to switch editor
                    tab.click();
                }
            });
        });
    });
    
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
        document.querySelector('.container').style.transform = `scale(${zoomLevel})`;
        document.querySelector('.container').style.transformOrigin = 'top left';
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
            zoomLevel: zoomLevelInput.value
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
        }
    }
});
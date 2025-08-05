/**
 * Upload Manager for Document-First Tax Organizer
 * Handles file uploads, drag & drop, and file management
 */

class UploadManager {
    constructor() {
        this.uploadedFiles = [];
        this.maxFileSize = 10 * 1024 * 1024; // 10MB
        this.allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        this.allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png'];
        
        this.initializeEventListeners();
        this.loadExistingFiles();
    }

    initializeEventListeners() {
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');

        // Drag and drop events
        uploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadZone.addEventListener('drop', this.handleDrop.bind(this));
        
        // File input change
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        
        // Click to upload
        uploadZone.addEventListener('click', () => {
            fileInput.click();
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadZone').classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadZone').classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadZone').classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    processFiles(files) {
        const validFiles = files.filter(file => this.validateFile(file));
        
        if (validFiles.length === 0) {
            this.showError('No valid files selected. Please upload PDF, JPG, or PNG files.');
            return;
        }

        validFiles.forEach(file => {
            this.addFile(file);
        });

        this.updateUI();
        this.saveFilesToStorage();
    }

    validateFile(file) {
        // Check file size
        if (file.size > this.maxFileSize) {
            this.showError(`File ${file.name} is too large. Maximum size is 10MB.`);
            return false;
        }

        // Check file type
        const isValidType = this.allowedTypes.includes(file.type) || 
                           this.allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
        
        if (!isValidType) {
            this.showError(`File ${file.name} has an unsupported format. Please use PDF, JPG, or PNG files.`);
            return false;
        }

        // Check for duplicates
        const isDuplicate = this.uploadedFiles.some(existingFile => 
            existingFile.name === file.name && existingFile.size === file.size
        );

        if (isDuplicate) {
            this.showError(`File ${file.name} has already been uploaded.`);
            return false;
        }

        return true;
    }

    addFile(file) {
        const fileData = {
            id: this.generateFileId(file),
            file: file,
            name: file.name,
            size: file.size,
            type: file.type,
            status: 'pending',
            documentType: this.detectDocumentType(file.name),
            uploadTime: new Date().toISOString(),
            preview: null
        };

        this.uploadedFiles.push(fileData);
        this.generatePreview(fileData);
    }

    generateFileId(file) {
        return `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    detectDocumentType(filename) {
        const name = filename.toLowerCase();
        
        if (name.includes('w-2') || name.includes('w2')) {
            return 'w2';
        } else if (name.includes('1099')) {
            return 'form-1099';
        } else if (name.includes('1098')) {
            return 'form-1098';
        } else if (name.includes('receipt') || name.includes('medical')) {
            return 'receipt';
        } else if (name.includes('bank') || name.includes('statement')) {
            return 'bank-statement';
        } else {
            return 'unknown';
        }
    }

    generatePreview(fileData) {
        if (fileData.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                fileData.preview = e.target.result;
                this.updateFileDisplay(fileData);
            };
            reader.readAsDataURL(fileData.file);
        } else {
            // For PDFs, use a generic icon
            fileData.preview = '📄';
            this.updateFileDisplay(fileData);
        }
    }

    updateUI() {
        const fileListSection = document.getElementById('fileListSection');
        const processBtn = document.getElementById('processBtn');
        
        if (this.uploadedFiles.length > 0) {
            fileListSection.style.display = 'block';
            processBtn.disabled = false;
            this.renderFileList();
        } else {
            fileListSection.style.display = 'none';
            processBtn.disabled = true;
        }
    }

    renderFileList() {
        const fileList = document.getElementById('fileList');
        fileList.innerHTML = '';

        this.uploadedFiles.forEach(fileData => {
            const fileItem = this.createFileItem(fileData);
            fileList.appendChild(fileItem);
        });
    }

    createFileItem(fileData) {
        const fileItem = document.createElement('div');
        fileItem.className = `file-item ${fileData.status}`;
        fileItem.id = `file-${fileData.id}`;

        const formatSize = (bytes) => {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        };

        const getDocTypeLabel = (type) => {
            const labels = {
                'w2': 'W-2 Form',
                'form-1099': '1099 Form',
                'form-1098': '1098 Form',
                'receipt': 'Receipt',
                'bank-statement': 'Bank Statement',
                'unknown': 'Document'
            };
            return labels[type] || 'Document';
        };

        const getStatusBadge = (status) => {
            const badges = {
                'pending': '<span class="status-badge pending">Pending</span>',
                'processing': '<span class="status-badge processing"><span class="spinner"></span> Processing</span>',
                'success': '<span class="status-badge success">✓ Processed</span>',
                'error': '<span class="status-badge error">✗ Error</span>'
            };
            return badges[status] || badges['pending'];
        };

        fileItem.innerHTML = `
            <div class="file-info">
                <div class="file-icon">${fileData.preview || '📄'}</div>
                <div class="file-details">
                    <h4>${fileData.name} 
                        <span class="doc-type-indicator ${fileData.documentType}">
                            ${getDocTypeLabel(fileData.documentType)}
                        </span>
                    </h4>
                    <div class="file-meta">${formatSize(fileData.size)} • ${fileData.type}</div>
                </div>
            </div>
            <div class="file-status">
                ${getStatusBadge(fileData.status)}
                <button class="remove-file" onclick="uploadManager.removeFile('${fileData.id}')">
                    Remove
                </button>
            </div>
        `;

        return fileItem;
    }

    updateFileDisplay(fileData) {
        const fileElement = document.getElementById(`file-${fileData.id}`);
        if (fileElement) {
            const icon = fileElement.querySelector('.file-icon');
            if (icon && fileData.preview) {
                if (typeof fileData.preview === 'string' && fileData.preview.startsWith('data:')) {
                    icon.innerHTML = `<img src="${fileData.preview}" alt="Preview" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4px;">`;
                } else {
                    icon.textContent = fileData.preview;
                }
            }
        }
    }

    removeFile(fileId) {
        this.uploadedFiles = this.uploadedFiles.filter(file => file.id !== fileId);
        this.updateUI();
        this.saveFilesToStorage();
    }

    saveFilesToStorage() {
        const fileMetadata = this.uploadedFiles.map(fileData => ({
            id: fileData.id,
            name: fileData.name,
            size: fileData.size,
            type: fileData.type,
            status: fileData.status,
            documentType: fileData.documentType,
            uploadTime: fileData.uploadTime
        }));
        
        storage.saveUploadedFiles(fileMetadata);
    }

    loadExistingFiles() {
        const savedFiles = storage.getUploadedFiles();
        // Note: We can't restore the actual File objects, only metadata
        // In a real application, files would be uploaded to a server
        if (savedFiles.length > 0) {
            console.log(`Found ${savedFiles.length} previously uploaded files in storage`);
        }
    }

    getUploadedFiles() {
        return this.uploadedFiles;
    }

    getFileCount() {
        return this.uploadedFiles.length;
    }

    showError(message) {
        // Create a simple error notification
        const notification = document.createElement('div');
        notification.className = 'error-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #dc3545;
            color: white;
            padding: 15px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            max-width: 400px;
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Process documents - transition to analysis page
    processDocuments() {
        if (this.uploadedFiles.length === 0) {
            this.showError('Please upload at least one document before processing.');
            return;
        }

        // Save current state
        this.saveFilesToStorage();
        storage.saveProgress('processing', 0);
        
        // Show progress
        this.showProcessingUI();
        
        // Simulate processing delay then redirect
        setTimeout(() => {
            window.location.href = 'analysis.html';
        }, 2000);
    }

    showProcessingUI() {
        const progressSection = document.getElementById('progressSection');
        const mainContent = document.querySelector('.main-content');
        
        progressSection.style.display = 'block';
        
        // Animate progress bar
        let progress = 0;
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                progressText.textContent = 'Processing complete! Redirecting...';
            }
            
            progressFill.style.width = progress + '%';
            storage.saveProgress('processing', progress);
        }, 200);
    }
}

// Global functions for easy access
function addMoreFiles() {
    document.getElementById('fileInput').click();
}

function processDocuments() {
    uploadManager.processDocuments();
}

// Initialize upload manager
let uploadManager;

function initializeUploadManager() {
    uploadManager = new UploadManager();
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UploadManager;
}
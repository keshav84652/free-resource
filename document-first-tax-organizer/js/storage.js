/**
 * Storage Manager for Tax Organizer
 * Handles local storage operations and data persistence
 */

class StorageManager {
    constructor() {
        this.storageKey = 'taxOrganizerData';
        this.sessionKey = 'taxOrganizerSession';
    }

    // Save data to localStorage
    saveData(key, data) {
        try {
            const existingData = this.getData() || {};
            existingData[key] = data;
            localStorage.setItem(this.storageKey, JSON.stringify(existingData));
            return true;
        } catch (error) {
            console.error('Error saving data to localStorage:', error);
            return false;
        }
    }

    // Get data from localStorage
    getData(key = null) {
        try {
            const data = localStorage.getItem(this.storageKey);
            const parsedData = data ? JSON.parse(data) : {};
            return key ? parsedData[key] : parsedData;
        } catch (error) {
            console.error('Error reading data from localStorage:', error);
            return key ? null : {};
        }
    }

    // Save session data
    saveSession(data) {
        try {
            sessionStorage.setItem(this.sessionKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving session data:', error);
            return false;
        }
    }

    // Get session data
    getSession() {
        try {
            const data = sessionStorage.getItem(this.sessionKey);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('Error reading session data:', error);
            return {};
        }
    }

    // Clear all data
    clearData() {
        try {
            localStorage.removeItem(this.storageKey);
            sessionStorage.removeItem(this.sessionKey);
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    // Save uploaded files metadata
    saveUploadedFiles(files) {
        const fileMetadata = files.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            id: this.generateFileId(file)
        }));
        return this.saveData('uploadedFiles', fileMetadata);
    }

    // Get uploaded files metadata
    getUploadedFiles() {
        return this.getData('uploadedFiles') || [];
    }

    // Save document analysis results
    saveAnalysisResults(results) {
        return this.saveData('analysisResults', results);
    }

    // Get document analysis results
    getAnalysisResults() {
        return this.getData('analysisResults') || {};
    }

    // Save extracted tax data
    saveTaxData(taxData) {
        return this.saveData('taxData', taxData);
    }

    // Get extracted tax data
    getTaxData() {
        return this.getData('taxData') || {};
    }

    // Save user responses to gap questions
    saveUserResponses(responses) {
        return this.saveData('userResponses', responses);
    }

    // Get user responses
    getUserResponses() {
        return this.getData('userResponses') || {};
    }

    // Generate unique file ID
    generateFileId(file) {
        return `${file.name}_${file.size}_${file.lastModified}`.replace(/[^a-zA-Z0-9]/g, '_');
    }

    // Save processing progress
    saveProgress(stage, percentage = 0) {
        const progress = {
            stage,
            percentage,
            timestamp: new Date().toISOString()
        };
        return this.saveSession(progress);
    }

    // Get processing progress
    getProgress() {
        return this.getSession();
    }

    // Check if data exists
    hasData(key) {
        const data = this.getData(key);
        return data !== null && data !== undefined;
    }

    // Export all data for backup
    exportData() {
        return {
            localStorage: this.getData(),
            sessionStorage: this.getSession(),
            timestamp: new Date().toISOString()
        };
    }

    // Import data from backup
    importData(backupData) {
        try {
            if (backupData.localStorage) {
                localStorage.setItem(this.storageKey, JSON.stringify(backupData.localStorage));
            }
            if (backupData.sessionStorage) {
                sessionStorage.setItem(this.sessionKey, JSON.stringify(backupData.sessionStorage));
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}

// Global storage instance
const storage = new StorageManager();

// Utility functions for easy access
function saveData(key, data) {
    return storage.saveData(key, data);
}

function getData(key) {
    return storage.getData(key);
}

function clearAllData() {
    return storage.clearData();
}

// Auto-save session data on page unload
window.addEventListener('beforeunload', function() {
    // Save any pending session data
    const currentProgress = storage.getProgress();
    if (currentProgress.stage) {
        storage.saveProgress(currentProgress.stage, currentProgress.percentage);
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}
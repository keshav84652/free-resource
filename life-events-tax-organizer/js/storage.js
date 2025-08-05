/**
 * Storage Manager for Life Events Tax Organizer
 * Handles all data persistence and retrieval operations
 */
class StorageManager {
    constructor() {
        this.storageKey = 'lifeEventsTaxOrganizer';
        this.progressKey = 'lifeEventsTaxProgress';
        this.init();
    }

    init() {
        // Initialize storage if not exists
        if (!this.getData()) {
            this.saveData({
                selectedLifeEvents: [],
                questionResponses: {},
                documentUploads: {},
                journeyProgress: {},
                sessionStartTime: Date.now(),
                lastUpdateTime: Date.now()
            });
        }
    }

    // Core storage operations
    getData(key = null) {
        try {
            const data = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
            return key ? data[key] : data;
        } catch (error) {
            console.error('Error reading from storage:', error);
            return key ? null : {};
        }
    }

    saveData(key, value = null) {
        try {
            let data = this.getData();
            
            if (typeof key === 'object' && value === null) {
                // If key is an object, replace entire data
                data = { ...data, ...key };
            } else {
                // If key is a string, update specific field
                data[key] = value;
            }
            
            data.lastUpdateTime = Date.now();
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving to storage:', error);
            return false;
        }
    }

    // Life events operations
    getSelectedLifeEvents() {
        return this.getData('selectedLifeEvents') || [];
    }

    saveSelectedLifeEvents(events) {
        return this.saveData('selectedLifeEvents', events);
    }

    addLifeEvent(eventId) {
        const events = this.getSelectedLifeEvents();
        if (!events.includes(eventId)) {
            events.push(eventId);
            this.saveSelectedLifeEvents(events);
        }
    }

    removeLifeEvent(eventId) {
        const events = this.getSelectedLifeEvents();
        const filtered = events.filter(id => id !== eventId);
        this.saveSelectedLifeEvents(filtered);
    }

    // Question responses
    getQuestionResponses() {
        return this.getData('questionResponses') || {};
    }

    saveQuestionResponse(questionId, response) {
        const responses = this.getQuestionResponses();
        responses[questionId] = {
            answer: response,
            timestamp: Date.now()
        };
        return this.saveData('questionResponses', responses);
    }

    getQuestionResponse(questionId) {
        const responses = this.getQuestionResponses();
        return responses[questionId] || null;
    }

    // Document uploads
    getDocumentUploads() {
        return this.getData('documentUploads') || {};
    }

    saveDocumentUpload(eventId, documentData) {
        const uploads = this.getDocumentUploads();
        if (!uploads[eventId]) {
            uploads[eventId] = [];
        }
        uploads[eventId].push({
            ...documentData,
            uploadTime: Date.now()
        });
        return this.saveData('documentUploads', uploads);
    }

    getDocumentsForEvent(eventId) {
        const uploads = this.getDocumentUploads();
        return uploads[eventId] || [];
    }

    // Journey progress tracking
    getJourneyProgress() {
        return this.getData('journeyProgress') || {};
    }

    saveJourneyProgress(eventId, progress) {
        const journeyProgress = this.getJourneyProgress();
        journeyProgress[eventId] = {
            ...progress,
            lastUpdated: Date.now()
        };
        return this.saveData('journeyProgress', journeyProgress);
    }

    getEventProgress(eventId) {
        const progress = this.getJourneyProgress();
        return progress[eventId] || null;
    }

    // Progress percentage calculation
    calculateOverallProgress() {
        const selectedEvents = this.getSelectedLifeEvents();
        const journeyProgress = this.getJourneyProgress();
        
        if (selectedEvents.length === 0) return 0;
        
        let totalProgress = 0;
        selectedEvents.forEach(eventId => {
            const eventProgress = journeyProgress[eventId];
            if (eventProgress) {
                totalProgress += eventProgress.completionPercentage || 0;
            }
        });
        
        return Math.round(totalProgress / selectedEvents.length);
    }

    // Session management
    getSessionInfo() {
        const data = this.getData();
        return {
            startTime: data.sessionStartTime,
            lastUpdate: data.lastUpdateTime,
            duration: Date.now() - (data.sessionStartTime || Date.now())
        };
    }

    // Export all data
    exportAllData() {
        const data = this.getData();
        return {
            ...data,
            exportTime: Date.now(),
            version: '1.0'
        };
    }

    // Clear all data
    clearAllData() {
        try {
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(this.progressKey);
            this.init();
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }

    // Backup and restore
    createBackup() {
        const data = this.exportAllData();
        return JSON.stringify(data);
    }

    restoreFromBackup(backupData) {
        try {
            const data = JSON.parse(backupData);
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error restoring from backup:', error);
            return false;
        }
    }

    // Data validation
    validateData() {
        const data = this.getData();
        const requiredFields = ['selectedLifeEvents', 'questionResponses', 'documentUploads', 'journeyProgress'];
        
        for (const field of requiredFields) {
            if (!data.hasOwnProperty(field)) {
                console.warn(`Missing required field: ${field}`);
                return false;
            }
        }
        
        return true;
    }

    // Statistics
    getStatistics() {
        const data = this.getData();
        const sessionInfo = this.getSessionInfo();
        
        return {
            selectedEventsCount: (data.selectedLifeEvents || []).length,
            questionsAnswered: Object.keys(data.questionResponses || {}).length,
            documentsUploaded: Object.values(data.documentUploads || {}).reduce((total, docs) => total + docs.length, 0),
            overallProgress: this.calculateOverallProgress(),
            sessionDuration: sessionInfo.duration,
            lastActivity: sessionInfo.lastUpdate
        };
    }
}

// Global storage instance
const storage = new StorageManager();
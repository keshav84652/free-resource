/**
 * Life Events Manager
 * Manages life events selection, progression, and user interactions
 */
class LifeEventsManager {
    constructor() {
        this.selectedEvents = [];
        this.eventProgress = {};
        this.questionResponses = {};
        this.documentUploads = {};
        this.init();
    }

    init() {
        // Load existing data from storage
        this.loadFromStorage();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Initialize analytics
        this.analytics = {
            sessionStart: Date.now(),
            eventsViewed: [],
            eventsSelected: [],
            questionsAnswered: 0,
            documentsUploaded: 0
        };
    }

    loadFromStorage() {
        this.selectedEvents = storage.getSelectedLifeEvents();
        this.questionResponses = storage.getQuestionResponses();
        this.documentUploads = storage.getDocumentUploads();
        this.eventProgress = storage.getJourneyProgress();
    }

    setupEventListeners() {
        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            this.handleNavigation(e.state);
        });

        // Handle beforeunload to save progress
        window.addEventListener('beforeunload', () => {
            this.saveProgress();
        });

        // Handle visibility change to save progress
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveProgress();
            }
        });
    }

    // Event data access methods
    getEventCategories() {
        return getEventCategories();
    }

    getEventById(eventId) {
        return getEventById(eventId);
    }

    getEventByTitle(title) {
        return getEventByTitle(title);
    }

    getCommonEvents() {
        return getCommonEvents();
    }

    getRelatedEvents(eventId) {
        return getRelatedEvents(eventId);
    }

    getAllEventIds() {
        return getAllEventIds();
    }

    // Event selection methods
    selectEvent(eventId) {
        if (!this.selectedEvents.includes(eventId)) {
            this.selectedEvents.push(eventId);
            this.analytics.eventsSelected.push({
                eventId,
                timestamp: Date.now()
            });
            this.saveToStorage();
            this.triggerEventSelectAnimation(eventId);
            return true;
        }
        return false;
    }

    deselectEvent(eventId) {
        const index = this.selectedEvents.indexOf(eventId);
        if (index > -1) {
            this.selectedEvents.splice(index, 1);
            // Remove related progress and responses
            delete this.eventProgress[eventId];
            this.removeEventResponses(eventId);
            this.saveToStorage();
            this.triggerEventDeselectAnimation(eventId);
            return true;
        }
        return false;
    }

    isEventSelected(eventId) {
        return this.selectedEvents.includes(eventId);
    }

    getSelectedEvents() {
        return this.selectedEvents.map(id => this.getEventById(id)).filter(Boolean);
    }

    getSelectedEventIds() {
        return [...this.selectedEvents];
    }

    // Event progress methods
    getEventProgress(eventId) {
        return this.eventProgress[eventId] || {
            completionPercentage: 0,
            questionsAnswered: 0,
            documentsUploaded: 0,
            lastUpdated: Date.now()
        };
    }

    updateEventProgress(eventId, progress) {
        this.eventProgress[eventId] = {
            ...this.getEventProgress(eventId),
            ...progress,
            lastUpdated: Date.now()
        };
        storage.saveJourneyProgress(eventId, this.eventProgress[eventId]);
    }

    calculateEventCompletion(eventId) {
        const event = this.getEventById(eventId);
        if (!event) return 0;

        const responses = this.getEventResponses(eventId);
        const totalQuestions = event.questions ? event.questions.length : 0;
        const answeredQuestions = Object.keys(responses).length;
        
        const baseCompletion = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 100;
        
        // Bonus for document uploads
        const documentsUploaded = this.getDocumentsForEvent(eventId).length;
        const documentBonus = Math.min(documentsUploaded * 5, 20); // Max 20% bonus
        
        return Math.min(baseCompletion + documentBonus, 100);
    }

    // Question and response methods
    getEventResponses(eventId) {
        const allResponses = this.questionResponses;
        const eventResponses = {};
        
        for (const [questionId, response] of Object.entries(allResponses)) {
            if (questionId.startsWith(eventId + '_')) {
                eventResponses[questionId] = response;
            }
        }
        
        return eventResponses;
    }

    saveQuestionResponse(eventId, questionId, response) {
        const fullQuestionId = `${eventId}_${questionId}`;
        this.questionResponses[fullQuestionId] = response;
        storage.saveQuestionResponse(fullQuestionId, response);
        
        // Update event progress
        const completion = this.calculateEventCompletion(eventId);
        this.updateEventProgress(eventId, {
            completionPercentage: completion,
            questionsAnswered: Object.keys(this.getEventResponses(eventId)).length
        });
        
        this.analytics.questionsAnswered++;
        return true;
    }

    getQuestionResponse(eventId, questionId) {
        const fullQuestionId = `${eventId}_${questionId}`;
        return this.questionResponses[fullQuestionId] || null;
    }

    removeEventResponses(eventId) {
        const keysToRemove = Object.keys(this.questionResponses).filter(key => 
            key.startsWith(eventId + '_')
        );
        
        keysToRemove.forEach(key => {
            delete this.questionResponses[key];
        });
        
        this.saveToStorage();
    }

    // Document upload methods
    uploadDocument(eventId, file, metadata = {}) {
        const documentData = {
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            uploadTime: Date.now(),
            metadata: metadata
        };
        
        if (!this.documentUploads[eventId]) {
            this.documentUploads[eventId] = [];
        }
        
        this.documentUploads[eventId].push(documentData);
        storage.saveDocumentUpload(eventId, documentData);
        
        // Update event progress
        const completion = this.calculateEventCompletion(eventId);
        this.updateEventProgress(eventId, {
            completionPercentage: completion,
            documentsUploaded: this.documentUploads[eventId].length
        });
        
        this.analytics.documentsUploaded++;
        return documentData;
    }

    getDocumentsForEvent(eventId) {
        return this.documentUploads[eventId] || [];
    }

    getAllDocuments() {
        return this.documentUploads;
    }

    // Progress calculation methods
    calculateOverallProgress() {
        if (this.selectedEvents.length === 0) return 0;
        
        let totalProgress = 0;
        this.selectedEvents.forEach(eventId => {
            const progress = this.getEventProgress(eventId);
            totalProgress += progress.completionPercentage || 0;
        });
        
        return Math.round(totalProgress / this.selectedEvents.length);
    }

    getProgressSummary() {
        const selectedEvents = this.getSelectedEvents();
        const totalQuestions = selectedEvents.reduce((sum, event) => 
            sum + (event.questions ? event.questions.length : 0), 0
        );
        const answeredQuestions = Object.keys(this.questionResponses).length;
        const uploadedDocuments = Object.values(this.documentUploads).reduce((sum, docs) => 
            sum + docs.length, 0
        );
        
        return {
            eventsSelected: this.selectedEvents.length,
            overallProgress: this.calculateOverallProgress(),
            totalQuestions,
            answeredQuestions,
            uploadedDocuments,
            estimatedTimeRemaining: this.calculateEstimatedTime()
        };
    }

    calculateEstimatedTime() {
        const selectedEvents = this.getSelectedEvents();
        const totalQuestions = selectedEvents.reduce((sum, event) => 
            sum + (event.questions ? event.questions.length : 0), 0
        );
        const answeredQuestions = Object.keys(this.questionResponses).length;
        const remainingQuestions = totalQuestions - answeredQuestions;
        
        // Estimate 45 seconds per question
        const estimatedMinutes = Math.ceil(remainingQuestions * 0.75);
        return Math.max(estimatedMinutes, 2); // Minimum 2 minutes
    }

    // Event suggestions and recommendations
    getSuggestedEvents() {
        const suggestions = [];
        
        // Get suggestions based on selected events
        this.selectedEvents.forEach(eventId => {
            const relatedEvents = this.getRelatedEvents(eventId);
            relatedEvents.forEach(relatedId => {
                if (!this.selectedEvents.includes(relatedId)) {
                    suggestions.push({
                        eventId: relatedId,
                        reason: `Related to ${this.getEventById(eventId).title}`,
                        confidence: 0.8
                    });
                }
            });
        });
        
        // Remove duplicates and sort by confidence
        const uniqueSuggestions = suggestions.filter((suggestion, index, self) => 
            index === self.findIndex(s => s.eventId === suggestion.eventId)
        ).sort((a, b) => b.confidence - a.confidence);
        
        return uniqueSuggestions.slice(0, 3); // Top 3 suggestions
    }

    // Smart event selection helpers
    selectCommonEvents() {
        const commonEvents = this.getCommonEvents();
        let added = 0;
        
        commonEvents.forEach(eventId => {
            if (this.selectEvent(eventId)) {
                added++;
            }
        });
        
        return added;
    }

    clearAllEvents() {
        this.selectedEvents = [];
        this.eventProgress = {};
        this.questionResponses = {};
        this.documentUploads = {};
        this.saveToStorage();
        return true;
    }

    // Animation triggers
    triggerEventSelectAnimation(eventId) {
        const eventCard = document.querySelector(`[data-event-id="${eventId}"]`);
        if (eventCard) {
            eventCard.classList.add('selected');
            // Trigger selection animation
            const indicator = eventCard.querySelector('.selection-indicator');
            if (indicator) {
                indicator.style.opacity = '1';
                indicator.style.transform = 'scale(1)';
            }
        }
    }

    triggerEventDeselectAnimation(eventId) {
        const eventCard = document.querySelector(`[data-event-id="${eventId}"]`);
        if (eventCard) {
            eventCard.classList.remove('selected');
            // Trigger deselection animation
            const indicator = eventCard.querySelector('.selection-indicator');
            if (indicator) {
                indicator.style.opacity = '0';
                indicator.style.transform = 'scale(0)';
            }
        }
    }

    // Journey navigation
    startJourney() {
        if (this.selectedEvents.length === 0) {
            throw new Error('No events selected');
        }
        
        this.saveProgress();
        return {
            nextPage: 'journey.html',
            selectedEvents: this.getSelectedEvents(),
            progressSummary: this.getProgressSummary()
        };
    }

    // Storage methods
    saveToStorage() {
        storage.saveSelectedLifeEvents(this.selectedEvents);
        // Other data is saved individually through specific methods
    }

    saveProgress() {
        this.saveToStorage();
        // Save progress summary
        storage.saveData('sessionProgress', {
            selectedEvents: this.selectedEvents,
            overallProgress: this.calculateOverallProgress(),
            lastSaved: Date.now()
        });
    }

    // Analytics and reporting
    getAnalytics() {
        return {
            ...this.analytics,
            sessionDuration: Date.now() - this.analytics.sessionStart,
            progressSummary: this.getProgressSummary()
        };
    }

    // Utility methods
    handleNavigation(state) {
        if (state && state.selectedEvents) {
            this.selectedEvents = state.selectedEvents;
            this.saveToStorage();
        }
    }

    validateEventSelection() {
        // Remove any invalid event IDs
        const validEventIds = this.getAllEventIds();
        this.selectedEvents = this.selectedEvents.filter(id => 
            validEventIds.includes(id)
        );
        
        if (this.selectedEvents.length === 0) {
            return false;
        }
        
        return true;
    }

    // Export methods
    exportData() {
        return {
            selectedEvents: this.selectedEvents,
            eventProgress: this.eventProgress,
            questionResponses: this.questionResponses,
            documentUploads: this.documentUploads,
            analytics: this.getAnalytics(),
            exportTime: Date.now()
        };
    }

    // Debug methods
    debug() {
        console.log('Life Events Manager Debug Info:');
        console.log('Selected Events:', this.selectedEvents);
        console.log('Event Progress:', this.eventProgress);
        console.log('Question Responses:', this.questionResponses);
        console.log('Document Uploads:', this.documentUploads);
        console.log('Progress Summary:', this.getProgressSummary());
        console.log('Analytics:', this.getAnalytics());
    }
}
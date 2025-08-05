/**
 * Gap Detector for Tax Organizer
 * Identifies missing information and generates targeted questions
 */

class GapDetector {
    constructor() {
        this.expectedForms = {};
        this.detectedGaps = {};
        this.questionPriority = {};
        this.initializeExpectedForms();
    }

    initializeExpectedForms() {
        // Define typical form combinations and expectations
        this.expectedForms = {
            employment: {
                primary: ['w2'],
                optional: ['1099_nec', '1099_g'], // unemployment, contractor work
                indicators: ['wages', 'salary', 'employment']
            },
            investment: {
                primary: ['1099_int', '1099_div'],
                optional: ['1099_b'], // investment sales
                indicators: ['interest', 'dividends', 'investments', 'brokerage']
            },
            homeownership: {
                primary: ['1098'],
                optional: [],
                indicators: ['mortgage', 'home', 'property tax']
            },
            education: {
                primary: ['1098_t'],
                optional: [],
                indicators: ['tuition', 'college', 'education', 'student']
            },
            retirement: {
                primary: ['1099_r'],
                optional: [],
                indicators: ['retirement', 'pension', '401k', 'ira']
            },
            selfEmployment: {
                primary: ['1099_nec'],
                optional: [],
                indicators: ['contractor', 'freelance', 'business', 'self-employed']
            }
        };
    }

    // Main gap detection function
    analyzeGaps(analysisResults, priorYearData = {}) {
        this.detectedGaps = {
            missingForms: [],
            incompleteData: [],
            priorYearDiscrepancies: [],
            potentialMissedItems: [],
            validationErrors: []
        };

        // Analyze missing forms
        this.detectMissingForms(analysisResults);
        
        // Analyze incomplete data
        this.detectIncompleteData(analysisResults);
        
        // Compare with prior year if available
        if (Object.keys(priorYearData).length > 0) {
            this.detectPriorYearDiscrepancies(analysisResults, priorYearData);
        }
        
        // Detect potential missed items
        this.detectPotentialMissedItems(analysisResults);
        
        // Generate question priorities
        this.generateQuestionPriorities();
        
        return this.detectedGaps;
    }

    // Detect missing expected forms
    detectMissingForms(analysisResults) {
        const detectedFormTypes = analysisResults.detectedForms || [];
        
        // Check for common missing combinations
        const hasW2 = detectedFormTypes.includes('w2');
        const hasInterest = detectedFormTypes.includes('1099_int');
        const hasDividends = detectedFormTypes.includes('1099_div');
        const hasMortgage = detectedFormTypes.includes('1098');
        const hasEducation = detectedFormTypes.includes('1098_t');
        
        // High earners often have investment income
        const highIncomeThreshold = 75000;
        const totalWages = this.calculateTotalWages(analysisResults.extractedData);
        
        if (hasW2 && totalWages > highIncomeThreshold) {
            if (!hasInterest && !hasDividends) {
                this.detectedGaps.missingForms.push({
                    type: 'investment_income',
                    severity: 'medium',
                    message: 'High earners often have investment income. Do you have any interest or dividend income?',
                    suggestedForms: ['1099-INT', '1099-DIV'],
                    category: 'investment'
                });
            }
        }
        
        // If someone has significant income but no mortgage interest
        if (hasW2 && totalWages > 50000 && !hasMortgage) {
            this.detectedGaps.missingForms.push({
                type: 'mortgage_interest',
                severity: 'low',
                message: 'Do you own a home? We didn\'t find any mortgage interest documents.',
                suggestedForms: ['1098'],
                category: 'homeownership'
            });
        }
        
        // Check for education expenses in typical age ranges or if keywords found
        if (hasW2 && !hasEducation) {
            this.detectedGaps.potentialMissedItems.push({
                type: 'education_expenses',
                severity: 'low',
                message: 'Did you or a dependent pay for higher education in 2024?',
                suggestedForms: ['1098-T'],
                category: 'education'
            });
        }
    }

    // Detect incomplete data in processed forms
    detectIncompleteData(analysisResults) {
        const extractedData = analysisResults.extractedData || {};
        
        for (const [formType, forms] of Object.entries(extractedData)) {
            forms.forEach(form => {
                if (form.confidence < 0.8) {
                    this.detectedGaps.incompleteData.push({
                        type: 'low_confidence',
                        formType: formType,
                        fileName: form.fileName,
                        confidence: form.confidence,
                        severity: 'high',
                        message: `Some data from ${form.fileName} may be incomplete or unclear.`,
                        category: 'validation'
                    });
                }
                
                // Check for missing required fields
                const missingRequired = this.checkMissingRequiredFields(formType, form.data);
                if (missingRequired.length > 0) {
                    this.detectedGaps.incompleteData.push({
                        type: 'missing_required_fields',
                        formType: formType,
                        fileName: form.fileName,
                        missingFields: missingRequired,
                        severity: 'high',
                        message: `Required information is missing from ${form.fileName}.`,
                        category: 'validation'
                    });
                }
            });
        }
    }

    // Compare with prior year data
    detectPriorYearDiscrepancies(analysisResults, priorYearData) {
        const currentFormTypes = analysisResults.detectedForms || [];
        const priorFormTypes = Object.keys(priorYearData);
        
        // Forms that existed last year but not this year
        const missingThisYear = priorFormTypes.filter(formType => 
            !currentFormTypes.includes(formType)
        );
        
        missingThisYear.forEach(formType => {
            this.detectedGaps.priorYearDiscrepancies.push({
                type: 'missing_prior_year_form',
                formType: formType,
                severity: 'medium',
                message: `Last year you had ${this.getFormDisplayName(formType)}. Do you still have this income/expense?`,
                category: 'prior_year_comparison'
            });
        });
        
        // New forms this year
        const newThisYear = currentFormTypes.filter(formType => 
            !priorFormTypes.includes(formType)
        );
        
        newThisYear.forEach(formType => {
            this.detectedGaps.priorYearDiscrepancies.push({
                type: 'new_this_year',
                formType: formType,
                severity: 'low',
                message: `We found new ${this.getFormDisplayName(formType)} that wasn't reported last year.`,
                category: 'prior_year_comparison'
            });
        });
        
        // Significant amount changes
        this.detectSignificantChanges(analysisResults, priorYearData);
    }

    detectSignificantChanges(analysisResults, priorYearData) {
        const currentData = analysisResults.extractedData || {};
        
        for (const [formType, forms] of Object.entries(currentData)) {
            if (priorYearData[formType]) {
                forms.forEach(currentForm => {
                    const priorForm = priorYearData[formType].find(pf => 
                        this.formsMatch(currentForm, pf)
                    );
                    
                    if (priorForm) {
                        const changes = this.detectAmountChanges(currentForm.data, priorForm.data);
                        if (changes.length > 0) {
                            this.detectedGaps.priorYearDiscrepancies.push({
                                type: 'significant_change',
                                formType: formType,
                                fileName: currentForm.fileName,
                                changes: changes,
                                severity: 'medium',
                                message: `Significant changes detected in ${currentForm.fileName} compared to last year.`,
                                category: 'prior_year_comparison'
                            });
                        }
                    }
                });
            }
        }
    }

    // Detect potential missed items based on life events or patterns
    detectPotentialMissedItems(analysisResults) {
        const extractedData = analysisResults.extractedData || {};
        
        // If has W-2, check for common deductions
        if (extractedData.w2) {
            this.detectedGaps.potentialMissedItems.push({
                type: 'charitable_contributions',
                severity: 'low',
                message: 'Did you make any charitable contributions in 2024?',
                category: 'deductions'
            });
            
            this.detectedGaps.potentialMissedItems.push({
                type: 'medical_expenses',
                severity: 'low',
                message: 'Did you have any significant medical or dental expenses?',
                category: 'deductions'
            });
        }
        
        // If has mortgage, check for related items
        if (extractedData['1098']) {
            this.detectedGaps.potentialMissedItems.push({
                type: 'property_taxes',
                severity: 'medium',
                message: 'Do you have additional property tax payments not included in your mortgage statement?',
                category: 'deductions'
            });
            
            this.detectedGaps.potentialMissedItems.push({
                type: 'home_office',
                severity: 'low',
                message: 'Do you use part of your home exclusively for business?',
                category: 'deductions'
            });
        }
        
        // If has investment income, check for related expenses
        if (extractedData['1099_int'] || extractedData['1099_div'] || extractedData['1099_b']) {
            this.detectedGaps.potentialMissedItems.push({
                type: 'investment_expenses',
                severity: 'low',
                message: 'Did you pay any investment management fees or advisory fees?',
                category: 'deductions'
            });
        }
        
        // If has self-employment income, check for business expenses
        if (extractedData['1099_nec']) {
            this.detectedGaps.potentialMissedItems.push({
                type: 'business_expenses',
                severity: 'high',
                message: 'What business expenses did you have for your self-employment income?',
                category: 'schedule_c'
            });
        }
    }

    // Generate question priorities based on detected gaps
    generateQuestionPriorities() {
        const allGaps = [
            ...this.detectedGaps.missingForms,
            ...this.detectedGaps.incompleteData,
            ...this.detectedGaps.priorYearDiscrepancies,
            ...this.detectedGaps.potentialMissedItems
        ];
        
        // Sort by severity and impact
        const severityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
        const categoryPriority = {
            'validation': 5,
            'schedule_c': 4,
            'investment': 3,
            'deductions': 2,
            'prior_year_comparison': 1
        };
        
        this.questionPriority = allGaps
            .map(gap => ({
                ...gap,
                priority: severityOrder[gap.severity] + (categoryPriority[gap.category] || 0)
            }))
            .sort((a, b) => b.priority - a.priority);
    }

    // Utility functions
    calculateTotalWages(extractedData) {
        if (!extractedData.w2) return 0;
        
        return extractedData.w2.reduce((total, w2) => {
            const wages = parseFloat(w2.data.wages || 0);
            return total + wages;
        }, 0);
    }

    checkMissingRequiredFields(formType, formData) {
        // This would check against form templates for required fields
        const requiredFields = {
            'w2': ['wages', 'federal_tax', 'employer_name'],
            '1099_int': ['interest_income', 'payer_name'],
            '1099_div': ['total_dividends', 'payer_name'],
            '1098': ['mortgage_interest', 'payer_name']
        };
        
        const required = requiredFields[formType] || [];
        return required.filter(field => !formData[field]);
    }

    formsMatch(currentForm, priorForm) {
        // Simple matching logic - in practice would be more sophisticated
        return currentForm.fileName.includes(priorForm.fileName) ||
               (currentForm.data.employer_name === priorForm.data.employer_name) ||
               (currentForm.data.payer_name === priorForm.data.payer_name);
    }

    detectAmountChanges(currentData, priorData) {
        const changes = [];
        const significantChangeThreshold = 0.25; // 25% change
        
        for (const [field, currentValue] of Object.entries(currentData)) {
            if (priorData[field] && this.isNumericField(field)) {
                const current = parseFloat(currentValue) || 0;
                const prior = parseFloat(priorData[field]) || 0;
                
                if (prior > 0) {
                    const changePercent = Math.abs(current - prior) / prior;
                    if (changePercent > significantChangeThreshold) {
                        changes.push({
                            field: field,
                            currentValue: current,
                            priorValue: prior,
                            changePercent: Math.round(changePercent * 100)
                        });
                    }
                }
            }
        }
        
        return changes;
    }

    isNumericField(fieldName) {
        const numericFields = [
            'wages', 'federal_tax', 'state_tax', 'interest_income', 'dividends',
            'mortgage_interest', 'proceeds', 'gross_distribution', 'unemployment'
        ];
        return numericFields.includes(fieldName) || 
               fieldName.includes('tax') || 
               fieldName.includes('income') || 
               fieldName.includes('wages');
    }

    getFormDisplayName(formType) {
        const names = {
            'w2': 'W-2 forms',
            '1099_int': 'interest income (1099-INT)',
            '1099_div': 'dividend income (1099-DIV)',
            '1099_b': 'investment sales (1099-B)',
            '1099_r': 'retirement distributions (1099-R)',
            '1099_g': 'government payments (1099-G)',
            '1099_nec': 'self-employment income (1099-NEC)',
            '1098': 'mortgage interest (1098)',
            '1098_t': 'education expenses (1098-T)'
        };
        return names[formType] || formType;
    }

    // Get prioritized questions for the questions page
    getPrioritizedQuestions() {
        return this.questionPriority;
    }

    // Get summary of detected gaps
    getGapSummary() {
        const total = Object.values(this.detectedGaps).reduce((sum, gaps) => sum + gaps.length, 0);
        const highPriority = this.questionPriority.filter(q => q.severity === 'high').length;
        
        return {
            totalGaps: total,
            highPriorityGaps: highPriority,
            categories: {
                missingForms: this.detectedGaps.missingForms.length,
                incompleteData: this.detectedGaps.incompleteData.length,
                priorYearDiscrepancies: this.detectedGaps.priorYearDiscrepancies.length,
                potentialMissedItems: this.detectedGaps.potentialMissedItems.length
            }
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GapDetector;
}
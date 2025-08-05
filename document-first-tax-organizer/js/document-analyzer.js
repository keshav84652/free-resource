/**
 * Document Analyzer for Tax Organizer
 * Simulates OCR and form recognition capabilities
 */

class DocumentAnalyzer {
    constructor() {
        this.formTemplates = {};
        this.analysisResults = {};
        this.loadFormTemplates();
    }

    async loadFormTemplates() {
        try {
            const response = await fetch('data/form-templates.json');
            this.formTemplates = await response.json();
        } catch (error) {
            console.error('Error loading form templates:', error);
            // Fallback to embedded templates if file load fails
            this.initializeFallbackTemplates();
        }
    }

    initializeFallbackTemplates() {
        // Minimal fallback templates
        this.formTemplates = {
            w2: {
                name: "W-2 Wage and Tax Statement",
                fields: {
                    wages: { box: "1", label: "Wages", type: "currency", required: true },
                    federal_tax: { box: "2", label: "Federal tax withheld", type: "currency", required: true }
                }
            }
        };
    }

    // Main analysis function
    async analyzeDocuments(files) {
        const results = {
            processedFiles: [],
            extractedData: {},
            detectedForms: [],
            errors: [],
            summary: {
                totalFiles: files.length,
                successfullyProcessed: 0,
                formsDetected: 0,
                dataExtracted: 0
            }
        };

        for (const fileData of files) {
            try {
                const analysisResult = await this.analyzeDocument(fileData);
                results.processedFiles.push(analysisResult);
                
                if (analysisResult.success) {
                    results.summary.successfullyProcessed++;
                    
                    if (analysisResult.formType) {
                        results.summary.formsDetected++;
                        results.detectedForms.push(analysisResult.formType);
                        
                        if (analysisResult.extractedData) {
                            results.summary.dataExtracted++;
                            this.mergeExtractedData(results.extractedData, analysisResult);
                        }
                    }
                }
            } catch (error) {
                results.errors.push({
                    file: fileData.name,
                    error: error.message
                });
            }
        }

        this.analysisResults = results;
        return results;
    }

    // Analyze individual document
    async analyzeDocument(fileData) {
        const result = {
            fileId: fileData.id,
            fileName: fileData.name,
            success: false,
            formType: null,
            confidence: 0,
            extractedData: {},
            errors: [],
            processingTime: 0
        };

        const startTime = Date.now();

        try {
            // Step 1: Detect form type
            result.formType = this.detectFormType(fileData);
            
            if (result.formType) {
                // Step 2: Extract data based on form type
                result.extractedData = await this.extractFormData(fileData, result.formType);
                result.confidence = this.calculateConfidence(result.extractedData, result.formType);
                result.success = result.confidence > 0.5;
            } else {
                // Try generic document analysis
                result.extractedData = await this.extractGenericData(fileData);
                result.confidence = 0.3; // Lower confidence for generic extraction
                result.success = Object.keys(result.extractedData).length > 0;
            }
            
        } catch (error) {
            result.errors.push(error.message);
            result.success = false;
        }

        result.processingTime = Date.now() - startTime;
        return result;
    }

    // Detect form type based on filename and content analysis
    detectFormType(fileData) {
        const filename = fileData.name.toLowerCase();
        
        // Filename-based detection
        if (filename.includes('w-2') || filename.includes('w2')) {
            return 'w2';
        } else if (filename.includes('1099-int')) {
            return '1099_int';
        } else if (filename.includes('1099-div')) {
            return '1099_div';
        } else if (filename.includes('1099-b')) {
            return '1099_b';
        } else if (filename.includes('1099-r')) {
            return '1099_r';
        } else if (filename.includes('1099-g')) {
            return '1099_g';
        } else if (filename.includes('1099-nec') || filename.includes('1099nec')) {
            return '1099_nec';
        } else if (filename.includes('1098-t')) {
            return '1098_t';
        } else if (filename.includes('1098')) {
            return '1098';
        }

        // Content-based detection would go here in a real implementation
        // For simulation, we'll use the document type hint from upload
        return this.mapDocumentTypeToForm(fileData.documentType);
    }

    mapDocumentTypeToForm(documentType) {
        const mapping = {
            'w2': 'w2',
            'form-1099': '1099_int', // Default to interest, but would need smarter detection
            'form-1098': '1098',
            'receipt': null,
            'bank-statement': null,
            'unknown': null
        };
        return mapping[documentType];
    }

    // Extract data from specific form types
    async extractFormData(fileData, formType) {
        const template = this.formTemplates[formType];
        if (!template) {
            throw new Error(`No template found for form type: ${formType}`);
        }

        // Simulate OCR extraction with realistic data
        const extractedData = this.simulateOCRExtraction(fileData, template);
        
        // Validate extracted data
        this.validateExtractedData(extractedData, template);
        
        return extractedData;
    }

    // Simulate OCR data extraction
    simulateOCRExtraction(fileData, template) {
        const data = {};
        
        // Generate realistic sample data based on form type
        for (const [fieldName, fieldConfig] of Object.entries(template.fields)) {
            if (fieldConfig.required || Math.random() > 0.3) {
                data[fieldName] = this.generateSampleFieldData(fieldName, fieldConfig);
            }
        }
        
        return data;
    }

    generateSampleFieldData(fieldName, fieldConfig) {
        switch (fieldConfig.type) {
            case 'currency':
                return this.generateSampleCurrency(fieldName);
            case 'date':
                return this.generateSampleDate();
            case 'boolean':
                return Math.random() > 0.5;
            default:
                return this.generateSampleText(fieldName);
        }
    }

    generateSampleCurrency(fieldName) {
        const ranges = {
            'wages': [30000, 150000],
            'federal_tax': [3000, 25000],
            'mortgage_interest': [2000, 20000],
            'interest_income': [10, 5000],
            'dividends': [50, 10000],
            'unemployment': [5000, 25000],
            'nonemployee_compensation': [5000, 100000]
        };
        
        const range = ranges[fieldName] || [100, 10000];
        const amount = Math.floor(Math.random() * (range[1] - range[0]) + range[0]);
        return (amount / 100).toFixed(2); // Convert to dollars with cents
    }

    generateSampleDate() {
        const year = 2024;
        const month = Math.floor(Math.random() * 12) + 1;
        const day = Math.floor(Math.random() * 28) + 1;
        return `${month.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}/${year}`;
    }

    generateSampleText(fieldName) {
        const sampleData = {
            'employer_name': ['Acme Corporation', 'Tech Solutions Inc', 'Global Industries LLC', 'Innovation Partners'],
            'payer_name': ['First National Bank', 'Investment Advisors Inc', 'Mutual Fund Company', 'Broker Services'],
            'institution_name': ['State University', 'Community College', 'Technical Institute', 'Online University'],
            'employer_ein': () => this.generateEIN(),
            'payer_tin': () => this.generateEIN(),
            'recipient_tin': () => this.generateSSN(),
            'employee_ssn': () => this.generateSSN(),
            'student_tin': () => this.generateSSN(),
            'state': ['CA', 'NY', 'TX', 'FL', 'WA'],
            'description': ['100 Shares AAPL', '50 Shares GOOGL', 'Mutual Fund Sale', 'Bond Sale'],
            'distribution_code': ['1', '2', '7', 'G'],
            'academic_period': ['Fall 2024', 'Spring 2024', 'Summer 2024']
        };
        
        const options = sampleData[fieldName];
        if (Array.isArray(options)) {
            return options[Math.floor(Math.random() * options.length)];
        } else if (typeof options === 'function') {
            return options();
        } else {
            return `Sample ${fieldName}`;
        }
    }

    generateEIN() {
        return `${Math.floor(Math.random() * 90 + 10)}-${Math.floor(Math.random() * 9000000 + 1000000)}`;
    }

    generateSSN() {
        return `***-**-${Math.floor(Math.random() * 9000 + 1000)}`;
    }

    // Extract generic data from unknown document types
    async extractGenericData(fileData) {
        // Simulate generic text/number extraction
        const data = {};
        
        if (fileData.documentType === 'receipt') {
            data.type = 'Medical Receipt';
            data.amount = this.generateSampleCurrency('medical_expense');
            data.date = this.generateSampleDate();
            data.vendor = 'Medical Provider';
        } else if (fileData.documentType === 'bank-statement') {
            data.type = 'Bank Statement';
            data.account_number = `****${Math.floor(Math.random() * 9000 + 1000)}`;
            data.statement_date = this.generateSampleDate();
            data.interest_earned = this.generateSampleCurrency('interest_income');
        }
        
        return data;
    }

    // Validate extracted data against template
    validateExtractedData(data, template) {
        const errors = [];
        
        for (const [fieldName, fieldConfig] of Object.entries(template.fields)) {
            if (fieldConfig.required && !data[fieldName]) {
                errors.push(`Required field '${fieldConfig.label}' is missing`);
            }
            
            if (data[fieldName] && fieldConfig.type === 'currency') {
                const value = parseFloat(data[fieldName]);
                if (isNaN(value) || value < 0) {
                    errors.push(`Invalid currency value for '${fieldConfig.label}'`);
                }
            }
        }
        
        if (errors.length > 0) {
            console.warn('Validation errors:', errors);
        }
        
        return errors;
    }

    // Calculate confidence score for extraction
    calculateConfidence(extractedData, formType) {
        const template = this.formTemplates[formType];
        if (!template) return 0;
        
        const totalFields = Object.keys(template.fields).length;
        const extractedFields = Object.keys(extractedData).length;
        const requiredFields = Object.values(template.fields).filter(f => f.required).length;
        const extractedRequiredFields = Object.entries(template.fields)
            .filter(([name, config]) => config.required && extractedData[name])
            .length;
        
        // Base confidence on field extraction rate
        const fieldScore = extractedFields / totalFields;
        const requiredScore = extractedRequiredFields / requiredFields;
        
        // Weight required fields more heavily
        return (fieldScore * 0.3 + requiredScore * 0.7);
    }

    // Merge extracted data into results
    mergeExtractedData(results, analysisResult) {
        const formType = analysisResult.formType;
        
        if (!results[formType]) {
            results[formType] = [];
        }
        
        results[formType].push({
            fileId: analysisResult.fileId,
            fileName: analysisResult.fileName,
            data: analysisResult.extractedData,
            confidence: analysisResult.confidence
        });
    }

    // Get analysis results
    getAnalysisResults() {
        return this.analysisResults;
    }

    // Get detected tax implications
    getTaxImplications() {
        const implications = {
            income_sources: [],
            deductions: [],
            credits: [],
            special_situations: []
        };
        
        for (const formType of this.analysisResults.detectedForms) {
            const template = this.formTemplates[formType];
            if (template && template.triggers) {
                template.triggers.forEach(trigger => {
                    switch (trigger) {
                        case 'employment_income':
                            implications.income_sources.push('W-2 Employment Income');
                            break;
                        case 'interest_income':
                            implications.income_sources.push('Interest Income');
                            break;
                        case 'dividend_income':
                            implications.income_sources.push('Dividend Income');
                            break;
                        case 'self_employment_income':
                            implications.income_sources.push('Self-Employment Income');
                            implications.special_situations.push('Schedule C Required');
                            break;
                        case 'mortgage_interest':
                            implications.deductions.push('Mortgage Interest Deduction');
                            break;
                        case 'education_expenses':
                            implications.credits.push('Education Credits');
                            break;
                        case 'retirement_distributions':
                            implications.special_situations.push('Retirement Distribution Reporting');
                            break;
                    }
                });
            }
        }
        
        return implications;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DocumentAnalyzer;
}
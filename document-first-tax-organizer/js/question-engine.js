/**
 * Question Engine for Tax Organizer
 * Generates targeted questions based on detected gaps
 */

class QuestionEngine {
    constructor() {
        this.questionTemplates = {};
        this.generatedQuestions = [];
        this.initializeQuestionTemplates();
    }

    initializeQuestionTemplates() {
        this.questionTemplates = {
            // Missing form questions
            missing_investment_income: {
                type: 'boolean',
                title: 'Do you have any investment income?',
                help: 'This includes interest from bank accounts, dividends from stocks, or capital gains from sales.',
                followUp: {
                    yes: 'investment_details'
                }
            },
            
            missing_mortgage_interest: {
                type: 'boolean',
                title: 'Do you own a home with a mortgage?',
                help: 'If you pay mortgage interest, you should have received a Form 1098 from your lender.',
                followUp: {
                    yes: 'mortgage_details'
                }
            },
            
            missing_education_expenses: {
                type: 'boolean',
                title: 'Did you or a dependent pay for higher education in 2024?',
                help: 'This includes tuition, fees, and required course materials for college or university.',
                followUp: {
                    yes: 'education_details'
                }
            },
            
            // Investment details follow-up
            investment_details: {
                type: 'multiSelect',
                title: 'What types of investment income did you have?',
                help: 'Select all that apply. We can help you locate missing tax forms.',
                options: [
                    { value: 'savings_interest', label: 'Interest from savings accounts or CDs' },
                    { value: 'stock_dividends', label: 'Dividends from stocks or mutual funds' },
                    { value: 'capital_gains', label: 'Sales of stocks, bonds, or mutual funds' },
                    { value: 'crypto', label: 'Cryptocurrency transactions' },
                    { value: 'other', label: 'Other investment income' }
                ]
            },
            
            // Mortgage details follow-up
            mortgage_details: {
                type: 'currency',
                title: 'How much mortgage interest did you pay in 2024?',
                help: 'Check your annual mortgage statement or Form 1098 for the exact amount.',
                validation: {
                    min: 0,
                    max: 100000
                }
            },
            
            // Education details follow-up
            education_details: {
                type: 'currency',
                title: 'How much did you pay for qualified education expenses?',
                help: 'Include tuition, mandatory fees, and required course materials.',
                validation: {
                    min: 0,
                    max: 100000
                }
            },
            
            // Incomplete data questions
            low_confidence_data: {
                type: 'boolean',
                title: 'Please verify: We extracted {amount} from {form}. Is this correct?',
                help: 'Our document scanner had difficulty reading this amount clearly.',
                followUp: {
                    no: 'manual_entry'
                }
            },
            
            manual_entry: {
                type: 'currency',
                title: 'Please enter the correct amount',
                help: 'Check your original document for the accurate figure.'
            },
            
            // Prior year comparison questions
            prior_year_missing: {
                type: 'boolean',
                title: 'Last year you had {formType}. Do you still have this income/expense?',
                help: 'This helps us ensure we\'re not missing any important tax information.',
                followUp: {
                    yes: 'explain_missing_form'
                }
            },
            
            explain_missing_form: {
                type: 'select',
                title: 'Why don\'t you have this form this year?',
                help: 'Understanding the reason helps us determine if we need to follow up.',
                options: [
                    { value: 'no_longer_applies', label: 'No longer applies (job change, account closed, etc.)' },
                    { value: 'not_received', label: 'Haven\'t received the form yet' },
                    { value: 'forgot_to_upload', label: 'Forgot to upload it' },
                    { value: 'lost_form', label: 'Lost or misplaced the form' }
                ]
            },
            
            // Deduction questions
            charitable_contributions: {
                type: 'boolean',
                title: 'Did you make any charitable contributions in 2024?',
                help: 'Include cash donations, donated goods, and volunteer mileage.',
                followUp: {
                    yes: 'charity_amount'
                }
            },
            
            charity_amount: {
                type: 'currency',
                title: 'What was the total amount of your charitable contributions?',
                help: 'Include the fair market value of donated goods and cash donations.'
            },
            
            medical_expenses: {
                type: 'boolean',
                title: 'Did you have significant medical or dental expenses?',
                help: 'Medical expenses may be deductible if they exceed 7.5% of your income.',
                followUp: {
                    yes: 'medical_amount'
                }
            },
            
            medical_amount: {
                type: 'currency',
                title: 'What was the total amount of your medical expenses?',
                help: 'Include insurance premiums, doctor visits, prescriptions, and dental work.'
            },
            
            // Business expense questions
            business_expenses: {
                type: 'multiSelect',
                title: 'What business expenses did you have for your self-employment?',
                help: 'Select all categories that apply. You can deduct ordinary and necessary business expenses.',
                options: [
                    { value: 'office_supplies', label: 'Office supplies and equipment' },
                    { value: 'vehicle', label: 'Vehicle expenses' },
                    { value: 'meals', label: 'Business meals' },
                    { value: 'travel', label: 'Business travel' },
                    { value: 'advertising', label: 'Advertising and marketing' },
                    { value: 'professional', label: 'Professional services (legal, accounting)' },
                    { value: 'utilities', label: 'Business utilities' },
                    { value: 'rent', label: 'Business rent' },
                    { value: 'insurance', label: 'Business insurance' },
                    { value: 'other', label: 'Other business expenses' }
                ],
                followUp: {
                    any: 'business_expense_amounts'
                }
            },
            
            business_expense_amounts: {
                type: 'text',
                title: 'Please provide approximate amounts for your selected business expenses',
                help: 'List each category and approximate amount. Example: Office supplies $500, Vehicle $2000'
            },
            
            // Home office questions
            home_office: {
                type: 'boolean',
                title: 'Do you use part of your home exclusively for business?',
                help: 'The space must be used regularly and exclusively for business purposes.',
                followUp: {
                    yes: 'home_office_details'
                }
            },
            
            home_office_details: {
                type: 'select',
                title: 'How do you want to calculate your home office deduction?',
                help: 'The simplified method is easier but may result in a smaller deduction.',
                options: [
                    { value: 'simplified', label: 'Simplified method ($5 per sq ft, max $1,500)' },
                    { value: 'actual', label: 'Actual expense method (requires detailed records)' }
                ]
            },
            
            // State tax questions
            state_requirements: {
                type: 'boolean',
                title: 'Did you live or work in multiple states during 2024?',
                help: 'You may need to file tax returns in multiple states.',
                followUp: {
                    yes: 'multi_state_details'
                }
            },
            
            multi_state_details: {
                type: 'text',
                title: 'Which states did you live or work in?',
                help: 'List all states where you lived, worked, or had income during 2024.'
            },
            
            // File upload for missing documents
            upload_missing_document: {
                type: 'fileUpload',
                title: 'Upload the missing {documentType}',
                help: 'If you have the document available, you can upload it now to improve accuracy.'
            }
        };
    }

    // Main function to generate questions from gaps
    generateQuestions(detectedGaps) {
        this.generatedQuestions = [];
        
        // Process gaps in priority order
        const prioritizedGaps = this.prioritizeGaps(detectedGaps);
        
        for (const gap of prioritizedGaps) {
            const questions = this.generateQuestionsForGap(gap);
            this.generatedQuestions.push(...questions);
        }
        
        // Limit to reasonable number of questions
        const maxQuestions = 10;
        if (this.generatedQuestions.length > maxQuestions) {
            this.generatedQuestions = this.generatedQuestions.slice(0, maxQuestions);
        }
        
        return this.generatedQuestions;
    }

    // Prioritize gaps based on tax impact and user experience
    prioritizeGaps(detectedGaps) {
        const allGaps = [
            ...detectedGaps.incompleteData.map(gap => ({...gap, category: 'validation'})),
            ...detectedGaps.missingForms.map(gap => ({...gap, category: 'missing_forms'})),
            ...detectedGaps.potentialMissedItems.map(gap => ({...gap, category: 'potential'})),
            ...detectedGaps.priorYearDiscrepancies.map(gap => ({...gap, category: 'prior_year'}))
        ];
        
        // Sort by priority (validation first, then high-impact items)
        return allGaps.sort((a, b) => {
            const severityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
            const categoryOrder = { 'validation': 4, 'missing_forms': 3, 'potential': 2, 'prior_year': 1 };
            
            const aPriority = severityOrder[a.severity] + categoryOrder[a.category];
            const bPriority = severityOrder[b.severity] + categoryOrder[b.category];
            
            return bPriority - aPriority;
        });
    }

    // Generate questions for a specific gap
    generateQuestionsForGap(gap) {
        const questions = [];
        
        switch (gap.type) {
            case 'investment_income':
                questions.push(this.createQuestion('missing_investment_income', gap));
                break;
                
            case 'mortgage_interest':
                questions.push(this.createQuestion('missing_mortgage_interest', gap));
                break;
                
            case 'education_expenses':
                questions.push(this.createQuestion('missing_education_expenses', gap));
                break;
                
            case 'low_confidence':
                questions.push(this.createConfidenceQuestion(gap));
                break;
                
            case 'missing_required_fields':
                questions.push(this.createMissingFieldQuestion(gap));
                break;
                
            case 'missing_prior_year_form':
                questions.push(this.createPriorYearQuestion(gap));
                break;
                
            case 'charitable_contributions':
                questions.push(this.createQuestion('charitable_contributions', gap));
                break;
                
            case 'medical_expenses':
                questions.push(this.createQuestion('medical_expenses', gap));
                break;
                
            case 'business_expenses':
                questions.push(this.createQuestion('business_expenses', gap));
                break;
                
            case 'home_office':
                questions.push(this.createQuestion('home_office', gap));
                break;
                
            default:
                // Generic question for unhandled gap types
                questions.push(this.createGenericQuestion(gap));
        }
        
        return questions;
    }

    // Create a question from a template
    createQuestion(templateKey, gap, overrides = {}) {
        const template = this.questionTemplates[templateKey];
        if (!template) {
            console.warn('Template not found:', templateKey);
            return null;
        }
        
        const question = {
            id: this.generateQuestionId(templateKey, gap),
            type: template.type,
            title: this.interpolateString(template.title, gap),
            help: this.interpolateString(template.help, gap),
            template: templateKey,
            gap: gap,
            ...overrides
        };
        
        // Copy template properties
        if (template.options) {
            question.options = template.options;
        }
        
        if (template.validation) {
            question.validation = template.validation;
        }
        
        if (template.followUp) {
            question.followUp = template.followUp;
        }
        
        return question;
    }

    // Create confidence verification question
    createConfidenceQuestion(gap) {
        const template = this.questionTemplates.low_confidence_data;
        const extractedAmount = this.findExtractedAmount(gap);
        
        return this.createQuestion('low_confidence_data', gap, {
            title: template.title
                .replace('{amount}', extractedAmount)
                .replace('{form}', gap.fileName),
            metadata: {
                originalAmount: extractedAmount,
                confidence: gap.confidence
            }
        });
    }

    // Create missing field question
    createMissingFieldQuestion(gap) {
        return {
            id: this.generateQuestionId('missing_field', gap),
            type: 'text',
            title: `Please provide the missing ${gap.missingFields.join(', ')} for ${gap.fileName}`,
            help: 'This information is required to complete your tax return.',
            gap: gap,
            metadata: {
                missingFields: gap.missingFields,
                formType: gap.formType
            }
        };
    }

    // Create prior year comparison question
    createPriorYearQuestion(gap) {
        const formName = this.getFormDisplayName(gap.formType);
        
        return this.createQuestion('prior_year_missing', gap, {
            title: this.questionTemplates.prior_year_missing.title
                .replace('{formType}', formName)
        });
    }

    // Create generic question for unhandled gap types
    createGenericQuestion(gap) {
        return {
            id: this.generateQuestionId('generic', gap),
            type: 'boolean',
            title: gap.message || 'Do you have additional information for this item?',
            help: 'Please confirm if this applies to your tax situation.',
            gap: gap
        };
    }

    // Utility functions
    generateQuestionId(templateKey, gap) {
        const timestamp = Date.now();
        const gapId = gap.type || 'unknown';
        return `${templateKey}_${gapId}_${timestamp}`;
    }

    interpolateString(str, gap) {
        if (!str) return '';
        
        return str
            .replace('{amount}', gap.amount || 'unknown amount')
            .replace('{form}', gap.fileName || 'document')
            .replace('{formType}', this.getFormDisplayName(gap.formType))
            .replace('{documentType}', gap.suggestedForms?.[0] || 'document');
    }

    findExtractedAmount(gap) {
        // Try to find the most relevant amount from the gap data
        if (gap.data) {
            // Look for common amount fields
            const amountFields = ['wages', 'federal_tax', 'interest_income', 'mortgage_interest', 'gross_distribution'];
            for (const field of amountFields) {
                if (gap.data[field]) {
                    return `$${gap.data[field]}`;
                }
            }
        }
        return 'an amount';
    }

    getFormDisplayName(formType) {
        const names = {
            'w2': 'W-2 wage statements',
            '1099_int': '1099-INT interest income',
            '1099_div': '1099-DIV dividend income',
            '1099_b': '1099-B investment sales',
            '1099_r': '1099-R retirement distributions',
            '1099_g': '1099-G government payments',
            '1099_nec': '1099-NEC self-employment income',
            '1098': '1098 mortgage interest',
            '1098_t': '1098-T education expenses'
        };
        return names[formType] || formType;
    }

    // Get questions that should be asked based on user answers
    getFollowUpQuestions(questionId, answer) {
        const question = this.generatedQuestions.find(q => q.id === questionId);
        if (!question || !question.followUp) {
            return [];
        }
        
        const followUpKey = this.determineFollowUpKey(question.followUp, answer);
        if (!followUpKey) {
            return [];
        }
        
        const followUpTemplate = this.questionTemplates[followUpKey];
        if (!followUpTemplate) {
            return [];
        }
        
        return [this.createQuestion(followUpKey, question.gap)];
    }

    determineFollowUpKey(followUpConfig, answer) {
        if (typeof followUpConfig === 'string') {
            return followUpConfig;
        }
        
        if (typeof followUpConfig === 'object') {
            // Check for exact match
            if (followUpConfig[answer]) {
                return followUpConfig[answer];
            }
            
            // Check for special cases
            if (followUpConfig['any'] && answer && answer !== 'no' && answer !== false) {
                return followUpConfig['any'];
            }
            
            // For array answers (multi-select)
            if (Array.isArray(answer) && answer.length > 0 && followUpConfig['any']) {
                return followUpConfig['any'];
            }
        }
        
        return null;
    }

    // Get question statistics
    getQuestionStats() {
        const stats = {
            total: this.generatedQuestions.length,
            byType: {},
            byCategory: {},
            bySeverity: {}
        };
        
        this.generatedQuestions.forEach(question => {
            // Count by type
            stats.byType[question.type] = (stats.byType[question.type] || 0) + 1;
            
            // Count by category
            if (question.gap && question.gap.category) {
                const category = question.gap.category;
                stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
            }
            
            // Count by severity
            if (question.gap && question.gap.severity) {
                const severity = question.gap.severity;
                stats.bySeverity[severity] = (stats.bySeverity[severity] || 0) + 1;
            }
        });
        
        return stats;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuestionEngine;
}
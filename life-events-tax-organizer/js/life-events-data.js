/**
 * Life Events Data Structure
 * Comprehensive database of life events with questions and document requirements
 */
const LIFE_EVENTS_DATA = {
    categories: [
        {
            id: 'work_career',
            title: 'Work & Career',
            icon: '💼',
            description: 'Changes in employment, career moves, and work-related events',
            events: [
                {
                    id: 'new_job',
                    title: 'Started a New Job',
                    icon: '🆕',
                    description: 'New employment, career change, or job promotion',
                    longDescription: 'Starting a new job affects your W-2 forms, withholdings, and potentially your deductions. We\'ll help you organize all employment-related documents and identify any tax implications.',
                    estimatedQuestions: 8,
                    complexity: 'medium',
                    tags: ['common', 'w2', 'employment'],
                    expectedDocuments: [
                        'W-2 from new employer',
                        'W-2 from previous employer (if applicable)',
                        'Offer letter or employment contract',
                        'Moving expense receipts (if relocated)',
                        'Professional development receipts'
                    ],
                    sampleQuestions: [
                        'When did you start your new job?',
                        'Did you receive a signing bonus?',
                        'Did you relocate for this job?',
                        'What professional expenses did you incur?',
                        'Did you receive stock options or equity?'
                    ],
                    relatedEvents: ['job_loss', 'moved_homes', 'professional_development'],
                    questions: [
                        {
                            id: 'start_date',
                            type: 'date',
                            text: 'When did you start your new job?',
                            required: true
                        },
                        {
                            id: 'signing_bonus',
                            type: 'currency',
                            text: 'Did you receive a signing bonus? If yes, how much?',
                            required: false
                        },
                        {
                            id: 'relocated',
                            type: 'boolean',
                            text: 'Did you relocate for this job?',
                            required: true,
                            followUp: {
                                condition: true,
                                questions: [
                                    {
                                        id: 'moving_distance',
                                        type: 'number',
                                        text: 'How many miles did you move?',
                                        required: true
                                    },
                                    {
                                        id: 'moving_expenses',
                                        type: 'currency',
                                        text: 'What were your total moving expenses?',
                                        required: false
                                    }
                                ]
                            }
                        },
                        {
                            id: 'professional_expenses',
                            type: 'currency',
                            text: 'What professional expenses did you incur? (uniforms, tools, etc.)',
                            required: false
                        },
                        {
                            id: 'stock_options',
                            type: 'boolean',
                            text: 'Did you receive stock options or equity compensation?',
                            required: true
                        }
                    ]
                },
                {
                    id: 'job_loss',
                    title: 'Lost a Job or Laid Off',
                    icon: '😔',
                    description: 'Job termination, layoffs, or unemployment',
                    longDescription: 'Job loss creates unique tax situations including unemployment benefits, severance pay, and potential deductions. We\'ll help you navigate these complexities.',
                    estimatedQuestions: 10,
                    complexity: 'high',
                    tags: ['high-impact', 'unemployment', '1099-g'],
                    expectedDocuments: [
                        'Final W-2 from employer',
                        'Severance pay documentation',
                        'Unemployment benefit statements (1099-G)',
                        'COBRA premium receipts',
                        'Job search expense receipts'
                    ],
                    sampleQuestions: [
                        'When did your employment end?',
                        'Did you receive severance pay?',
                        'Did you receive unemployment benefits?',
                        'What job search expenses did you incur?',
                        'Did you pay COBRA premiums?'
                    ],
                    relatedEvents: ['health_insurance_change', 'cobra_payments'],
                    questions: [
                        {
                            id: 'termination_date',
                            type: 'date',
                            text: 'When did your employment end?',
                            required: true
                        },
                        {
                            id: 'severance_pay',
                            type: 'currency',
                            text: 'Did you receive severance pay? If yes, how much?',
                            required: false
                        },
                        {
                            id: 'unemployment_benefits',
                            type: 'currency',
                            text: 'Did you receive unemployment benefits? Total amount?',
                            required: false
                        },
                        {
                            id: 'job_search_expenses',
                            type: 'currency',
                            text: 'What job search expenses did you incur?',
                            required: false
                        }
                    ]
                },
                {
                    id: 'self_employment',
                    title: 'Started Self-Employment',
                    icon: '👨‍💻',
                    description: 'Freelancing, consulting, or starting a business',
                    longDescription: 'Self-employment introduces business income, expenses, and quarterly tax obligations. We\'ll help you organize all business-related financial information.',
                    estimatedQuestions: 15,
                    complexity: 'high',
                    tags: ['complex', 'business', '1099-nec', 'schedule-c'],
                    expectedDocuments: [
                        '1099-NEC forms from clients',
                        'Business expense receipts',
                        'Home office expense documentation',
                        'Vehicle expense log',
                        'Professional service receipts'
                    ],
                    sampleQuestions: [
                        'When did you start your business?',
                        'What type of business is it?',
                        'Do you have a dedicated home office?',
                        'What business expenses did you incur?',
                        'Did you make estimated tax payments?'
                    ],
                    relatedEvents: ['home_office', 'business_expenses'],
                    questions: [
                        {
                            id: 'business_start_date',
                            type: 'date',
                            text: 'When did you start your business?',
                            required: true
                        },
                        {
                            id: 'business_type',
                            type: 'select',
                            text: 'What type of business is it?',
                            options: ['Consulting', 'Freelancing', 'Retail', 'Service', 'Other'],
                            required: true
                        },
                        {
                            id: 'home_office',
                            type: 'boolean',
                            text: 'Do you have a dedicated home office?',
                            required: true
                        },
                        {
                            id: 'business_income',
                            type: 'currency',
                            text: 'What was your total business income?',
                            required: true
                        },
                        {
                            id: 'business_expenses',
                            type: 'currency',
                            text: 'What were your total business expenses?',
                            required: false
                        }
                    ]
                }
            ]
        },
        {
            id: 'family_life',
            title: 'Family & Life Changes',
            icon: '👨‍👩‍👧‍👦',
            description: 'Marriage, divorce, children, and major family events',
            events: [
                {
                    id: 'got_married',
                    title: 'Got Married',
                    icon: '💒',
                    description: 'Marriage ceremony and change in filing status',
                    longDescription: 'Marriage significantly impacts your tax situation, including filing status options, combined income considerations, and potential deductions.',
                    estimatedQuestions: 12,
                    complexity: 'medium',
                    tags: ['common', 'filing-status', 'spouse'],
                    expectedDocuments: [
                        'Marriage certificate',
                        'Spouse\'s W-2 and tax documents',
                        'Joint bank account statements',
                        'Wedding expense receipts',
                        'Name change documentation'
                    ],
                    sampleQuestions: [
                        'When did you get married?',
                        'Do you want to file jointly or separately?',
                        'What wedding expenses did you incur?',
                        'Did you change your name?',
                        'Do you have joint accounts?'
                    ],
                    relatedEvents: ['name_change', 'joint_accounts'],
                    questions: [
                        {
                            id: 'marriage_date',
                            type: 'date',
                            text: 'When did you get married?',
                            required: true
                        },
                        {
                            id: 'filing_status',
                            type: 'select',
                            text: 'How do you want to file your taxes?',
                            options: ['Married Filing Jointly', 'Married Filing Separately'],
                            required: true
                        },
                        {
                            id: 'spouse_employment',
                            type: 'boolean',
                            text: 'Is your spouse employed?',
                            required: true
                        },
                        {
                            id: 'name_change',
                            type: 'boolean',
                            text: 'Did you change your name?',
                            required: true
                        }
                    ]
                },
                {
                    id: 'had_baby',
                    title: 'Had a Baby',
                    icon: '👶',
                    description: 'Birth or adoption of a child',
                    longDescription: 'A new child brings significant tax benefits including the Child Tax Credit, dependent exemptions, and potential changes to your filing status.',
                    estimatedQuestions: 10,
                    complexity: 'medium',
                    tags: ['common', 'dependent', 'child-tax-credit'],
                    expectedDocuments: [
                        'Birth certificate',
                        'Social Security card application',
                        'Dependent care expense receipts',
                        'Medical expense receipts',
                        'Adoption expense receipts (if applicable)'
                    ],
                    sampleQuestions: [
                        'When was your child born?',
                        'What is the child\'s Social Security number?',
                        'Did you pay for childcare?',
                        'What medical expenses did you incur?',
                        'Did you adopt the child?'
                    ],
                    relatedEvents: ['childcare_expenses', 'medical_expenses'],
                    questions: [
                        {
                            id: 'child_birth_date',
                            type: 'date',
                            text: 'When was your child born?',
                            required: true
                        },
                        {
                            id: 'child_ssn',
                            type: 'text',
                            text: 'What is the child\'s Social Security number?',
                            required: true
                        },
                        {
                            id: 'childcare_expenses',
                            type: 'currency',
                            text: 'How much did you pay for childcare?',
                            required: false
                        },
                        {
                            id: 'medical_expenses',
                            type: 'currency',
                            text: 'What medical expenses did you incur for the child?',
                            required: false
                        }
                    ]
                },
                {
                    id: 'got_divorced',
                    title: 'Got Divorced',
                    icon: '💔',
                    description: 'Divorce or legal separation',
                    longDescription: 'Divorce creates complex tax situations including alimony, property division, and changes to filing status and dependents.',
                    estimatedQuestions: 15,
                    complexity: 'high',
                    tags: ['high-impact', 'alimony', 'property-division'],
                    expectedDocuments: [
                        'Divorce decree',
                        'Alimony payment records',
                        'Property division documentation',
                        'Child support records',
                        'Legal fee receipts'
                    ],
                    sampleQuestions: [
                        'When was your divorce finalized?',
                        'Do you pay or receive alimony?',
                        'How was property divided?',
                        'Who claims the children as dependents?',
                        'What legal fees did you incur?'
                    ],
                    relatedEvents: ['alimony_payments', 'child_support'],
                    questions: [
                        {
                            id: 'divorce_date',
                            type: 'date',
                            text: 'When was your divorce finalized?',
                            required: true
                        },
                        {
                            id: 'alimony_paid',
                            type: 'currency',
                            text: 'How much alimony did you pay?',
                            required: false
                        },
                        {
                            id: 'alimony_received',
                            type: 'currency',
                            text: 'How much alimony did you receive?',
                            required: false
                        },
                        {
                            id: 'child_custody',
                            type: 'select',
                            text: 'Who has custody of the children?',
                            options: ['Joint custody', 'I have custody', 'Ex-spouse has custody', 'No children'],
                            required: true
                        }
                    ]
                }
            ]
        },
        {
            id: 'home_property',
            title: 'Home & Property',
            icon: '🏠',
            description: 'Home purchases, sales, moves, and property-related events',
            events: [
                {
                    id: 'bought_home',
                    title: 'Bought a Home',
                    icon: '🔑',
                    description: 'Home purchase and mortgage origination',
                    longDescription: 'Home purchase creates several tax benefits including mortgage interest deductions, property tax deductions, and potential first-time homebuyer credits.',
                    estimatedQuestions: 12,
                    complexity: 'medium',
                    tags: ['common', 'mortgage', 'property-tax', 'first-time-buyer'],
                    expectedDocuments: [
                        'Closing disclosure (HUD-1)',
                        'Mortgage interest statement (1098)',
                        'Property tax statements',
                        'PMI payment records',
                        'Home improvement receipts'
                    ],
                    sampleQuestions: [
                        'When did you purchase your home?',
                        'What was the purchase price?',
                        'How much mortgage interest did you pay?',
                        'What property taxes did you pay?',
                        'Are you a first-time homebuyer?'
                    ],
                    relatedEvents: ['mortgage_interest', 'property_taxes', 'home_improvements'],
                    questions: [
                        {
                            id: 'purchase_date',
                            type: 'date',
                            text: 'When did you purchase your home?',
                            required: true
                        },
                        {
                            id: 'purchase_price',
                            type: 'currency',
                            text: 'What was the purchase price?',
                            required: true
                        },
                        {
                            id: 'first_time_buyer',
                            type: 'boolean',
                            text: 'Are you a first-time homebuyer?',
                            required: true
                        },
                        {
                            id: 'mortgage_interest',
                            type: 'currency',
                            text: 'How much mortgage interest did you pay?',
                            required: false
                        },
                        {
                            id: 'property_taxes',
                            type: 'currency',
                            text: 'What property taxes did you pay?',
                            required: false
                        }
                    ]
                },
                {
                    id: 'sold_home',
                    title: 'Sold a Home',
                    icon: '🏡',
                    description: 'Home sale and capital gains/losses',
                    longDescription: 'Home sales may result in capital gains or losses, and you may qualify for the home sale exclusion if certain conditions are met.',
                    estimatedQuestions: 15,
                    complexity: 'high',
                    tags: ['complex', 'capital-gains', 'exclusion'],
                    expectedDocuments: [
                        'Closing disclosure from sale',
                        'Original purchase records',
                        'Home improvement receipts',
                        'Real estate commission receipts',
                        'Moving expense receipts'
                    ],
                    sampleQuestions: [
                        'When did you sell your home?',
                        'What was the sale price?',
                        'How long did you live in the home?',
                        'What home improvements did you make?',
                        'What selling expenses did you incur?'
                    ],
                    relatedEvents: ['home_improvements', 'moved_homes'],
                    questions: [
                        {
                            id: 'sale_date',
                            type: 'date',
                            text: 'When did you sell your home?',
                            required: true
                        },
                        {
                            id: 'sale_price',
                            type: 'currency',
                            text: 'What was the sale price?',
                            required: true
                        },
                        {
                            id: 'years_lived',
                            type: 'number',
                            text: 'How many years did you live in the home?',
                            required: true
                        },
                        {
                            id: 'home_improvements',
                            type: 'currency',
                            text: 'What did you spend on home improvements?',
                            required: false
                        }
                    ]
                },
                {
                    id: 'moved_homes',
                    title: 'Moved to a New Home',
                    icon: '📦',
                    description: 'Relocation and moving expenses',
                    longDescription: 'Moving can create deductible expenses if the move is work-related and meets certain distance and time requirements.',
                    estimatedQuestions: 8,
                    complexity: 'medium',
                    tags: ['moving', 'deduction'],
                    expectedDocuments: [
                        'Moving company receipts',
                        'Travel expense receipts',
                        'Temporary lodging receipts',
                        'Storage unit receipts',
                        'Utility connection receipts'
                    ],
                    sampleQuestions: [
                        'When did you move?',
                        'Was this move work-related?',
                        'How far did you move?',
                        'What were your moving expenses?',
                        'Did you have temporary lodging expenses?'
                    ],
                    relatedEvents: ['new_job', 'sold_home'],
                    questions: [
                        {
                            id: 'move_date',
                            type: 'date',
                            text: 'When did you move?',
                            required: true
                        },
                        {
                            id: 'work_related',
                            type: 'boolean',
                            text: 'Was this move work-related?',
                            required: true
                        },
                        {
                            id: 'moving_distance',
                            type: 'number',
                            text: 'How many miles did you move?',
                            required: true
                        },
                        {
                            id: 'moving_expenses',
                            type: 'currency',
                            text: 'What were your total moving expenses?',
                            required: false
                        }
                    ]
                }
            ]
        },
        {
            id: 'investments_retirement',
            title: 'Investments & Retirement',
            icon: '💰',
            description: 'Investment income, retirement contributions, and financial planning',
            events: [
                {
                    id: 'investment_income',
                    title: 'Received Investment Income',
                    icon: '📈',
                    description: 'Dividends, interest, or capital gains from investments',
                    longDescription: 'Investment income includes dividends, interest, and capital gains from stocks, bonds, and other investments. We\'ll help you organize all investment-related documents.',
                    estimatedQuestions: 10,
                    complexity: 'medium',
                    tags: ['common', '1099-div', '1099-int', '1099-b'],
                    expectedDocuments: [
                        '1099-DIV dividend statements',
                        '1099-INT interest statements',
                        '1099-B brokerage statements',
                        'Investment expense receipts',
                        'Tax-loss harvesting records'
                    ],
                    sampleQuestions: [
                        'How much dividend income did you receive?',
                        'How much interest income did you receive?',
                        'Did you sell any investments?',
                        'What investment expenses did you incur?',
                        'Did you reinvest any dividends?'
                    ],
                    relatedEvents: ['tax_loss_harvesting', 'investment_expenses'],
                    questions: [
                        {
                            id: 'dividend_income',
                            type: 'currency',
                            text: 'How much dividend income did you receive?',
                            required: false
                        },
                        {
                            id: 'interest_income',
                            type: 'currency',
                            text: 'How much interest income did you receive?',
                            required: false
                        },
                        {
                            id: 'capital_gains',
                            type: 'currency',
                            text: 'How much in capital gains did you realize?',
                            required: false
                        },
                        {
                            id: 'capital_losses',
                            type: 'currency',
                            text: 'How much in capital losses did you realize?',
                            required: false
                        }
                    ]
                },
                {
                    id: 'retirement_contributions',
                    title: 'Made Retirement Contributions',
                    icon: '🏦',
                    description: 'IRA, 401(k), or other retirement account contributions',
                    longDescription: 'Retirement contributions can provide significant tax benefits through deductions or tax-free growth. We\'ll help you maximize these benefits.',
                    estimatedQuestions: 8,
                    complexity: 'medium',
                    tags: ['common', 'ira', '401k', 'deduction'],
                    expectedDocuments: [
                        'IRA contribution receipts',
                        '401(k) contribution statements',
                        'Roth IRA conversion records',
                        'Employer match statements',
                        'Catch-up contribution records'
                    ],
                    sampleQuestions: [
                        'How much did you contribute to your IRA?',
                        'How much did you contribute to your 401(k)?',
                        'Did you make any Roth conversions?',
                        'Are you eligible for catch-up contributions?',
                        'Did your employer match contributions?'
                    ],
                    relatedEvents: ['roth_conversion', 'employer_match'],
                    questions: [
                        {
                            id: 'traditional_ira',
                            type: 'currency',
                            text: 'How much did you contribute to a traditional IRA?',
                            required: false
                        },
                        {
                            id: 'roth_ira',
                            type: 'currency',
                            text: 'How much did you contribute to a Roth IRA?',
                            required: false
                        },
                        {
                            id: 'employer_401k',
                            type: 'currency',
                            text: 'How much did you contribute to your 401(k)?',
                            required: false
                        },
                        {
                            id: 'catch_up_eligible',
                            type: 'boolean',
                            text: 'Are you 50 or older (eligible for catch-up contributions)?',
                            required: true
                        }
                    ]
                }
            ]
        },
        {
            id: 'health_education',
            title: 'Health & Education',
            icon: '🎓',
            description: 'Medical expenses, health insurance, and educational costs',
            events: [
                {
                    id: 'medical_expenses',
                    title: 'Had Significant Medical Expenses',
                    icon: '🏥',
                    description: 'Medical bills, insurance premiums, and health-related costs',
                    longDescription: 'Medical expenses may be deductible if they exceed a certain percentage of your income. We\'ll help you calculate and organize these expenses.',
                    estimatedQuestions: 12,
                    complexity: 'medium',
                    tags: ['deduction', 'medical', 'hsa'],
                    expectedDocuments: [
                        'Medical bill receipts',
                        'Insurance premium statements',
                        'HSA contribution records',
                        'Prescription receipts',
                        'Travel expense receipts for medical care'
                    ],
                    sampleQuestions: [
                        'What were your total medical expenses?',
                        'How much did you pay in insurance premiums?',
                        'Did you contribute to an HSA?',
                        'What prescription costs did you incur?',
                        'Did you travel for medical care?'
                    ],
                    relatedEvents: ['hsa_contributions', 'insurance_premiums'],
                    questions: [
                        {
                            id: 'medical_bills',
                            type: 'currency',
                            text: 'What were your total medical bills?',
                            required: false
                        },
                        {
                            id: 'insurance_premiums',
                            type: 'currency',
                            text: 'How much did you pay in health insurance premiums?',
                            required: false
                        },
                        {
                            id: 'hsa_contributions',
                            type: 'currency',
                            text: 'How much did you contribute to an HSA?',
                            required: false
                        },
                        {
                            id: 'prescription_costs',
                            type: 'currency',
                            text: 'What were your prescription costs?',
                            required: false
                        }
                    ]
                },
                {
                    id: 'education_expenses',
                    title: 'Had Education Expenses',
                    icon: '📚',
                    description: 'Tuition, student loans, and educational costs',
                    longDescription: 'Education expenses can qualify for various tax benefits including credits, deductions, and interest deductions on student loans.',
                    estimatedQuestions: 10,
                    complexity: 'medium',
                    tags: ['education', 'credit', 'student-loan'],
                    expectedDocuments: [
                        '1098-T tuition statements',
                        'Student loan interest statements',
                        'Educational expense receipts',
                        'Scholarship/grant documentation',
                        'Student loan payment records'
                    ],
                    sampleQuestions: [
                        'How much tuition did you pay?',
                        'How much student loan interest did you pay?',
                        'Did you receive any scholarships?',
                        'What educational materials did you purchase?',
                        'Are you eligible for education credits?'
                    ],
                    relatedEvents: ['student_loans', 'scholarships'],
                    questions: [
                        {
                            id: 'tuition_paid',
                            type: 'currency',
                            text: 'How much tuition did you pay?',
                            required: false
                        },
                        {
                            id: 'student_loan_interest',
                            type: 'currency',
                            text: 'How much student loan interest did you pay?',
                            required: false
                        },
                        {
                            id: 'scholarships_received',
                            type: 'currency',
                            text: 'How much did you receive in scholarships?',
                            required: false
                        },
                        {
                            id: 'educational_materials',
                            type: 'currency',
                            text: 'What did you spend on books and materials?',
                            required: false
                        }
                    ]
                }
            ]
        }
    ],
    
    // Common events that most taxpayers experience
    commonEvents: [
        'new_job',
        'investment_income',
        'retirement_contributions',
        'medical_expenses',
        'bought_home',
        'got_married'
    ],
    
    // Event relationships for suggestions
    eventRelationships: {
        'new_job': ['moved_homes', 'job_loss'],
        'job_loss': ['health_insurance_change', 'cobra_payments'],
        'got_married': ['bought_home', 'joint_accounts'],
        'had_baby': ['childcare_expenses', 'medical_expenses'],
        'bought_home': ['mortgage_interest', 'property_taxes', 'moved_homes'],
        'sold_home': ['bought_home', 'moved_homes', 'capital_gains'],
        'self_employment': ['home_office', 'business_expenses'],
        'investment_income': ['tax_loss_harvesting', 'retirement_contributions'],
        'got_divorced': ['alimony_payments', 'child_support'],
        'moved_homes': ['new_job', 'sold_home'],
        'medical_expenses': ['hsa_contributions', 'insurance_premiums'],
        'education_expenses': ['student_loans', 'scholarships']
    }
};

// Helper functions for accessing event data
function getEventById(eventId) {
    for (const category of LIFE_EVENTS_DATA.categories) {
        const event = category.events.find(e => e.id === eventId);
        if (event) return event;
    }
    return null;
}

function getEventByTitle(title) {
    for (const category of LIFE_EVENTS_DATA.categories) {
        const event = category.events.find(e => e.title === title);
        if (event) return event;
    }
    return null;
}

function getEventCategories() {
    return LIFE_EVENTS_DATA.categories;
}

function getCommonEvents() {
    return LIFE_EVENTS_DATA.commonEvents;
}

function getRelatedEvents(eventId) {
    return LIFE_EVENTS_DATA.eventRelationships[eventId] || [];
}

function getAllEventIds() {
    const eventIds = [];
    for (const category of LIFE_EVENTS_DATA.categories) {
        for (const event of category.events) {
            eventIds.push(event.id);
        }
    }
    return eventIds;
}

function getEventsByTag(tag) {
    const events = [];
    for (const category of LIFE_EVENTS_DATA.categories) {
        for (const event of category.events) {
            if (event.tags && event.tags.includes(tag)) {
                events.push(event);
            }
        }
    }
    return events;
}

function getEventsByComplexity(complexity) {
    const events = [];
    for (const category of LIFE_EVENTS_DATA.categories) {
        for (const event of category.events) {
            if (event.complexity === complexity) {
                events.push(event);
            }
        }
    }
    return events;
}
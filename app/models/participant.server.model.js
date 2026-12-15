'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var Employment = mongoose.model('Employment').schema;
var MentalHealth = mongoose.model('MentalHealth').schema;
var ParticipantAddress = mongoose.model('ParticipantAddress').schema;
var ParticipantEducation = mongoose.model('ParticipantEducation').schema;
var ChronicIllness = mongoose.model('ChronicIllness').schema;
var Criminaljusticehistory = mongoose.model('Criminaljusticehistory').schema;
var Assignment = mongoose.model('Assignment').schema;
var Assessment = mongoose.model('Assessment').schema;
var ParticipantNotes = mongoose.model('ParticipantNotes').schema;
var ParticipantAssessments = mongoose.model('ParticipantAssessments').schema;
var ParticipantFollowup = mongoose.model('ParticipantFollowup').schema;
var ParticipantOutcomeExit = mongoose.model('ParticipantOutcomeExit').schema;
var ParticipantEmpEduCredential= mongoose.model('ParticipantEmpEduCredential').schema;
var ParticipantTrainingService= mongoose.model('ParticipantTrainingService').schema;
var ParticipantCoreService= mongoose.model('ParticipantCoreService').schema;
var ParticipantWIOACriminalJustice= mongoose.model('ParticipantWIOACriminalJustice').schema;
var ParticipantEmpEduPublicAssistance= mongoose.model('ParticipantEmpEduPublicAssistance').schema;
var ParticipantDemographic= mongoose.model('ParticipantDemographic').schema;
var ParticipantcbiProgram= mongoose.model('ParticipantcbiProgram').schema;
var ParticipantLiteYouth = mongoose.model('ParticipantLiteYouth').schema;

var validation = require('../validation');

var PhysicalDisabilitySchema = new Schema({

    physicaldisability: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        match: validation.regexpName,
        maxlength: validation.namelength
    },
    receivingTreatment: {
        type: String,
        trim: true,
        required: validation.requiredvalidation
    },
    typeOfTreatment: {
        type: String,
        trim: true,
        /*match : validation.regexpName,*/
        maxlength: validation.addresslength,
        default: ''
    },
    treatmentFacility: {
        type: String,
        trim: true,
        /*match : validation.regexpName,*/
        maxlength: validation.addresslength,
        default: ''
    },
    location: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    contact: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    treatmentDuration: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    hasPrescribedMedications: {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },
    prescribedMedications: [
        {
            type: {
                type: String,
                trim: true,
                match : validation.regexpName,
                maxlength : validation.citylength
            },
            dosage: {
                type: String,
                trim: true,
                match : validation.regexpName,
                maxlength : validation.addresslength
            }
        }
    ],
    medicalEquipmentNeed: {
        type: String,
        trim: true,
        default: ''
    },
    medicalEquipments: [{
        type: String,
        trim: true
    }],
    medicalEquipmentsOther: {
        type: String,
        trim: true,
        default: ''
    },
    /*isAssessment: {
        type: String,
        trim: true,
        default: ''
    },
    assessment: {
        type: String,
        trim: true,
        default: ''
    },*/
    isPDScreening: {
        type: String,
        trim: true,
    },
    pdScreening: {
        type: String,
        trim: true,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('PhysicalDisability', PhysicalDisabilitySchema);
var PhysicalDisability = mongoose.model('PhysicalDisability').schema;

var PrereleaseContactInfoSchema = new Schema({

    contactname: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        match: validation.regexpName,
        maxlength: validation.namelength
    },

    phone: [{
        phoneNum: {
            type: String,
            trim: true,
            match: validation.regexpPhone
        },
        phoneType: {
            type: String,
            trim: true
        }
    }],
    address1: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        maxlength: validation.addresslength
    },
    address2: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    city: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        match: validation.regexpName,
        maxlength: validation.citylength
    },
    state: {
        type: Schema.Types.ObjectId, ref: 'State',
        required: validation.requiredvalidation
    },
    zip: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        match: validation.regexpZip
    },
    relationship: {
        type: String,
        trim: true,
        match: validation.regexpName,
        maxlength: validation.namelength,
        default: ''
    },
    releaseDate: {
        type: Date,
        trim: true
    },
    transport: {
        type: String,
        trim: true,
        maxlength: validation.noteslength,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('PrereleaseContactInfo', PrereleaseContactInfoSchema);

var PrereleaseContactInfo = mongoose.model('PrereleaseContactInfo').schema;


var ParticipantSubstanceAbuseSchema = new Schema({

    /*previousDependence: {
        type: String,
        trim: true,
        default: ''
    },
    previousDependenceInfo: {
        type: String,
        trim: true,
        maxlength : validation.lookupprogramlength,
        default: ''
    },*/
    previousDependence: [{
        type: String,
        trim: true,
        default: ''
    }],
    frequencyOfUsePerWeek: {
        type: String,
        trim: true,
        default: ''
    },
    drugOfChoice: [{
        type: String,
        trim: true
    }],
    dependenceLevel: {
        type: String,
        trim: true,
        default: ''
    },
    receivedTreatment: {
        type: String,
        trim: true,
        default: ''
    },
    receivedTreatmentInfo: {
        type: String,
        trim: true,
        maxlength: validation.lookupprogramlength,
        default: ''
    },
    familyDependence: {
        type: String,
        trim: true,
        default: ''
    },
    familyDependenceInfo: {
        type: String,
        trim: true,
        maxlength: validation.noteslength,
        default: ''
    },
    currentDependence: {
        type: String,
        trim: true,
        default: ''
    },
    currentDependenceInfo: {
        type: String,
        trim: true,
        maxlength: validation.noteslength,
        default: ''
    },
    currentDrugChoice: [{
        type: String,
        trim: true
    }],
    currentFrequencyUse: {
        type: String,
        trim: true
    },
    receivingTreatment: {
        type: String,
        trim: true,
        default: ''
    },
    lastUse: {
        type: String,
        trim: true
    },
    timeClean: {
        type: String,
        trim: true
    },
    treatmentType: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    treatmentFacility: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    treatmentLocation: {
        type: String,
        trim: true,
        maxlength: validation.lookupprogramlength,
        default: ''
    },
    treatmentContact: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    treatmentDuration: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
        default: ''
    },
    hasPrescribedMedications: {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },
    prescribedMedications: [
        {
            type: {
                type: String,
                trim: true,
                match : validation.regexpName,
                maxlength : validation.citylength
            },
            dosage: {
                type: String,
                trim: true,
                match : validation.regexpName,
                maxlength : validation.addresslength
            }
        }
    ],
    criminalHistory: {
        type: String,
        trim: true,
        default: ''
    },
    criminalHistoryInfo: {
        type: String,
        trim: true,
        maxlength: validation.noteslengthhealth,
        default: ''
    },
    additionalNotes: {
        type: String,
        trim: true,
        maxlength: validation.additionalnoteslength,
        default: ''
    },
    isSAScreening: {
        type: String,
        trim: true,
    },
    saScreening: {
        type: String,
        trim: true,
        default: ''
    },
    isDsmvDepdnce: {
        type: Boolean,
    },
    dsmvDepdnceCode: {
        type: String,
        trim: true,
        default: ''
    },
    isRelapsed: {
        type: String,
        trim: true,
        default: ''
    },
    recentReturnDate: {
        type: Date,
        trim: true
    },
    returnReason: {
        type: String,
        trim: true,
        default: ''
    },
    hasOPTreatment: {
        type: String,
        trim: true,
        default: ''
    },
    opAdmissionsCount: {
        type: Number,
        trim: true,
        default: 0
    },
    opCompletedCount: {
        type: Number,
        trim: true,
        default: 0
    },
    opProgramsAttended: {
        type: Number,
        trim: true,
        default: 0
    },
    hasIPTreatment: {
        type: String,
        trim: true,
        default: ''
    },
    ipAdmissionsCount: {
        type: Number,
        trim: true,
        default: 0
    },
    ipCompletedCount: {
        type: Number,
        trim: true,
        default: 0
    },
    ipProgramsAttended: {
        type: Number,
        trim: true,
        default: 0
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('SubstanceAbuse', ParticipantSubstanceAbuseSchema);
var SubstanceAbuse = mongoose.model('SubstanceAbuse').schema;

var ParticipantCustodyReviewSchema = new Schema({
    topic: {
        type: String,
        trim: true,
        default: ''
    },
    date: {
        type: Date,
        trim: true,
        required: validation.requiredvalidation
    },
    type: {
        type: String,
        trim: true,
        required: validation.requiredvalidation
    },
    newArrest: {
        type: String,
        trim: true,
        required: validation.requiredvalidation
    },
    newArrestInfo: {
        type: String,
        trim: true,
        maxlength: validation.lookupprogramlength,
        default: ''
    },
    supervisionLevel: {
        type: String,
        trim: true,
        required: validation.requiredvalidation
    },
    recidivismRisk: {
        type: String,
        trim: true,
        required: validation.requiredvalidation
    },
    notes: {
        type: String,
        trim: true,
        maxlength: validation.lengthFiveThousand,
        default: ''
    },
    timeSpent: {
        type: String,
        trim: true,
        default: ''
    },
    reviewedBy: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: validation.requiredvalidation
    }],
    isAdditionalCost: {
        type: Boolean,
        trim: true
    },
    need: {
        type: String,
        trim: true
    },
    additionalCost: {
        type: Number,
        trim: true
    },
    gdSource: [{
        type: Schema.Types.ObjectId,
        ref: 'GDSources'
    }],
    reviewID: {
        type: String,
        trim: true,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('CustodyReview', ParticipantCustodyReviewSchema);
var CustodyReview = mongoose.model('CustodyReview').schema;

var ParticipantProgramReviewSchema = new Schema({
    topic: {
        type: String,
        trim: true,
        default: ''
    },
    initiativeID: {
        type: Schema.Types.ObjectId,
        ref: 'Initiative',
        required: validation.requiredvalidation
    },
    assignmentID: {
        type: Schema.Types.ObjectId,
        required: validation.requiredvalidation
    },
    /*initiative: {
        type: Schema.Types.ObjectId,
        ref: 'InitiativeLookup',
        required : validation.requiredvalidation
    },
    supplier: {
        type: Schema.Types.ObjectId,
        ref: 'Supplier',
        required : validation.requiredvalidation
    },
    track: {
        type: String,
        trim : true,
        required : validation.requiredvalidation
    },*/
    region: {
        type: Schema.Types.ObjectId,
        required: validation.requiredvalidation,
        ref: 'Region'
    },
    date: {
        type: Date,
        trim: true,
        required: validation.requiredvalidation
    },
    type: {
        type: String,
        trim: true,
        required: validation.requiredvalidation
    },
    notes: {
        type: String,
        trim: true,
        maxlength: validation.lengthFiveThousand,
        default: ''
    },
    timeSpent: {
        type: String,
        trim: true,
        default: ''
    },
    reviewedBy: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: validation.requiredvalidation
    }],
    isAdditionalCost: {
        type: Boolean,
        trim: true
    },
    need: {
        type: String,
        trim: true
    },
    additionalCost: {
        type: Number,
        trim: true
    },
    gdSource: [{
        type: Schema.Types.ObjectId,
        ref: 'GDSources'
    }],
    reviewID: {
        type: String,
        trim: true,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('ProgramReview', ParticipantProgramReviewSchema);
var ProgramReview = mongoose.model('ProgramReview').schema;

var ParticipantCaseMgntReviewSchema = new Schema({
    topic: {
        type: String,
        trim: true,
        default: ''
    },
    contactType: {
        type: String,
        trim: true,
        default: ''
    },
    date: {
        type: Date,
        trim: true
    },
    anyRerrals: {
        type: String,
        trim: true
    },
    supplier: {
        type: Schema.Types.ObjectId,
        ref: 'Supplier'

    },
    reasonForReferral: {
        type: String,
        trim: true,
        default: ''
    },
    followUp: {
        type: Date,
        trim: true
    },
    isnonAccountUser: {
        type: Boolean,
    },
    reviewedBy: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: validation.requiredvalidation
    }],

    nonUserReviewedBy: [{
        type: Schema.Types.ObjectId,
        ref: 'NonAccountUser',
        required: validation.requiredvalidation
    }],
    meetingNotes: {
        type: String,
        trim: true,
        maxlength: validation.lengthFiveThousand,
        default: ''
    },
    timeSpent: {
        type: String,
        trim: true,
        default: ''
    },
    isDirectService: {
        type: Boolean,
        trim: true
    },
    isAdditionalCost: {
        type: Boolean,
        trim: true
    },
    need: {
        type: String,
        trim: true
    },
    additionalCost: {
        type: Number,
        trim: true
    },
    gdSource:[ {
        type: Schema.Types.ObjectId,
        ref: 'GDSources'
        /*required : validation.requiredvalidation*/
    }],
    followupEventID: {
        type: Schema.Types.ObjectId,
        ref: 'TodoList'
    },
    reviewID: {
        type: String,
        trim: true,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('CaseMgntReview', ParticipantCaseMgntReviewSchema);
var CaseMgntReview = mongoose.model('CaseMgntReview').schema;

var ParticipantIncidentMgntSchema = new Schema({
    date: {
        type: Date,
        trim: true
    },
    incidentName: {
        type: String,
        trim: true
    }, typeOfIncident: {
        type: String,
        trim: true
    },
    othertypeOfIncident: {
        type: String,
        trim: true
    },
    resolutionSteps: {
        type: String,
        trim: true,
        default: ''
    },
    incidentNote: {
        type: String,
        trim: true,
        maxlength: validation.lengthoneThousandFiveHundred,
        default: ''
    },
    involvedPerson: {
        type: Number,
        trim: true
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
})
mongoose.model('IncidentMgnt', ParticipantIncidentMgntSchema);
var IncidentMgnt = mongoose.model('IncidentMgnt').schema;

var ParticipantInmateProgramSchema = new Schema({

    program: {
        type: Schema.Types.ObjectId,
        ref: 'InternalProgramName',
        required: validation.requiredvalidation
    },
    completedAt: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        maxlength: validation.addresslength
    },
    dateCompleted: {
        type: Date,
        trim: true
        /*required : validation.requiredvalidation*/
    },
    notes: {
        type: String,
        trim: true,
        maxlength: validation.noteslengthhealth,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('InmateProgram', ParticipantInmateProgramSchema);
var InmateProgram = mongoose.model('InmateProgram').schema;

/**
 * Participant Schema
 */

var ParticipantSchema = new Schema({

    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    firstname: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        match: validation.regexpName,
        maxlength: validation.namelength
    },
    middlename: {
        type: String,
        trim: true,
        default: '',
        maxlength: validation.namelength
    },
    lastname: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        /*match : validation.regexpName,*/
        maxlength: validation.namelength
    },
    participantIDNumber: {
        type: String,
        trim: true,
        default: ''
    },
    othername: {
        type: String,
        trim: true,
        match: validation.regexpName,
        maxlength: validation.namelength
    },
    phone: [{
        phoneNum: {
            type: String,
            trim: true,
            match: validation.regexpPhone
        },
        phoneType: {
            type: String,
            trim: true
        }
    }],
    state_federal: {
        type: String,
        trim: true,
        maxlength: validation.lengthThirty
    },
    ssn: {
        type: String,
        trim: true,
        match: validation.regexpSSN,
        default: ''
    },
    birthdate: {
        type: Date,
        trim: true,
        required: validation.requiredvalidation
    },
    age: {
        type: Number,
        trim: true
    },
    gender: {
        type: Schema.Types.ObjectId,
        ref: 'Gender',
        required: validation.requiredvalidation
    },
    race: {
        type: Schema.Types.ObjectId, ref: 'Race',
        required: validation.requiredvalidation
    },
    religion : {
        type: Schema.Types.ObjectId,
        ref: 'Religion'
    },
    serviceRegions: [{
        type: Schema.Types.ObjectId,
        ref: 'Region'
    }],
    region: {
        type: Schema.Types.ObjectId,
        required: validation.requiredvalidation,
        ref: 'Region',
    },
    regionUpdated: {
        type: Boolean
    },
    maritalstatus: {
        type: Schema.Types.ObjectId, ref: 'MaritalStatus',
        // required: validation.requiredvalidation
    },
    isVoterReg: {
        type: Boolean
    },
    gangaffiliation: {
        type: String,
        trim: true
    },
    isRhp: {
        type: Boolean
    },
    country: {
        type: String,
        trim: true
    },
   /* snapEligibility: {
        type: Boolean
    },*/
    driverLicense : {
        type: String,
        trim: true,
        default: ''
    },
    hasDependents: {
        type: Boolean
    },
    dependents: [
        {
            dependentName: {
                type: String,
                trim: true,
                default: ''
            },
            dependentBirthdate: {
                type: Date,
                trim: true,
                default: ''
            },
            dependentFather: {
                type: String,
                trim: true
            },
            dependentMother: {
                type: String,
                trim: true
            },
            hasExistCustodialArrangement: {
                type: Boolean
            },
            specifyCustodyArrangement: {
                type: String,
                trim: true
            },
            isChildSupport: {
                type: Boolean
            },
            childSupport: {
                type: String,
                trim: true
            },
            childSupportAmount: {
                type: Number,
                trim: true
            },
            hasLitigation: {
                type: Boolean
            },
            litigations: [
                {
                    courtDate: {
                        type: Date,
                        trim: true,
                        default: ''
                    },
                    location: {
                        type: String,
                        trim: true,
                        default: ''
                    }
                }
            ],
            litigationEventID: {
                type: Schema.Types.ObjectId,
                ref: 'TodoList'
            }
        }
    ],
    supervisors: [
        {
            supervisorID: {
                type:Schema.Types.ObjectId ,
                ref: 'Supervisor'
            },
            typeWhere: {
                type: String,
                trim: true,
                default: ''
            },
            officerName: {
                type: String,
                trim: true,
                default: ''
            },
            officerNumber: {
                type: String,
                trim: true,
                default: ''
            },
            cellNumber: {
                type: String,
                trim: true,
                default: '',
                match: validation.regexpPhone
            },
            email: {
                type: String,
                trim: true,
                default: '',
                match : validation.regexpEmail,
            }
        }
    ],
    hasActiveMedicalInsurance: {
        type: Boolean
    },
    medicalInsurance: [
        {
            policyNumber: {
                type: String,
                trim: true
            },
            insuranceCarrier: {
                type: Schema.Types.ObjectId,
                ref: 'InsuranceCarrier'
            },
            specifyInsuranceCarrierOther: {
                type: String,
                trim: true
            }
        }
    ],
    isQualifyDC: {
        type: Boolean
    },
    disabilityStatus: {
        type: String,
        trim: true
    },
    disabilityAmount: {
        type: String,
        trim: true
    },
    nativeLang: {
        type: Schema.Types.ObjectId, ref: 'NativeLanguage',
       /* required: validation.requiredvalidation*/
    },
    veteran: {
        type: String,
        trim: true,
        // required: validation.requiredvalidation
    },
    militaryID: {
        type: String,
        trim: true,
        default: ''
    },
    status: {
        type: String,
        trim: true,
        default: ''
    },
    branch: {
        type: String,
        trim: true,
        default: ''
    },
    isAssistanceRequired: {
        type: String,
        trim: true,
        default: ''
    },
    requiredAssistance: [{
        type: String,
        trim: true,
        default: ''
    }],
    homeless: {
        type: String,
        trim: true,
        // required: validation.requiredvalidation
    },
    homelessnotes: {
        type: String,
        trim: true,
        default: ''
    },
    requiredAssistanceOther: {
        type: String,
        trim: true,
        default: ''
    },
    isDirectServiceRequired: {
        type: String,
        trim: true,
        default: ''
    },
    requiredDirectService: [{
        type: String,
        trim: true,
        default: ''
    }],
    haveCurrentIncome: {
        type: String,
        trim: true,
        default: ''
    },
    incomes: [
        {
            monthlyIncome: {
                type: Number,
                trim: true,
                maxlength: validation.costlength
            },
            currentIncome: {
                type: String,
                trim: true
            },
            currentIncomeOther: {
                type: String,
                trim: true
            }
        }
    ],
    haveFinancialOb: {
        type: Boolean
    },
    obligations: [
        {
            financialOb: {
                type: String,
                trim: true
            },
            financialObAmount: {
                type: String,
                trim: true
            },
            financialObTime: {
                type: String,
                trim: true
            },
            financialObStartDate: {
                type: Date
            },
            financialObEndDate: {
                type: Date
            }
        }
    ],
    eligibleFS: {
        type: Boolean
    },
    receiveFS: {
        type: Boolean
    },
    fsAmount: {
        type: String,
        trim: true
    },
    bankname : {
        type: String,
        trim: true,
        default: ''
    },
    routingnumber : {
        type: String,
        trim: true,
        default: ''
    },
    accountnumber : {
        type: String,
        trim: true,
        default: ''
    },
    haveLCDisability: {
        type: Boolean
    },
    lcDisability: {
        type: String,
        trim: true
    },
    currentLegalStatus: {
        type: String,
        trim: true,
        default: ''
    },
    placementReason: {
        type: Schema.Types.ObjectId,
        ref: 'RFPlacement'
    },
    referralSource: {
        type: Schema.Types.ObjectId,
        ref: 'ReferralSource'
    },
    skillsset: [{
        type: Schema.Types.ObjectId,
        ref: 'SkillsSet'
    }],
    isActive: {
        type: Boolean
    },
    redFlag: {
        type: Boolean
    },
    statusChangeDate: {
        type: Date
    },
    assignedTo: [{
        userID: {
            type: Schema.Types.ObjectId,
            trim: true,
            ref: 'User'
        },
        roleID: {
            type: Schema.Types.ObjectId,
            trim: true,
            ref: 'Role'
        }
    }],
    underSupervision: {
        type: Boolean
    },
    participantOn: {
        type: String,
        trim: true,
        default: ''
    },
    managerAssigned: {
        type: Boolean
    },
    photo: {
        type: String,
        trim: true,
        default: ''
    },
    notes: {
        type: String,
        trim: true,
        maxlength: validation.noteslengthclient,
        default: ''
    },
    admitDate: {
        type: Date,
        trim: true
    },
    dischargeDate: {
        type: Date,
        trim: true
    },
    reasonforDischarge: {
        type: String,
        trim: true,
        default: ''
    },
    hasContributions: {
        type: Boolean
    },
    contributions: [
        {
            expense: {
                type: String,
                trim: true
            },
            amount: {
                type: Number,
                trim: true
            },
            paidDate: {
                type: Date
            },
        }],
    netInvestment: {
        type: Number,
    },
    totalExpenses: {
        type: Number,
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    sourcesystemid: {
        type: String,
        trim: true,
        maxlength: validation.addresslength,
    },

    haveFirearm: {
        type: Boolean
    },
    firearm: {
        type: String,
        trim: true,
    },
    nrcdate: {
        type: Date,
        trim: true
    },
    gunshots: {
        type: String,
        trim: true,
    },
    haveShot: {
        type: Boolean
    },
    shot: {
        type: String,
        trim: true,
    },
    notesSection: {
        type: String,
        trim: true,
    },
    havePhysicalAltercation: {
        type: Boolean
    },
    physicalAltercation: {
        type: String,
        trim: true,
    },
    isGangAfflicationRequired: {
        type: Boolean
    },
    transferRegion: [
        {
            fromRegion: {
                type: Schema.Types.ObjectId,
                trim: true,
                ref: 'Region',
            },
            toRegion: {
                type: Schema.Types.ObjectId,
                trim: true,
                ref: 'Region',
            },
            transferDate: {
                type: Date,
                trim: true
            },
            created: {
                type: Date,
                trim: true
            },
            createdBy: {
                type: Schema.Types.ObjectId,
                ref: 'User'
            },
            updated: {
                type: Date,
                trim: true
            },
            updatedBy: {
                type: Schema.Types.ObjectId,
                ref: 'User'
            }
        }],

    addresses: [ParticipantAddress],
    educations: [ParticipantEducation],
    employments: [Employment],
    chronicillnesses: [ChronicIllness],
    physicalDisabilities: [PhysicalDisability],
    mentalhealths: [MentalHealth],
    criminaljusticehistory: [Criminaljusticehistory],
    prereleasecontacts: [PrereleaseContactInfo],
    assignments: [Assignment],
    substanceabuses: [SubstanceAbuse],
    custodyreviews: [CustodyReview],
    inmateprograms: [InmateProgram],
    programreviews: [ProgramReview],
    caseMgntReviews: [CaseMgntReview],
    incidentMgnts: [IncidentMgnt],
    assessments: [Assessment],
    custNotes: [ParticipantNotes],
    custAssessments: ParticipantAssessments,
    custFollowup: ParticipantFollowup,
    custOutcomeExit:ParticipantOutcomeExit,
    custEmpEduCredential:ParticipantEmpEduCredential,
    custTrainingService:ParticipantTrainingService,
    custCoreService:ParticipantCoreService,
    custWIOACriminalJustice:ParticipantWIOACriminalJustice,
    custEmpEduPublicAssistance:ParticipantEmpEduPublicAssistance,
    custDemographic:ParticipantDemographic,
    custCBIPrograms: [ParticipantcbiProgram],
    custLiteYouth: ParticipantLiteYouth,
    assessmentToken:[ {
        assmnttype: {type: String, trim: true},
        id: {type: String, trim: true},
        expiry: {type: Date, trim: true},
        by: {type: Schema.Types.ObjectId, ref: 'User'}
    }],
});
ParticipantSchema.index({
    clientID: 1,
    firstname: 1,
    middlename: 1,
    lastname: 1,
    birthdate: 1
}, {unique: true}, {dropDups: true});
mongoose.model('Participant', ParticipantSchema);

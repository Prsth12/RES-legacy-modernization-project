'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant MentalHealth Schema
 */
var ParticipantMentalHealthSchema = new Schema({
	
	isMentalHealthHistory: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	mentalHealthHistory: {
		type: String,
		trim: true,
		default: ''
	},
	isHospitalized: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	hospitalized: {
		type: String,
		trim: true,
		default: ''
	},
	isFamilyHistory: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	familyHistory: {
		type: String,
		trim: true,
		default: ''
	},
	diagnoses: {
		type: String,
		trim: true,
		required : validation.requiredvalidation,
		/*match : validation.regexpName,*/
		maxlength : validation.lookupprogramlength
	},
	receivingTreatment: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	typeOfTreatment: {
		type: String,
		trim: true,
		/*match : validation.regexpName,*/
		maxlength : validation.addresslength,
		default: ''
	},
	treatmentFacility: {
		type: String,
		trim: true,
		/*match : validation.regexpName,*/
		maxlength : validation.addresslength,
		default: ''
	},
	location: {
		type: String,
		trim: true,
		maxlength : validation.addresslength,
		default: ''
	},
	contact: {
		type: String,
		trim: true,
		maxlength : validation.addresslength,
		default: ''
	},
	treatmentDuration: {
		type: String,
		trim: true,
		maxlength : validation.addresslength,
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
	iscoexistingDisorders: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	coexistingDisorders: {
		type: String,
		trim: true,
		default: ''
	},
    whenEvaluated : {
        type: String,
        trim: true
	},
    evaluatedClinic : {
        type: String,
        trim: true
	},
    isSlefHarm : {
        type: String,
        trim: true
	},
	iscriminalOffense: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	criminalOffense: {
		type: String,
		trim: true,
		default: ''
	},
	isScreening: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	screening: {
		type: String,
		trim: true,
		default: ''
	},
	hasCounterMedications: {
		type: String,
		trim: true,
		required : validation.requiredvalidation
	},
	counterMedications: [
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
	notes: {
		type: String,
		trim: true,
		maxlength : validation.noteslengthhealth,
		default: ''
	},
    hasSuicidalIdeationHstry: {
        type: String,
        trim: true,
        default: ''
	},
    hasPastSuicideAttempts: {
        type: String,
        trim: true,
        default: ''
    },
    pastSuicideAttemptsCount: {
        type: Number,
        trim: true,
        default: 0
    },
    lastSuicideAttemptDate: {
        type: Date,
        trim: true
    },
    previousAttemptsMethods: {
        type: String,
        trim: true,
        default: ''
    },
    isFurtherAssmtNeeded: {
        type: String,
        trim: true,
        default: ''
    },
    hasHomicidalIdeationHstry: {
        type: String,
        trim: true,
        default: ''
    },
    hasCurrentHomicidalIdeation: {
        type: String,
        trim: true,
        default: ''
    },
    isFurtherAssmtOrDutyWarnNeeded: {
        type: String,
        trim: true,
        default: ''
    },
    hasSelfInjuriousBhvrHstry: {
        type: String,
        trim: true,
        default: ''
    },
    lastSelfInflictedInjuryDate: {
        type: Date,
        trim: true
    },
	created : {
		type : Date,
		trim : true
	},
	createdBy : {
		type:  Schema.Types.ObjectId,
		ref: 'User'
	},
	updated : {
		type : Date,
		trim : true
	},
	updatedBy : {
		type:  Schema.Types.ObjectId,
		ref: 'User'
	}
});

mongoose.model('MentalHealth', ParticipantMentalHealthSchema);
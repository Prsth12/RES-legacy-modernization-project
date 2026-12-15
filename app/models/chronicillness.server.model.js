'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Physical Health ChronicIllness Schema
 */
var ChronicIllnessSchema = new Schema({
	
	illness: {
		type: String,
		trim: true,
		required : validation.requiredvalidation,
		match : validation.regexpName,
		maxlength : validation.citylength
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
    medicalEquipmentNeed:{
        type: String,
        trim: true,
        default:''
    },
    medicalEquipments:[{
        type: String,
        trim: true
    }],
    medicalEquipmentsOther:{
        type: String,
        trim: true,
        default:''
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
    isCIScreening: {
        type: String,
        trim: true,
    },
    ciScreening: {
        type: String,
        trim: true,
        default: ''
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

mongoose.model('ChronicIllness', ChronicIllnessSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;

/**
 * Assessment Questions Backup Schema
 *
 */
var AnswerBackupSchema = new Schema({

	name : {
		type: String,
		trim: true,
		default: ''
	},
	answered : {
		type: Schema.Types.Mixed,
		trim: true,
		default: false
	},
	specify : {
		type: Boolean,
		trim: true,
		default: false
	},
	specifyAns : {
		type: String,
		trim: true,
		default: ''
	},
	value: {
        type: Number,
        default: 0
	}
});

mongoose.model('AnswerBackup', AnswerBackupSchema);
var AnswerBackup = mongoose.model('AnswerBackup').schema;


var AssessmentQuestionsBackupSchema = new Schema({

	type : {
		type: String,
		trim: true,
		default: ''
	},
	question : {
		type: String,
		trim: true,
		default: ''
	},
	questionType : {
		type: String,
		trim: true,
		default: ''
	},
	order : {
        type: Number,
		default: 0
	},
	category : {
		type: String,
		trim: true,
		default: ''
	},
    needAnalysis: {
        type: Boolean,
        trim: true,
        default: false
	},
    needCategory: {
        type: String,
        trim: true
    },
    specialCategory: {
        type: String,
        trim: true
    },
	needAnalysisReq:{
		type: {
            type: String,
            trim: true
		},
        category: {
            type: String,
            trim: true
        }
	},
    categoryInfo:[{
        type: String,
        trim: true
    }],
	answer: [AnswerBackup]
});

mongoose.model('AssessmentQuestionsBackup', AssessmentQuestionsBackupSchema);



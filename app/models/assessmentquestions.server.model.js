'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;

/**
 * Assessment Questions  Schema
 *
 */
var AnswerSchema = new Schema({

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

mongoose.model('Answer', AnswerSchema);
var Answer = mongoose.model('Answer').schema;


var AssessmentQuestionsSchema = new Schema({

	clientID : {
		type:  Schema.Types.ObjectId,
		ref: 'Client'
	},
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
		/*trim: true,*/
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
    rnrSkip: {
        type: Boolean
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
	},
    categoryInfo:[{
        type: String,
        trim: true
    }],
	answer: [Answer]
});

mongoose.model('AssessmentQuestions', AssessmentQuestionsSchema);



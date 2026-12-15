'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;

/**
 * Casemanagement questions Schema
 */
var CasemanagementquestionsSchema = new Schema({
	question : {
		type: String,
		trim: true,
		default: ''
	},
	quesType : {
		type: String,
		trim: true,
		default: ''
	},
	options : [{
		type: String,
		trim: true,
		default: ''
	}],
	quesOrder: {
		type: Number,
		trim: true,
		default: ''
	},
	status : {
		type: String,
		trim: true,
		default: ''
	},
	created : {
		type: Date,
		trim: true,
		default: ''
	},
	createdBy : {
		type: String,
		trim: true,
		default: ''
	},
	updated: {
		type: Date,
		trim: true,
		default: Date.now
	},
	updatedBy : {
		type: String,
		trim: true,
		default: ''
	}
});

mongoose.model('Casemanagementquestions', CasemanagementquestionsSchema);
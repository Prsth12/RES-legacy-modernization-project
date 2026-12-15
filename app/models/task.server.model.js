'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Initiative Schema
 */
var TaskSchema = new Schema({

	clientID : {
		type:  Schema.Types.ObjectId,
		ref: 'Client'
	},
	taskName: {
		type: String,
		trim: true,
		match : validation.regexpName,
		maxlength : validation.noteslength,
		required: validation.requiredvalidation
	},
	dueByDate:{
		type:Date,
		trim:true,
	},
	notes: {
		type: String,
		trim: true,
		maxlength : validation.additionalnoteslength,
		default: ''
	},
	assignedTo: [{
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: validation.requiredvalidation
	}],
	status: {
		type: Schema.Types.ObjectId,
		trim: true,
		required: validation.requiredvalidation
	},
	priority: {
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

mongoose.model('Task', TaskSchema);
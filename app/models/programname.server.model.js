'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Program Name Schema
 */
var ProgramNameSchema = new Schema({
	clientID : {
		type:  Schema.Types.ObjectId, ref: 'Client'
	},
	programNameCode: {
		type: String,
		trim: true,
		default: ''
	},
	programNameDesc: {
		type: String,
		trim: true,
		required : validation.requiredvalidation,
		match : validation.regexpLookup,
		maxlength : validation.lookupprogramlength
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

ProgramNameSchema.index({clientID : 1, programNameDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('ProgramName', ProgramNameSchema);
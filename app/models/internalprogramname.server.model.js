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
var InternalProgramNameSchema = new Schema({
	clientID : {
		type:  Schema.Types.ObjectId, ref: 'Client'
	},
	internalProgramNameCode: {
		type: String,
		trim: true,
		default: ''
	},
	internalProgramNameDesc: {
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

InternalProgramNameSchema.index({clientID : 1, internalProgramNameDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('InternalProgramName', InternalProgramNameSchema);
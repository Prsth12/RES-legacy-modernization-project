'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Job Code Schema
 */
var JobCodeSchema = new Schema({
	clientID : {
		type:  Schema.Types.ObjectId, ref: 'Client'
	},
	jobCode: {
		type: String,
		trim: true,
		default: ''
	},
	jobDesc: {
		type: String,
		trim: true,
		required : validation.requiredvalidation,
		match : validation.regexpLookup,
		maxlength : validation.lookuplength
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

JobCodeSchema.index({clientID : 1, jobDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('JobCode', JobCodeSchema);
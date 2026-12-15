'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Education Schema
 */
var ParticipantEducationSchema = new Schema({
	schoolName: {
		type: String,
		trim: true,
		match : validation.regexpOrgName,
		maxlength : validation.emaillength
	},
	city: {
		type: String,
		trim: true,
		match : validation.regexpName,
		maxlength : validation.citylength
	},
	state: {
		type:  Schema.Types.ObjectId,
		trim: true,
		ref: 'State',
	},
	year: {
		type: Number,
		trim: true
	},
	diplomaOrCertification: {
		type: String,
		trim: true,
		default: ''
	},
	diplomaOrCertificationOthers: {
		type: String,
		trim: true,
		default: ''
	},
	startDate:{
		type: Date,
		trim: true
	},
	endDate:{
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
	},
    gedCertifications: [
		{
			status: {
				type: String,
				trim: true,
				default: ''
			},
			course: {
				type: String,
				trim: true,
				default: ''
			},
			finalGpa: {
				type: Number,
				trim: true
			},
			courseComponentGpa: {
				type: Number,
				trim: true
			},
		}
	],

});

mongoose.model('ParticipantEducation', ParticipantEducationSchema);
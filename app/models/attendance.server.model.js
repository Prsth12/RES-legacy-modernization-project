'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Attendance Schema.
 */

var LogSchema = new Schema({
	date : {
		type : Date,
		trim : true
	},
	status : {
		type: String,
		trim: true,
		default: ''
	},
    caseNotes: {
        type : String,
        trim : true,
        default:''
    }
});

mongoose.model('Log', LogSchema);
var Log = mongoose.model('Log').schema;


var AttendanceSchema = new Schema({

	clientID : {
		type:  Schema.Types.ObjectId,
		ref: 'Client'
	},
	participant : {
		type : Schema.Types.ObjectId,
		ref : 'Participant'
	},
	initiativeID:{
        type : Schema.Types.ObjectId,
        ref: 'Initiative'
	},
	assignmentID : {
        type : Schema.Types.ObjectId,
        required : validation.requiredvalidation
	},
	region: {
		type: Schema.Types.ObjectId,
		trim: true,
		ref: 'Region'
	},
	/*initiative :{
		type : Schema.Types.ObjectId,
		ref : 'Initiative'
	},
	supplier : {
		type : Schema.Types.ObjectId,
		ref : 'Supplier'
	},
    track : {
        type : String,
		trim : true
    },*/
    /*caseNotes:{
        type : String,
        trim : true,
        default:''
    },*/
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
	log: [Log]
});

mongoose.model('Attendance', AttendanceSchema);



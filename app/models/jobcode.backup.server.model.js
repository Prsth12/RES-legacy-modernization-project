'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;


/**
 * Job Code Backup Schema
 */
var JobCodeBackupSchema = new Schema({
	jobCode: {
		type: String,
		trim: true,
		default: ''
	},
	jobDesc: {
		type: String,
		trim: true,
		default: ''
	}
});

mongoose.model('JobCodeBackup', JobCodeBackupSchema);
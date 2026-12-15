'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;

/**
 * Module Schema
 */
var ModuleSchema  = new Schema({
	moduleName : {
		type: String, trim: true, required : true
	},
	moduleDesc : {
		type: String, trim: true
	}
});

mongoose.model('Module', ModuleSchema);

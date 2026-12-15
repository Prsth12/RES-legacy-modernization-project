'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema;
var validation = require('../validation');


var CustomReportHistorySchema = new Schema({
    clientID: {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    reportName: {
        type: String,
        trim: true,
        default: ''
    },
    category: {
		type: String,
		trim: true,
		default: ''
	},
	query: {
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
	}
});

mongoose.model('CustomReportHistory', CustomReportHistorySchema);
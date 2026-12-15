'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var AssignmentStatusBackupSchema = new Schema({
    assignmentstatusCode: {
        type: String,
        trim: true,
        default: ''
    },
    assignmentstatusDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('AssignmentStatusBackup', AssignmentStatusBackupSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var EmploymentTypeBackupSchema = new Schema({
    employmenttypeCode: {
        type: String,
        trim: true,
        default: ''
    },
    employmenttypeDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('EmploymentTypeBackup', EmploymentTypeBackupSchema);
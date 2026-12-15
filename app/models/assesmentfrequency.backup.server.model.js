'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var AssessmentFrequencyBackupSchema = new Schema({
    assessmentfrequencyCode: {
        type: String,
        trim: true,
        default: ''
    },
    assessmentfrequencyDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('AssessmentFrequencyBackup', AssessmentFrequencyBackupSchema);
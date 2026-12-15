'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var MaritalStatusBackupSchema = new Schema({
    mstatusCode: {
        type: String,
        trim: true,
        default: ''
    },
    mstatusDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('MaritalStatusBackup', MaritalStatusBackupSchema);
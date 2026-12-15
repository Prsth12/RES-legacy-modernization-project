'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


/**
 * Program Name Backup Schema
 */
var ProgramNameBackupSchema = new Schema({
    programNameCode: {
        type: String,
        trim: true,
        default: ''
    },
    programNameDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('ProgramNameBackup', ProgramNameBackupSchema);
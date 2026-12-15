'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var StateBackupSchema = new Schema({
    stateCode: {
        type: String,
        trim: true,
        default: ''
    },
    stateDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('StateBackup', StateBackupSchema);
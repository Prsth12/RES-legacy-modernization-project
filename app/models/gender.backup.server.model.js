'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var GenderBackupSchema = new Schema({
    genderCode: {
        type: String,
        trim: true,
        default: ''
    },
    genderDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('GenderBackup', GenderBackupSchema);
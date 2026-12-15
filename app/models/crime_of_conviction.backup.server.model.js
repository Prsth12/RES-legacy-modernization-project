'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var CrimeOfConvBackupSchema = new Schema({
    cocCode: {
        type: String,
        trim: true,
        default: ''
    },
    cocDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('CrimeOfConvBackup', CrimeOfConvBackupSchema);
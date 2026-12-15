'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var ResidenceTypeBackupSchema = new Schema({
    residenceTypeCode: {
        type: String,
        trim: true,
        default: ''
    },
    residenceTypeDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('ResidenceTypeBackup', ResidenceTypeBackupSchema);
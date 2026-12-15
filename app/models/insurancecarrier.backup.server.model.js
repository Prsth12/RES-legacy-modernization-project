'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var InsuranceCarrierBackupSchema = new Schema({
    /*genderCode: {
        type: String,
        trim: true,
        default: ''
    },*/
    insuranceCarrier: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('InsuranceCarrierBackup', InsuranceCarrierBackupSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var RFPlacementBackupSchema = new Schema({

    rfPlacementDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('RFPlacementBackup', RFPlacementBackupSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var GoalsBackupSchema = new Schema({

    goalDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('GoalsBackup', GoalsBackupSchema);
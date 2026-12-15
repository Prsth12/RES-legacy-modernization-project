'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


/**
 * RaceLookup Schema
 */
var RaceBackupSchema = new Schema({
    raceCode: {
        type: String,
        trim: true,
        default: ''
    },
    raceDesc: {
        type: String,
        trim: true,
        default: ''
    }
});

mongoose.model('RaceBackup', RaceBackupSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

/**
 * criminal justice infoSchema
 */
var CourtHearingsSchema = new Schema({
    courthearingsID: {
        type: String,
        trim: true,
    },
    date:{
        type: String,
        trim: true,
    },
    intialhearings:{
        type: String,
        trim: true,
    },
    phaseone:{
        type: String,
        trim: true,
    },
    phasetwo:{
        type: String,
        trim: true,
    },
    phasethree:{
        type: String,
        trim: true,
    }
});

mongoose.model('CourtHearings', CourtHearingsSchema);
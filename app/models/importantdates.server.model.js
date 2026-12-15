'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var ImportantDatesSchema = new Schema({
    dateDesc: {
        type: String,
        trim: true,
        default: ''
    },
    type: {
        type: String,
        trim: true
    },
    date : {
        type : Date,
        trim : true
    }
});

mongoose.model('ImportantDates', ImportantDatesSchema);
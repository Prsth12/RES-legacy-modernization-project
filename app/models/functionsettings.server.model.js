'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


/**
 * Function Setting Schema
 * Used to client specific functionality enable/disable
 */
var FunctionSettingsSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    functionCode: {
        type: String,
        trim: true
    },
    functionDesc: {
        type: String,
        trim: true
    },
    enabled: {
        type: Boolean,
        default: false
    }
});

mongoose.model('FunctionSettings', FunctionSettingsSchema);
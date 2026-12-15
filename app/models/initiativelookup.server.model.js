'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Initiative Lookup Schema
 */

var InitiativeLookupSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    initiative: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        maxlength : validation.lookupprogramlength
    },
    program: {
        type: Schema.Types.ObjectId,
        ref: 'ProgramName',
        required : validation.requiredvalidation
    },
    created : {
        type : Date,
        trim : true
    },
    createdBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    updated : {
        type : Date,
        trim : true
    },
    updatedBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    }
});

InitiativeLookupSchema.index({ clientID: 1, initiative: 1, program: 1}, { unique: true }, {dropDups : true});
mongoose.model('InitiativeLookup', InitiativeLookupSchema);
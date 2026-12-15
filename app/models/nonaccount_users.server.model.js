'use strict';

/**
 * Module dependencies.
 */
var mongoose    = require('mongoose'),
    Schema      = mongoose.Schema;
var validation  = require('../validation');

/**
 * Non Account Users Schema
 */
var NonAccountUserSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    firstName: {
        type: String,
        trim: true,
        required: validation.requiredvalidation,
        match: validation.regexpName,
        maxlength: validation.namelength
    },
    lastName: {
        type: String,
        trim: true,
        default: ''
    },
    roleType: {
        type: String,
        trim: true,
        default: ''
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

mongoose.model('NonAccountUser', NonAccountUserSchema);


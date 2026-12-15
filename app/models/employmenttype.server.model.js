'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Assignment Status Lookup Schema
 */
var EmploymentTypeSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    employmenttypeCode: {
        type: String,
        trim: true,
        default: ''
    },
    employmenttypeDesc: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpLookup,
        maxlength : validation.lookuplength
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

EmploymentTypeSchema.index({clientID : 1, employmenttypeDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('EmploymentType', EmploymentTypeSchema);
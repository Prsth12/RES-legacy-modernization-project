'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Assessment Frequency Lookup Schema
 */
var AssessmentFrequencySchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    assessmentfrequencyCode: {
        type: String,
        trim: true,
        default: ''
    },
    assessmentfrequencyDesc: {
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

AssessmentFrequencySchema.index({clientID : 1 , assessmentfrequencyDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('AssessmentFrequency', AssessmentFrequencySchema);
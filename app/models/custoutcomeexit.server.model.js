'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant outcomeExit Schema
 */
var ParticipantOutcomeExitSchema = new Schema({
    housingStatus  : {
        type: String,
        trim: true,
    },
    alcoholDrug: {
        type: String,
        trim: true,
    },
    reArrestedNewCrime : {
        type: String,
        trim: true,
    },
    reArrestedPreviousCrime : {
        type : String,
        trim : true
    },
    reIncarcerated: {
        type: String,
        trim: true
    },
    notRearrested: {
        type: String,
        trim: true,
    },
    dateofArrested : {
        type: Date,
        trim: true,
    },
    convictedCrime : {
        type: String,
        trim: true,
    },
    dateofreIncarcerated: {
        type: Date,
        trim: true,
    },
    dateOfProgramExit  : {
        type: Date,
        trim: true,
    },
    dateOfChargesDropped  : {
        type: Date,
        trim: true,
    },
    successfulExit : {
        type: String,
        trim: true,
    },
    otherReasonOfExit  : {
        type: String,
        trim: true,
    },
    accountabilityExit : {
        type: String,
        trim: true,
    },
    homePlacement  : {
        type: String,
        trim: true,
    },
    recordsExpunged  : {
        type: String,
        trim: true,
    },
    dateofcrimeAfterEnrollment  : {
        type: Date,
        trim: true,
    },
    typeofCrime  : {
        type: String,
        trim: true,
    },
    convictedProbation  : {
        type: String,
        trim: true,
    },
    reachedProbation  : {
        type: String,
        trim: true,
    },
    IncarceratedEnrollment  : {
        type: String,
        trim: true,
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
    },
});

mongoose.model('ParticipantOutcomeExit', ParticipantOutcomeExitSchema);
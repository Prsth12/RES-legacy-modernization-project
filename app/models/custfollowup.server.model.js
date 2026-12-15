'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Followup Schema
 */
var ParticipantFollowupSchema = new Schema({
    employedIn1stQ : {
        type: String,
        trim: true,
    },
    typeOfEmployment1stQ: {
        type: String,
        trim: true,
    },
    totalWages1stQ: {
        type: Number,
        trim: true,
    },
    employedIn2ndQ : {
        type : String,
        trim : true
    },
    typeOfEmployment2ndQ: {
        type: String,
        trim: true
    },
    totalWages2ndQ: {
        type: Number,
        trim: true,
    },
    occupationalCodeSecondQ:{
        type: String,
        trim: true
    },
    employedIn3rdQ : {
        type: String,
        trim: true,
    },
    typeOfEmployment3rdQ: {
        type: String,
        trim: true,
    },
    totalWages3rdQ: {
        type: Number,
        trim: true,
    },
    employedIn4thQ : {
        type: String,
        trim: true,
    },
    typeOfEmployment4thQ: {
        type: String,
        trim: true,
    },
    totalWages4thQ: {
        type: Number,
        trim: true,
    },
    retentionWith2nd4thQ : {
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

mongoose.model('ParticipantFollowup', ParticipantFollowupSchema);
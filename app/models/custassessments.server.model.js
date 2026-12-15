'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Assessments Schema
 */
var ParticipantAssessmentsSchema = new Schema({
    catOfAssessment1: {
        type: String,
        trim: true,
    },
    dateOfPreTestScore1: {
        type: Date,
        trim: true,
    },
    preTestScore1: {
        type: Number,
        trim: true,
    },
    eductionalPreTest1: {
        type: String,
        trim: true
    },
    dateOfPostTestScore1 : {
        type : Date,
        trim : true
    },
   postTestScore1: {
        type: Number,
        trim: true
    },
   eductionalPostTest1: {
        type: String,
        trim: true
    },
    catOfAssessment2: {
        type: String,
        trim: true,
    },
    dateOfPreTestScore2: {
        type: Date,
        trim: true,
    },
    preTestScore2: {
        type: Number,
        trim: true,
    },
    eductionalPreTest2: {
        type: String,
        trim: true
    },
    dateOfPostTestScore2 : {
        type : Date,
        trim : true
    },
    postTestScore2: {
        type: Number,
        trim: true
    },
    eductionalPostTest2: {
        type: String,
        trim: true
    },
    catOfAssessment3: {
        type: String,
        trim: true,
    },
    dateOfPreTestScore3: {
        type: Date,
        trim: true,
    },
    preTestScore3: {
        type: Number,
        trim: true,
    },
    eductionalPreTest3: {
        type: String,
        trim: true
    },
    dateOfPostTestScore3 : {
        type : Date,
        trim : true
    },
    postTestScore3: {
        type: Number,
        trim: true
    },
    eductionalPostTest3: {
        type: String,
        trim: true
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

mongoose.model('ParticipantAssessments', ParticipantAssessmentsSchema);
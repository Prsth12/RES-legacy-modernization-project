'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Training Service Schema
 */
var ParticipantTrainingServiceSchema = new Schema({
    receivedTraining1: {
        type: String,
        trim: true,
    },
    dateOfEnteredtTng1: {
        type: Date,
        trim: true,
    },
    typeofTraining1: {
        type: String,
        trim: true,
    },
    occupSkillsTngCode1: {
        type: String,
        trim: true
    },
    trainingCompleted1: {
        type: String,
        trim: true,
    },
    dateOfCompleted1 : {
        type : Date,
        trim : true
    },
    dateOfEnteredtTng2: {
        type: Date,
        trim: true,
    },
    typeofTraining2: {
        type: String,
        trim: true,
    },
    occupSkillsTngCode2: {
        type: String,
        trim: true
    },
    trainingCompleted2: {
        type: String,
        trim: true,
    },
    dateOfCompleted2 : {
        type : Date,
        trim : true
    },
    dateOfEnteredtTng3: {
        type: Date,
        trim: true,
    },
    typeofTraining3: {
        type: String,
        trim: true,
    },
    occupSkillsTngCode3: {
        type: String,
        trim: true
    },
    trainingCompleted3: {
        type: String,
        trim: true,
    },
    dateOfCompleted3 : {
        type : Date,
        trim : true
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

mongoose.model('ParticipantTrainingService', ParticipantTrainingServiceSchema);
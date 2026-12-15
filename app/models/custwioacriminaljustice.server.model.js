'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant WIOA Criminal Justice Schema
 */
var ParticipantWIOACriminalJusticeSchema = new Schema({
    wioaDislocatedWorker: {
        type: String,
        trim: true,
    },
    wioaNonWIOAPrograms: {
        type: String,
        trim: true,
    },
    wioaApprenticeshipProgram: [{
        type: String,
        trim: true,
    }],
    wioaWorkerTraining: {
        type: String,
        trim: true,
    },
    criminalJusExOffenderStatus: {
        type: String,
        trim: true,
    },
    criminalJusProgramEntry: {
        type: String,
        trim: true,
    },
    criminalJusWorkReleaseProgram: {
        type: String,
        trim: true,
    },
    criminalJusTypeofOffense: {
        type: String,
        trim: true,
    },
    criminalJusEmploymentStatus: {
        type: String,
        trim: true,
    },
    criminalJusSystemIdentifier: {
        type: String,
        trim: true,
    },
    criminalJusDateOfReleased: {
        type: Date,
        trim: true
    },
    criminalJusDateOfAnticipated: {
        type : Date,
        trim : true
    },
    criminalJusPostReleaseStatus: {
        type: String,
        trim: true
    },
    criminalOffenderStatusEnrollement: {
        type: String,
        trim: true
    },
    criminalJusDirectReferral: {
        type: String,
        trim: true
    },
    criminalDateOfCorrectionalFacility: {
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

mongoose.model('ParticipantWIOACriminalJustice', ParticipantWIOACriminalJusticeSchema);
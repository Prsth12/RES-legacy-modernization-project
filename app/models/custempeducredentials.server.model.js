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
var ParticipantEmpEduCredentialSchema = new Schema({
    empInitialJobPlacement: {
        type: String,
        trim: true,
    },
    empInitJobTitle: {
        type: String,
        trim: true,
    },
    empInitEmployer: {
        type: String,
        trim: true,
    },
    empInitDate: {
        type: Date,
        trim: true
    },
    empInitHourlyWage : {
        type: Number,
        trim: true,
        default: 0
    },
    empInitHoursperWeek: {
        type: String,
        trim: true
    },
    empInitContact: {
        type: String,
        trim: true
    },
    empInitPhone: {
        type: String,
        trim: true,
        match: validation.regexpPhone
    },
    empInitRegstrdApprentice: {
        type: String,
        trim: true,
    },
    empCurrentJobPlacement: {
        type: String,
        trim: true,
    },
    empCurrntJobTitle: {
        type: String,
        trim: true,
    },
    empCurrntEmployer: {
        type: String,
        trim: true,
    },
    empCurrntInitDate: {
        type: Date,
        trim: true
    },
    empCurrntHourlyWage : {
        type: Number,
        trim: true,
        default: 0
    },
    empCurrntHoursperWeek: {
        type: String,
        trim: true
    },
    empCurrntContact: {
        type: String,
        trim: true
    },
    empCurrntPhone: {
        type: String,
        trim: true,
        match: validation.regexpPhone
    },
    empCurrntRegstrdApprentice: {
        type: String,
        trim: true,
    },
    eduRecognizedCredential1: {
        type: String,
        trim: true,
    },
    eduDateAttainedCredential1: {
        type: Date,
        trim: true,
    },
    eduRecognizedCredential2: {
        type: String,
        trim: true
    },
    eduDateAttainedCredential2: {
        type: Date,
        trim: true,
    },
    eduRecognizedCredential3: {
        type: String,
        trim: true
    },
    eduDateAttainedCredential3: {
        type: Date,
        trim: true,
    },
    eduDateofEFL: {
        type: Date,
        trim: true
    },
    eduDateofPostsecondary: {
        type: Date,
        trim: true
    },
    eduDateofSecondary: {
        type: Date,
        trim: true
    },
    eduDateofTraining : {
        type: Date,
        trim: true,
    },
    eduDateofSkills : {
        type: Date,
        trim: true,
    },
    eduDateofPostExit : {
        type: Date,
        trim: true,
    },
    eduDateofPrgrmCompleted : {
        type: Date,
        trim: true,
    },
    eduDateofGraduate : {
        type: Date,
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

mongoose.model('ParticipantEmpEduCredential', ParticipantEmpEduCredentialSchema);
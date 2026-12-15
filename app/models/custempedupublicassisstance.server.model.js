'use strict';
/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Employee Education Public Assitance Schema
 */
var ParticipantEmpEduPublicAssistanceSchema = new Schema({
    empStatusEntry: {
        type: String,
        trim: true,
    },
    empOccupationalCode: {
        type: String,
        trim: true,
    },
    eduHighestSchool : {
        type: String,
        trim: true,
    },
    eduHighestEducational : {
        type: String,
        trim: true,
    },
    eduSchoolStatus: {
        type: String,
        trim: true,
    },
    eduEducationProgram: {
        type: String,
        trim: true,
    },
    eduEnglishLanguage: {
        type: String,
        trim: true,
    },
    eduBasicSkills: {
        type: String,
        trim: true,
    },
    pubTemporaryAssistance: {
        type: String,
        trim: true,
    },
    pubSupplementalSec: {
        type: String,
        trim: true,
    },
    pubSupplementalNutrition: {
        type: String,
        trim: true
    },
    pubOtherPublicAssis: {
        type : String,
        trim : true
    },
    pubLowIncomeStatus: {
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

mongoose.model('ParticipantEmpEduPublicAssistance', ParticipantEmpEduPublicAssistanceSchema);
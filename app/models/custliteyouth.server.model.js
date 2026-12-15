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
var ParticipantLiteYouthSchema = new Schema({
    firstname: {
        type: String,
        trim: true,
    },
    lastname: {
        type: String,
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpPhone
    },
   email: {
        type: String,
        trim: true,
        default: '',
        match : validation.regexpEmail,
    },
    employementstatus: {
        type: String,
        trim: true,
    },
    employementother: {
        type: String,
        trim: true,
    },
    parentathome: {
        type: String,
        trim: true,
    },
    familyinvolved: {
        type: String,
        trim: true,
    },
    familyreferrals: {
        type: String,
        trim: true,
    },
    schoolstatus: {
        type: String,
        trim: true,
    },
    currentschool: {
        type: String,
        trim: true,
    },
    lastschool: {
        type: String,
        trim: true,
    },
    currentgrade: {
        type: String,
        trim: true,
    },
    attendancerate: {
        type: Number,
        trim: true,
    },
    gradeavg: {
        type: Number,
        trim: true,
    },
    suspensions: {
        type: Number,
        trim: true,
    },
    infractions: {
        type: Number,
        trim: true,
    },
    groupsession: {
        type: String,
        trim: true,
    },
    numberoflunches: {
        type: Number,
        trim: true,
    },
    academictutoring: {
        type: String,
        trim: true,
    },
    academichours: {
        type: Number,
        trim: true,
    },
    mentalhealthcheckins: {
        type: String,
        trim: true,
    },
    mentalhealthfreq: {
        type: Number,
        trim: true,
    },
    financialliteracy: {    
        type: String,
        trim: true,
    },
    workerspermit: {
        type: String,
        trim: true,
    },
    serviceregistration: {
        type: String,
        trim: true,
    },
    extracurricular: {
        type: String,
        trim: true,
    },
    extracurricularother: {
        type: String,
        trim: true,
    },
    postsecondary: {
        type: String,
        trim: true,
    },
    postsecondaryother: {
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

mongoose.model('ParticipantLiteYouth', ParticipantLiteYouthSchema);
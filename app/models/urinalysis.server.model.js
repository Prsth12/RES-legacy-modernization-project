'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema   = mongoose.Schema;

var ParticipantUrinalysisSchema = new Schema({
    participantID: {
        type: Schema.Types.ObjectId,
        ref: 'Participant'
    },
    clientID: {
        type: Schema.Types.ObjectId,
        ref: 'Client'
    },
    nonAccountUser: {
        type: Boolean,
    },
    administrator: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    nonadministratorID: {
        type: Schema.Types.ObjectId,
        ref: 'NonAccountUser'
    },
    lincadminName: {
        type: String,
        trim: true
    },
    administeredDate: {
        type: Date,
        trim: true
    },
    facilityName: {
        type: String,
        trim: true
    },
    drugType: {
        type: String,
        trim: true,
        default: ''
    },
    lincDrugType: [{
        type: String,
        trim: true
    }],
    drugTestType: {
        type: String,
        trim: true,
        default: ''
    },
    numberoftest: {
        type: Number,
        trim: true,
        default: 0
    },
    result: {
        type: String,
        trim: true
    },
    positive: {
        reason: {
            type: String,
            trim: true
        },
        percentage: {
            type: Number,
            trim: true
        },
    },
    lincLab: {
        type: Boolean,
    },
    document: {
        type: String,
        trim: true,
        default: ''
    },
    fileName: {
        type: String,
        trim: true,
        default: ''
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('Urinalysis', ParticipantUrinalysisSchema);

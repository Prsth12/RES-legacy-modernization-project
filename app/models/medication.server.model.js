'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema   = mongoose.Schema;

var ParticipantMedicationSchema = new Schema({
    participantID: {
        type: Schema.Types.ObjectId,
        ref: 'Participant'
    },
    clientID: {
        type: Schema.Types.ObjectId,
        ref: 'Client'
    },
    drugName: {
        type: String,
        trim: true
    },
    dosage: {
        type: String,
        trim: true
    },
    quantity: {
        type: Number,
        trim: true,
        default: 0
    },
    frequency: {
        type: String,
        trim: true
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

mongoose.model('Medication', ParticipantMedicationSchema);

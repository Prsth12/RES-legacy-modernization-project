'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant CustomNotes Schema
 */
var ParticipantNotesSchema = new Schema({

    notesDate:{
        type: Date,
        trim: true,
        required: validation.requiredvalidation,
    },
    notes:{
        type: String,
        trim: true,
        required: validation.requiredvalidation,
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

mongoose.model('ParticipantNotes', ParticipantNotesSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant CBI Program Schema
 */
var ParticipantcbiProgramSchema = new Schema({
    groupparticipationdate: {
        type: Date,
        trim: true,
    },    
    participationnotes : {
        type: String,
        trim: true,
    },
    checkin: {
        type: Number,
        trim: true,
    },
    checkout: {
        type: Number,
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

mongoose.model('ParticipantcbiProgram', ParticipantcbiProgramSchema);
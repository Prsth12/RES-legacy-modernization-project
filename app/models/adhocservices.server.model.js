'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Attendance Schema.
 */

var AdhocServicesSchema = new Schema({

    services : {
        type: Schema.Types.ObjectId,
        ref: 'AdhocServiceType',
        required: validation.requiredvalidation
    },
    serviceRegions: [{
        type: Schema.Types.ObjectId,
        ref: 'Region'
    }],
    participantID : [{
        type:  Schema.Types.ObjectId,
        ref: 'Participant'
    }],

    serviceIssueDate: {
        type: Date,
        trim: true,
        required : validation.requiredvalidation
    },
    issuedBy: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: validation.requiredvalidation
    }],
    startTime : {
        type:Date,
        trim:true
    },
    endTime : {
        type:Date,
        trim:true
    },
    allCosts: [
        {
            cost: {
                type: Number,
                trim: true,
            },
            costType: {
                type: String,
                trim: true
            }

        }
    ],

    totalCost: {
        type: Number,
    },
    /*totalCent: {
        type: Number,
    },*/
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
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
});

mongoose.model('AdhocServices', AdhocServicesSchema);







'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Referral Schema
 *
 */
var AttachmentSchema = new Schema({
    filename : { type : String },
    file : { type : String },
    path : { type : String }
});

mongoose.model('Attachment', AttachmentSchema);
var Attachments = mongoose.model('Attachment').schema;

var ReferralSchema = new Schema({

    clientID:{
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    suppliers:[{
        type:  Schema.Types.ObjectId,
        ref: 'Supplier'
    }],
    participants:[{
        type:  Schema.Types.ObjectId,
        ref: 'Participant'
    }],
    date:{
        type : Date,
        trim : true
    },
    notes:{
        type : String,
        trim : true,
        default:''
    },
    services:[{
        type:Schema.Types.ObjectId,
        ref:'ProgramName'
    }],
    initiatives:[{
        type:Schema.Types.ObjectId,
        ref: 'Initiative'
    }],
    attachments: [Attachments],
    created:{
        type : Date,
        trim : true
    },
    createdBy:{
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    updated:{
        type : Date,
        trim : true
    },
    updatedBy:{
        type:  Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('Referral', ReferralSchema);

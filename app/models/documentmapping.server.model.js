'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


var DocumentMappingSchema = new Schema({

    participantID:{
        type:  Schema.Types.ObjectId,
        ref: 'Participant'
    },
    clientID:{
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    category: {
        type: String,
        trim: true
    },
    fileName: {
        type: String,
        trim: true
    },
    originFileName:{
        type: String,
        trim: true
    },
    fileID : {
        type: String,
        trim: true,
    },
    fileType: {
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
    initiativeID:{
        type:  Schema.Types.ObjectId,
        ref: 'Initiative'
    },
    reviewID:{
        type:  String,
        trim: true
    }
});

mongoose.model('DocumentMapping', DocumentMappingSchema);
'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var EmailLogSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    userID: {
        type: Schema.Types.ObjectId, ref: 'User'
    },
    type : {
        type: String,
        trim: true,
        default: ''
    },
    from : {
        type: String,
        trim: true,
        default: ''
    },
    to : {
        type: String,
        trim: true,
        default: ''
    },
    cc : {
        type: String,
        trim: true,
        default: ''
    },
    subject : {
        type: String,
        trim: true,
        default: ''
    },
    content : {
        text: String,
        html: String
    },
    status : {
        type: String,
        trim: true,
        default: ''
    },
    attachments: [{
        filename : { type : String },
        file : { type : String },
        path : { type : String }
    }],
    created:{
        type:Date,
        trim:true
    },
    updated:{
        type:Date,
        trim:true
    }

});

mongoose.model('EmailLog', EmailLogSchema);

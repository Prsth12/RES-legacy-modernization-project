'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var SupportTicketSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId,
        ref : 'Client'
    },
    userID: {
        type: Schema.Types.ObjectId
    },
    supportTicket: {
        type : Number
    },
    description : {
        type : String,
        trim : true
    },
    phone : {
        type : String,
        trim : true
    },
    fileID : {
        type : String,
        trim : true
    },
    fileName: {
        type: String,
        trim: true
    },
    created:{
        type:Date,
        trim:true
    }
});

mongoose.model('SupportTicket', SupportTicketSchema);

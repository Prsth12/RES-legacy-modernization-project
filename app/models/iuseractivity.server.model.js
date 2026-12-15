'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var IUActivitySchema = new Schema({
    iClientID : {
        type: Schema.Types.ObjectId,
        ref : 'Client'
    },
    iUserID : {
        type: Schema.Types.ObjectId,
        ref : 'User'
    },
    clientID: {
        type: Schema.Types.ObjectId,
        ref : 'Client'
    },
    userID : {
        type: Schema.Types.ObjectId,
        ref : 'User'
    },
    data : {
        /*email : {
            type : String,
            trim : true
        },
        expiryDate : {
            type : String,
            trim : true
        },
        numbParticipants : {
            type : String,
            trim : true
        }*/
    },
    dateTime : {
        type : Date
    }
});

mongoose.model('IUActivity', IUActivitySchema);

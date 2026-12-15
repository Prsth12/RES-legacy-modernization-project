'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var ActivitySchema = new Schema({
    participantID: {
        type: Schema.Types.ObjectId,
        ref : 'Participant'
    },
    clientID: {
        type: Schema.Types.ObjectId,
        ref : 'Client'
    },
    userID: {
        type: Schema.Types.ObjectId
    },
    docID: {
        type: Schema.Types.ObjectId
    },
    status : {
        type : String,
        trim : true
    },
    module : {
        type : String,
        trim : true
    },
    subModule : {
        type : String,
        trim : true
    },
    type : {
      type : String,
      trim : true
    },
    fileName : {
      type : String,
      trim : true
    },
    action : {
        type : String,
        trim : true
    },
    dateTime : {
        type : Date
    }
});

mongoose.model('Activity', ActivitySchema);

//Info:
//type : doc ->table row, file->Attachment
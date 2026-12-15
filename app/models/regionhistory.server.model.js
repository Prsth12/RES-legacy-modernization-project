'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var RegionHistorySchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId,
        ref : 'Client'
    },
    participantID: {
        type: Schema.Types.ObjectId,
        ref : 'Participant'
    },
    region: {
        type: Schema.Types.ObjectId,
        ref : 'Region'
    },
    updated : {
        type : Date
    },
    updatedBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('RegionHistory', RegionHistorySchema);
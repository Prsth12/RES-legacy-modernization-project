'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var SettingsSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    userID: {
        type: Schema.Types.ObjectId, ref: 'User'
    },
    counts : [{
        type: String,
        trim: true
    }],
    created:{
        type:Date
    },
    updated:{
        type:Date
    }
});

mongoose.model('Settings', SettingsSchema);

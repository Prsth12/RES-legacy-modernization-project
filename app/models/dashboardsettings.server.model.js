'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var DashboardSettingsSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    countWidgets: [{
        text:{
            type: String
        },
        role:{
            type: String
        }
    }],
    plan:{
        type:String
    }
});

mongoose.model('DashboardSettings', DashboardSettingsSchema);
'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var MandatoryFieldsSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    demographics: {
        clientIDNumber: {
            type: Boolean
        },
        stateFedralIDNumber: {
            type: Boolean
        }
    },
    createdBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    created:{
        type:Date
    },
    updated:{
        type:Date
    }
});

mongoose.model('MandatoryFields', MandatoryFieldsSchema);

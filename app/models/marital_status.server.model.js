'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var MaritalStatusSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    mstatusCode: {
        type: String,
        trim: true,
        default: ''
    },
    mstatusDesc: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpLookup,
        maxlength : validation.lookuplength
    },
    created : {
        type : Date,
        trim : true
    },
    createdBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    updated : {
        type : Date,
        trim : true
    },
    updatedBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    }
});

MaritalStatusSchema.index({clientID : 1, mstatusDesc : 1},{unique : true},{dropDups : true});
mongoose.model('MaritalStatus', MaritalStatusSchema);
'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Referral Source Schema Lookup Schema
 */
var ReferralSourceSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    referralSourceName: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpLookup,
        maxlength : validation.lookuplength
    },
    region : [{
        type:  Schema.Types.ObjectId,
        ref: 'Region',
        required : validation.requiredvalidation
    }],
    organization: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpLookup,
        maxlength : validation.lookuplength
    },

    phone: [{
        phoneNum: {
            type: String,
            trim: true,
            match : validation.regexpPhone
        },
        phoneType: {
            type: String,
            trim: true
        }
    }],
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

ReferralSourceSchema.index({clientID : 1 , referralSourceName : 1, region : 1, organization : 1}, {unique : true}, {dropDups : true});
mongoose.model('ReferralSource', ReferralSourceSchema);
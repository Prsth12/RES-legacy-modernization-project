'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var CrimeOfConvSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    cocCode: {
        type: String,
        trim: true,
        default: ''
    },
    cocDesc: {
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

CrimeOfConvSchema.index({clientID : 1, cocDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('CrimeOfConv', CrimeOfConvSchema);
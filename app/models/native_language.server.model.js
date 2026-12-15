'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var NativeLanguageSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    nativeLangCode: {
        type: String,
        trim: true,
        default: ''
    },
    nativeLangDesc: {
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

NativeLanguageSchema.index({clientID :  1, nativeLangDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('NativeLanguage', NativeLanguageSchema);
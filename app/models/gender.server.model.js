'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var GenderSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    genderCode: {
        type: String,
        trim: true,
        default: ''
    },
    genderDesc: {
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

GenderSchema.index({clientID : 1, genderDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('Gender', GenderSchema);
'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var ResidenceTypeSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    residenceTypeCode: {
        type: String,
        trim: true,
        default: ''
    },
    residenceTypeDesc: {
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

ResidenceTypeSchema.index({clientID : 1, residenceTypeDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('ResidenceType', ResidenceTypeSchema);
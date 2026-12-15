'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var InsuranceCarrierSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    /*genderCode: {
        type: String,
        trim: true,
        default: ''
    },*/
    insuranceCarrier: {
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

InsuranceCarrierSchema.index({clientID : 1, insuranceCarrier : 1}, {unique : true}, {dropDups : true});
mongoose.model('InsuranceCarrier', InsuranceCarrierSchema);
'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var IDServiceSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    iDServiceDesc: {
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

IDServiceSchema.index({clientID : 1, iDServiceDesc : 1}, { unique: true,collation: { locale: 'en', strength: 2} }, {dropDups : true});
mongoose.model('IDService', IDServiceSchema);
'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var SupervisorSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    supervisorDesc: {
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

SupervisorSchema.index({clientID : 1, supervisorDesc : 1}, {unique : true,collation: { locale: 'en', strength: 2}}, {dropDups : true});
mongoose.model('Supervisor', SupervisorSchema);
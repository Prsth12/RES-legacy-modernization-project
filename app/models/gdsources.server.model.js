'use strict';

var mongoose    = require('mongoose'),
    Schema      = mongoose.Schema;
var validation  = require('../validation');

var GDSourcesSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    gdSourceDesc: {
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

GDSourcesSchema.index({clientID : 1, gdSourceDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('GDSources', GDSourcesSchema);
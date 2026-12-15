'use strict';

/**
 * Module dependencies.
 */
var mongoose    = require('mongoose'),
    Schema      = mongoose.Schema;
var validation  = require('../validation');

/**
 * Need Analysis Schema
 */
var NeedAnalysisSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    participant : {
        type : Schema.Types.ObjectId,
        ref : 'Participant',
        required : validation.requiredvalidation
    },
    saved : {
        type : Boolean,
        default : true
    },
    need: [
        {
            mainType: {
                type : String,
                trim : true
            },
            totPossiblePoints: {
                type : Number
            },
            needAnalysis: [
                {
                    category: {
                        type : String,
                        trim : true
                    },
                    categoryPercentage: {
                        type : Number
                    },
                    totAnswerPoints: {
                        type : Number
                    },
                    totPossiblePointsA: {
                        type : Number
                    }
                }
            ]
        }
    ],
    answers: [
        {
            name: {
                type : String,
                trim : true
            },
            answered : {
                type : Boolean
            }
        }
    ],
    specialPie: [
        {
            mainType: {
                type : String,
                trim : true
            },
            totPossiblePoints: {
                type : Number
            },
            totAnswerPoints: {
                type : Number
            },
            needAnalysis: [
                {
                    category: {
                        type : String,
                        trim : true
                    },
                    categoryPercentage: {
                        type : Number
                    },
                    totAnswerPoints: {
                        type : Number
                    },
                    totPossiblePointsA: {
                        type : Number
                    }
                }
            ]
        }
    ],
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

mongoose.model('NeedAnalysis', NeedAnalysisSchema);



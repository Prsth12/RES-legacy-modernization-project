'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Rnr Analysis Schema
 */
var RnrAnalysisSchema = new Schema({

    clientID: {
        type: Schema.Types.ObjectId,
        ref: 'Client'
    },
    participant: {
        type: Schema.Types.ObjectId,
        ref: 'Participant',
        required: validation.requiredvalidation
    },
    saved: {
        type: Boolean,
        default: true
    },
    riskAnalysis: {
        period: {
            type: String,
            trim: true
        },
        recRate: {
            type: Number
        }
    },
    needAnalysis: {
        need: [
            {
                mainType: {
                    type: String,
                    trim: true
                },
                totPossiblePoints: {
                    type: Number
                },
                needAnalysis: [
                    {
                        category: {
                            type: String,
                            trim: true
                        },
                        categoryPercentage: {
                            type: Number
                        },
                        totAnswerPoints: {
                            type: Number
                        },
                        totPossiblePointsA: {
                            type: Number
                        }
                    }
                ]
            }
        ],
        answers: [
            {
                name: {
                    type: String,
                    trim: true
                },
                answered: {
                    type: Boolean
                }
            }
        ],
        specialPie: [
            {
                mainType: {
                    type: String,
                    trim: true
                },
                totPossiblePoints: {
                    type: Number
                },
                totAnswerPoints: {
                    type: Number
                },
                needAnalysis: [
                    {
                        category: {
                            type: String,
                            trim: true
                        },
                        categoryPercentage: {
                            type: Number
                        },
                        totAnswerPoints: {
                            type: Number
                        },
                        totPossiblePointsA: {
                            type: Number
                        }
                    }
                ]
            }
        ]
    },
    riskFactors: [
        {
            _id: 0,
            riskFactor: {
                type: String,
                trim: true
            }
        }
    ],
    strengths: [
        {
            strengthMsg: {
                type: String,
                trim: true
            }
        }

    ],
    targetNeed: [
        {
            targetNeedText: {
                type: String,
                trim: true
            },
            targetNeedPer: {
                type: Number
            }
        }

    ],
    recidivisamPeriod: {
        type: String,
        trim: true
    },
    recidivismRate: {
        type: Number
    },
    inputData: {
        type: String
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('RnrAnalysis', RnrAnalysisSchema);



'use strict';

/**
 * Module dependencies.
 */
var mongoose    = require('mongoose'),
    Schema      = mongoose.Schema;
var validation  = require('../validation');

/*var RnrRecdvsmResultSchema = new Schema({


});

mongoose.model('RnrRecdvsmResult', RnrRecdvsmResultSchema);
var RnrRecdvsmResult = mongoose.model('RnrRecdvsmResult').schema;*/

/**
 * Risk Analysis Schema
 */
var RiskAnalysisSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId,
        ref: 'Client'
    },
    participant : {
        type : Schema.Types.ObjectId,
        ref : 'Participant',
        required : validation.requiredvalidation
    },
    recStatistics : {
        type: String,
        trim: true,
        default: null
    },
    recPeriod : {
        type: String,
        trim: true,
        default: null
    },
    recRate : {
        type: Number,
        trim: true,
        default: 0
    },
    saved : {
       type : Boolean,
        default : false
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
    },
    recResult: {
        gender : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        race : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        ethnicity : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },

        dob : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        specialPopulation : {
            value : [{
              type: String,
              trim: true
            }],
            percentage : {
                type: Number,
                trim: true
            }
        },
        offense : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        priorArrests : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        CHPoints : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        CHCategory : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        sentence : {
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        },
        sentenceLength :{
            value : {
                type: String,
                trim: true
            },
            percentage : {
                type: Number,
                trim: true
            }
        }
    }
});

mongoose.model('RiskAnalysis', RiskAnalysisSchema);



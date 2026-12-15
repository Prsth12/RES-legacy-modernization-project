'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


var BJSSchema = new Schema({
    type : {
        type : String,
        trim : true
    },
    gender :{
        male :{
            type : Number,
            trim : true
        },
        female : {
            type : Number,
            trim : true
        }
    },
    race : {
        white :{
            type : Number,
            trim : true
        },
        black : {
            type : Number,
            trim : true
        },
        other : {
            type : Number,
            trim : true
        }
    },
    ethnicity : {
        hispanic :{
            type : Number,
            trim : true
        },
        nonHispanic : {
            type : Number,
            trim : true
        }
    },
    ageRelease : {
        seventeen : {
            type : Number,
            trim : true
        },
        twentyfour : {
            type : Number,
            trim : true
        },
        twentynine : {
            type : Number,
            trim : true
        },
        thirtyfour : {
            type : Number,
            trim : true
        },
        thirtynine : {
            type : Number,
            trim : true
        },
        fourtyfour : {
            type : Number,
            trim : true
        },
        fourtyfive : {
            type : Number,
            trim : true
        }
    },
    violentOffense : {
        type : Number,
        trim : true
    },
    violentOffenses : {
        homicide : {
            type : Number,
            trim : true
        },
        kidnapping : {
            type : Number,
            trim : true
        },
        rape : {
            type : Number,
            trim : true
        },
        sexualAssault : {
            type : Number,
            trim : true
        },
        robbery : {
            type : Number,
            trim : true
        },
        assault : {
            type : Number,
            trim : true
        },
        otherViolent : {
            type : Number,
            trim : true
        }
    },
    propertyOffense :{
        type : Number,
        trim : true
    },
    propertyOffenses :{
        burglary : {
            type : Number,
            trim : true
        },
        larcenyTheft : {
            type : Number,
            trim : true
        },
        vehicleTheft : {
            type : Number,
            trim : true
        },
        arson : {
            type : Number,
            trim : true
        },
        fraud : {
            type : Number,
            trim : true
        },
        stolenProperty : {
            type : Number,
            trim : true
        },
        otherProperty : {
            type : Number,
            trim : true
        }
    },
    drugOffense : {
        type : Number,
        trim : true
    },
    drugOffenses : {
        possession : {
            type : Number,
            trim : true
        },
        trafficking : {
            type : Number,
            trim : true
        },
        drugUnspecified : {
            type : Number,
            trim : true
        }
    },
    publicOffense : {
        type : Number,
        trim : true
    },
    publicOffenses : {
        weapons : {
            type : Number,
            trim : true
        },
        drivingInfluence : {
            type : Number,
            trim : true
        },
        otherPublic : {
            type : Number,
            trim : true
        }
    },
    otherOffense : {
        type : Number,
        trim : true
    },
    priorArrests :{
        oneYear : {

            all: {
                type: Number,
                trim: true
            },
            one: {
                type: Number,
                trim: true
            },
            two: {
                type: Number,
                trim: true
            },
            three: {
                type: Number,
                trim: true
            },
            four: {
                type: Number,
                trim: true
            },
            five: {
                type: Number,
                trim: true
            },
            six: {
                type: Number,
                trim: true
            },
            ten: {
                type: Number,
                trim: true
            },
            fifteen: {
                type: Number,
                trim: true
            },
            sixteen: {
                type: Number,
                trim: true
            }
        },
        threeYear : {
            all: {
                type: Number,
                trim: true
            },
            one: {
                type: Number,
                trim: true
            },
            two: {
                type: Number,
                trim: true
            },
            three: {
                type: Number,
                trim: true
            },
            four: {
                type: Number,
                trim: true
            },
            five: {
                type: Number,
                trim: true
            },
            six: {
                type: Number,
                trim: true
            },
            ten: {
                type: Number,
                trim: true
            },
            fifteen: {
                type: Number,
                trim: true
            },
            sixteen: {
                type: Number,
                trim: true
            }
        }
    }
});
mongoose.model('StateStatistics', BJSSchema,'statestatistics');

var USSCSchema = new Schema({
    type :{
        type : String,
        trim : true
    },
    CHPoints : {
        zero : {
            type : Number,
            trim : true
        },
        one : {
            type : Number,
            trim : true
        },
        two : {
            type : Number,
            trim : true
        },
        three : {
            type : Number,
            trim : true
        },
        four : {
            type : Number,
            trim : true
        },
        five : {
            type : Number,
            trim : true
        },
        six : {
            type : Number,
            trim : true
        },
        seven : {
            type : Number,
            trim : true
        },
        eight : {
            type : Number,
            trim : true
        },
        nine : {
            type : Number,
            trim : true
        },
        ten : {
            type : Number,
            trim : true
        },
        aboveTen : {
            type : Number,
            trim : true
        }
    },
    CHCategory : {
        one: {
            type: Number,
            trim: true
        },
        two: {
            type: Number,
            trim: true
        },
        three: {
            type: Number,
            trim: true
        },
        four: {
            type: Number,
            trim: true
        },
        five: {
            type: Number,
            trim: true
        },
        six: {
            type: Number,
            trim: true
        }
    },
    firearms :{
        type : Number,
        trim : true
    },
    robbery : {
        type : Number,
        trim : true
    },
    immigration : {
        type : Number,
        trim : true
    },
    drug : {
        type : Number,
        trim : true
    },
    larceny : {
        type : Number,
        trim : true
    },
    otherOffense : {
        type : Number,
        trim : true
    },
    fraud : {
        type : Number,
        trim : true
    },
    imprisonment : {
        type : Number,
        trim : true
    },
    probation : {
        type : Number,
        trim : true
    },
    lengthSentence : {
        sixMonths : {
            type: Number,
            trim: true
        },
        elevenMonths :{
            type: Number,
            trim: true
        },
        oneYear :{
            type: Number,
            trim: true
        },
        fourYear : {
            type: Number,
            trim: true
        },
        nineYear : {
            type: Number,
            trim: true
        },
        tenYear : {
            type: Number,
            trim: true
        }
    },
    supervisedRelease : {
        zero: {
            type: Number,
            trim: true
        },
        one: {
            type: Number,
            trim: true
        },
        two: {
            type: Number,
            trim: true
        },
        three: {
            type: Number,
            trim: true
        },
        four: {
            type: Number,
            trim: true
        },
        nine: {
            type: Number,
            trim: true
        },
        ten : {
            type: Number,
            trim: true
        }
    },
    ageSentence :{
        twentyone : {
            type : Number,
            trim : true
        },
        twentyfive : {
            type : Number,
            trim : true
        },
        thirty : {
            type : Number,
            trim : true
        },
        thirtyfive : {
            type : Number,
            trim : true
        },
        fourty : {
            type : Number,
            trim : true
        },
        fifty : {
            type : Number,
            trim : true
        },
        sixty : {
            type : Number,
            trim : true
        },
        aboveSixty : {
            type : Number,
            trim : true
        }
    },
    ageRelease :{
        twentyOne : {
            type : Number,
            trim : true
        },
        twentyfive : {
            type : Number,
            trim : true
        },
        thirty : {
            type : Number,
            trim : true
        },
        thirtyfive : {
            type : Number,
            trim : true
        },
        fourty : {
            type : Number,
            trim : true
        },
        fifty : {
            type : Number,
            trim : true
        },
        sixty : {
            type : Number,
            trim : true
        },
        aboveSixty : {
            type : Number,
            trim : true
        }
    },
    gender :{
        male :{
            type : Number,
            trim : true
        },
        female : {
            type : Number,
            trim : true
        }
    },
    race : {
        white :{
            type : Number,
            trim : true
        },
        black : {
            type : Number,
            trim : true
        },
        hispanic : {
            type : Number,
            trim : true
        },
        other : {
            type : Number,
            trim : true
        }
    },
    education : {
        school : {
            type : Number,
            trim : true
        },
        highschool : {
            type : Number,
            trim : true
        },
        college : {
            type : Number,
            trim : true
        },
        graduate : {
            type : Number,
            trim : true
        }
    }

});
mongoose.model('FederalStatistics', USSCSchema, 'federalstatistics');
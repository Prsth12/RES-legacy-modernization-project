'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


var PlanSchema = new Schema({
    numbParticipants:{
        type:Number,
        trim:true,
        default:''
    },
    grade:{
        type:Number,
        trim:true,
        default:''
    },
    price:{
        type:Number,
        trim:true,
        default:''
    },
    status:{
        type:String,
        trim:true,
        default:''
    },
    createdDate:{
        type:Date,
        trim:true,
        default:''
    },
    updatedDate:{
        type:Date,
        trim:true,
        default:''
    },
    isFree:{
        type:Boolean,
        default:false
    },
    btPlanID : {
        type:String,
        trim:true
    },
    newPlan : {
        type:Boolean,
        default:false
    }
});

mongoose.model('Plan', PlanSchema);
'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var TodoListSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    userID: {
        type: Schema.Types.ObjectId, ref: 'User'
    },
    users : [
                {
                    type: Schema.Types.ObjectId,
                    ref: 'User'
                }
            ],
    participants : [
                    {
                        prcntID : { type: Schema.Types.ObjectId, ref: 'Participant' },
                        prcntEmail : { type:String, trim : true }
                    }
                 ],
    title:{
        type:String,
        trim:true,
        default:''
    },
    startDate : {
        type:Date,
        trim:true
    },
    endDate :{
        type:Date,
        trim:true
    },
    start : {
        type:Date,
        trim:true
    },
    end : {
        type:Date,
        trim:true
    },
    startTime : {
        type:Date,
        trim:true
    },
    endTime : {
        type:Date,
        trim:true
    },
    groupDateID: {
        type: Schema.Types.ObjectId
    },
    participantID: {
        type: Schema.Types.ObjectId,
        ref: 'Participant'
    },
    allDay:{
        type:Boolean,
        default:false
    },
    type : {
        type:String,
        trim:true,
        default:'Event'
    },
    notes : {
        type:String,
        trim:true,
        default:''
    },
    privacy : {
        type:String,
        trim:true,
        default:'Private'
    },
    completed:{
        type:Boolean,
        default:false
    },
    color : {
        type:String,
        trim:true,
        default:''
    },
    repeat : {
        type: Boolean,
        default: false
    },
    repeatType : {
        type:String,
        trim:true
    },
    dailyOption :{
        type:String,
        trim:true
    },
    dailyFreq : {
        type:Number
    },
    weeklyOption : [{
        type : String,
        trim : true
    }],
    monthlyOption : {
        type : String,
        trim : true
    },
    monthDay : {
        type : Number
    },
    monthWeek : {
        type : Number
    },
    monthWeekDay : {
        type : String,
        trim : true
    },
    isNftnEmail: {
        type: Boolean,
        default: false
    },
    nftnDates: [
        Date
    ],
    nftnLists: [
        {
            nftnNumber: {
                type: Number
            },
            nftnFrqncy: {
                type: String
            }
        }
    ],
    created:{
        type:Date,
        trim:true
    },
    updated:{
        type:Date,
        trim:true
    },
    timeOffset: {
        type: String,
        default: '-000'
    },
    isUpdated: {
        type: Boolean
    }

});

mongoose.model('TodoList', TodoListSchema);

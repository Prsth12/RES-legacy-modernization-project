'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


var AnswersSchema = new Schema({
    name : {
        type: String,
        trim: true,
        default: ''
    },
    answered : {
        type: Schema.Types.Mixed ,
        trim: true,
        default : false
    },
    specify : {
        type: Boolean,
        trim: true,
        default: false
    },
    specifyAns : {
        type: String,
        trim: true,
        default: ''
    },
    value: {
        type: Number,
        default: 0
    }
});

mongoose.model('Answers', AnswersSchema);
var Answers = mongoose.model('Answers').schema;

var QuestionsSchema = new Schema({

    question : {
        type: String,
        trim: true,
        default: ''
    },
    heading : {
        type: String,
        trim: true
    },
    questionType : {
        type: String,
        trim: true,
        default: ''
    },
    questionCode : {
        type: String,
        trim: true,
        default: ''
    },
    subquestionCode : {
        type: String,
        trim: true,
        default: ''
    },
    order : {
        type: Number,
        default: 0
    },
    category : {
        type: String,
        /*trim: true,*/
        default: ''
    },
    /*needAnalysis: {
        type: Boolean,
        trim: true,
        default: false
    },*/
    needCategory: {
        type: String,
        trim: true
    },
    specialCategory: {
        type: String,
        trim: true
    },
    needAnalysisReq:{
        type: {
            type: String,
            trim: true
        },
        category: {
            type: String,
            trim: true
        }
    },
    rnrSkip: {
        type: Boolean
    },
    possiblePoints: {
        type: Number,
        default: 0
    },
    answerPoints: {
        type: Number,
        default: 0
    },
    categoryInfo:[{
        type: String,
        trim: true
    }],
    answers: [Answers]
});

mongoose.model('Questions', QuestionsSchema);
var Questions = mongoose.model('Questions').schema;

/**
 * Assessment Schema
 */
var AssessmentSchema = new Schema({
    archive: {
        type: Boolean,
        default: false
    },
    cppaAssesDate : {
        type : Date,
        trim : true
    },
    status : {
        type: String,
        trim: true,
        default: ''
    },
    type : {
        type: String,
        trim: true,
        default: ''
    },
    hasPrevCurrent: {
        type: Boolean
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
    results: [Questions],
    token: {type: String, trim: true, default:""}
});

mongoose.model('Assessment', AssessmentSchema);

/*
'use strict';

/!**
 * Module dependencies.
 *!/
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

/!**
 * Assessment Schema
 *!/
var AssessmentSchema = new Schema({

    assessmentID: {
        type: String,
        trim: true
    },
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    program: {
        type: String,
        trim: true,
        ref: 'Initiative'
    },
    participant: {
        type: String,
        trim: true,
        ref: 'Participant'
    },
    assessmentdate: {
        type: String,
        trim: true,
        default: ''
    },
    assessmenttype: {
        type:  Schema.Types.ObjectId,
        ref: 'AssessmentFrequency'
    },
    riskofrecidivism: {
        type: String,
        trim: true,
        default: ''
    },
    failuretoappear: {
        type: String,
        trim: true,
        default: ''
    },
    riskofviolence: {
        type: String,
        trim: true,
        default: ''
    },
    supervisionlevels: {
        type: String,
        trim: true,
        default: ''
    },
    notes: {
        type: String,
        trim: true,
        default: ''
    }

});

mongoose.model('Assessment', AssessmentSchema);*/

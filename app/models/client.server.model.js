'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
/*var Casemanagementquestions = mongoose.model('Casemanagementquestions').schema;*/

var UploadTemplateSchema = new Schema({
    firstname : {
        type: String,
        trim: true,
        default: ''
    },
    lastname : {
        type: String,
        trim: true,
        default: ''
    },
    othername : {
        type: String,
        trim: true,
        default: ''
    },
    gender : {
        type: String,
        trim: true,
        default: ''
    },
    dob : {
        type: String,
        trim: true,
        default: ''
    },
    language : {
        type: String,
        trim: true,
        default: ''
    },

    mstatus : {
        type: String,
        trim: true,
        default: ''
    },
    race : {
        type: String,
        trim: true,
        default: ''
    },
    sfid : {
        type: String,
        trim: true,
        default: ''
    },
    ssn : {
        type: String,
        trim: true,
        default: ''
    },
    veteran : {
        type: String,
        trim: true,
        default: ''
    }

});

mongoose.model('ParticipantsUploadTemplate', UploadTemplateSchema);
var ParticipantsUploadTemplate = mongoose.model('ParticipantsUploadTemplate').schema;


/**
 * Client Schema
 */
/*var SelfassessmentquestionsSchema = new Schema({
 question : {
 type: String,
 trim: true,
 default: ''
 },
 quesType : {
 type: String,
 trim: true,
 default: ''
 },
 options : [{
 type: String,
 trim: true,
 default: ''
 }],
 quesOrder: {
 type: Number,
 trim: true,
 default: ''
 },
 status : {
 type: String,
 trim: true,
 default: ''
 },
 created : {
 type: Date,
 trim: true,
 default: ''
 },
 createdBy : {
 type: String,
 trim: true,
 default: ''
 },
 updated: {
 type: Date,
 trim: true,
 default: ''
 },
 updatedBy : {
 type: String,
 trim: true,
 default: ''
 }
 });*/

/*
 mongoose.model('Selfassessmentquestions', SelfassessmentquestionsSchema);
 var Selfassessmentquestions = mongoose.model('Selfassessmentquestions').schema;
 */

var PaymentsSchema  = new Schema({
    paymentID  : {
        type: String,
        trim: true
    },
    payerID : {
        type: String,
        trim: true
    },
    amount  : {
        type: Number,
        trim: true
    },
    method : {
        type: String,
        trim: true
    },
    billingPeriodStart:{
        type: Date,
        trim: true
    },
    billingPeriodEnd:{
        type: Date,
        trim: true
    },
    planID:{
        type: String,
        trim: true
    },
    numbParticipants:{
        type: Number
    },
    state : {
        type: String,
        trim: true
    },
    type:{
        type: String,
        trim: true
    },
    transactionSuccess : {
        type : Boolean
    },
    transactionMessage : {
        type : String,
        trim : true
    },
    createdDate  : {
        type: Date,
        trim: true
    },
    webhookKind : {
        type : String,
        trim : true
    }
});
mongoose.model('Payments', PaymentsSchema);
var Payments = mongoose.model('Payments').schema;

var ClientSchema = new Schema({
    clientName : {
        type: String, trim: true, required : true
    },
    plan:{
        type: String,
        trim: true
    },
    planID:{
        type:  Schema.Types.ObjectId,
        ref: 'Plan'
    },
    status:{
        type: String,
        trim: true
    },
    expiryDate :{
        type: Date,
        trim: true
    },
    suspensionDate :{
        type: Date,
        trim: true
    },
    terminationDate :{
        type: Date,
        trim: true
    },
    numbParticipants :{
        type: Number,
        trim: true
    },
    numOfUsers :{
        type: Number,
        trim: true
    },
    originPlan:{
        type: String,
        trim: true
    },
    originPlanID:{
        type:  Schema.Types.ObjectId,
        ref: 'Plan'
    },
    paymentMethodToken:{
        type: String,
        trim: true
    },
    subscriptionID : {
        type: String,
        trim: true
    },
    created:{
        type:Date,
        trim:true
    },
    participantUploadTemplate :[ParticipantsUploadTemplate],
	/*casemanagementquestions: [Casemanagementquestions],
	 selfassessmentquestions: [Selfassessmentquestions],*/
    payments: [Payments],
    subscriptionAction : {
        type: String,
        trim: true
    },
    isManualPayment: {
        type: Boolean
    },
    settings: {
        hasTwoFactorAuth: {
            type: Boolean,
            default: false
        },
        history: {
            type: Number,
            default: 0
        }
    },
    apisecretkey : {
        type: String,
        trim: true
    },
});

mongoose.model('Client', ClientSchema);

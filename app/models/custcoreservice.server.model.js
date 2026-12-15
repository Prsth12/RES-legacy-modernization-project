'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant Core Service Schema
 */
var ParticipantCoreServiceSchema = new Schema({
    coreDateOfStaffAssist: {
        type: Date,
        trim: true,
    },
    coreDateOfSelfService: {
        type: Date,
        trim: true,
    },
    coreDateOfFirstStaffAssist: {
        type: Date,
        trim: true,
    },
    coreDateOfRecentCareerService: {
        type: Date,
        trim: true
    },
    coreDateOfGuidanceService : {
        type : Date,
        trim : true
    },
    coreDateOfJobSearchActivities: {
        type: Date,
        trim: true
    },
    coreDateOfReferedEmployment: {
        type: Date,
        trim: true
    },
    coreDateOfReceivedCareerService: {
        type: Date,
        trim: true,
    },
    coreDateOfIndividualizedCareerService: {
        type: Date,
        trim: true,
    },
    coreDsteOfReceivedIndividualizedCareerService: {
        type: Date,
        trim: true,
    },
    coreDateOfPreVocationalActivities: {
        type: Date,
        trim: true
    },
   corePSEInstitution: {
        type: String,
        trim: true
    },
    coreDateOfSecondaryDegree : {
        type : Date,
        trim : true
    },
    coreDateOfProgramEntry: {
        type: Date,
        trim: true
    },
    coreDateOfAchievementServices: {
        type: Date,
        trim: true
    },
    coreDateOfSupportiveServices: {
        type: Date,
        trim: true,
    },
    coreDateOfCounselingServices: {
        type: Date,
        trim: true,
    },
    ReceivedAdultMentoring: {
        type: Number,
        trim: true,
    },
    eductionalPreTest3: {
        type: String,
        trim: true
    },
    dateOfPostTestScore3 : {
        type : Date,
        trim : true
    },
    postTestScore3: {
        type: String,
        trim: true
    },
    eductionalPostTest3: {
        type: String,
        trim: true
    },
    mentoringRelatedPayments : {
        type : String,
        trim : true
    },
    mentoringReceivedAdultMentoring : {
        type : Date,
        trim : true
    },
  mentoringAdditionalMentoringServices :[Date],
    created : {
        type : Date,
        trim : true
    },
    dateOfPostsecondary : {
        type : Date,
        trim : true
    },
    relatedAssistanceTransportation : {
        type : String,
        trim : true
    },
    relatedAssistanceHealthCare : {
        type : String,
        trim : true
    },
    custFamilyCare : {
        type : String,
        trim : true
    },
    coreDateOfCommunityServices : {
        type : Date,
        trim : true
    },
    receivedLegalServices : {
        type : String,
        trim : true
    },
    custHousingServices : {
        type : String,
        trim : true
    },
    receivedMentalHealthTreatment : {
        type : String,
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
});

mongoose.model('ParticipantCoreService', ParticipantCoreServiceSchema);

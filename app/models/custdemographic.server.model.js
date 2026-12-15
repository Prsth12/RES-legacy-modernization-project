'use strict';
/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Participant New Demograpjic Schema
 */
var ParticipantDemographicSchema = new Schema({
    demoREOGrantNo: {
        type: String,
        trim: true,
    },
    demoSpecialProjectID: {
        type: String,
        trim: true,
    },
    demoDateofDataEntry : {
        type: Date,
        trim: true,
    },
    demoCaseManager : {
        type: Schema.Types.ObjectId,
        trim: true,
        ref: 'User'
    },
    demoUniqueIndID : {
        type: String,
        trim: true,
    },
    demoOBSNumber: {
        type: String,
        trim: true,
    },
    demoDateOfEntry: {
        type: Date,
        trim: true,
    },
    demoEthnicityHispanic : {
        type: String,
        trim: true,
    },
    demoNativeIndian : {
        type: String,
        trim: true,
    },
    demoAsian : {
        type: String,
        trim: true,
    },
    demoBlackAfrican : {
        type: String,
        trim: true,
    },
    demoOtherPac: {
        type: String,
        trim: true
    },
    demoWhite : {
        type : String,
        trim : true
    },
    demoDisability : {
        type: String,
        trim: true
    },
    demoIfYesofDisability : {
        type: String,
        trim: true
    },
    demoDisSDDAServices : {
        type : String,
        trim : true
    },
    demoDisLSMHA  : {
        type : String,
        trim : true
    },
    demoDisMedicaidHCBSSer : {
        type : String,
        trim : true
    },
    demoDisWorkSetting : {
        type : String,
        trim : true
    },
    demoDisEmployeeServicesRec : {
        type : String,
        trim : true
    },
    demoDisFinancialCapability : {
        type : String,
        trim : true
    },
    demoCulturalBarriers : {
        type : String,
        trim : true
    },
    demoSingleParent  : {
        type : String,
        trim : true
    },
    demoAlcoholDrug  : {
        type : String,
        trim : true
    },
    demoHealthIssues  : {
        type : String,
        trim : true
    },
    demoHousingStatus   : {
        type : String,
        trim : true
    },
    demoHomelessParticipant : {
        type : String,
        trim : true
    },
    demoVeteranStatus   : {
        type : String,
        trim : true
    },
    demoEligibleVetStatus   : {
        type : String,
        trim : true
    },
    demoHomelessVets   : {
        type : String,
        trim : true
    },
    demoUCEligibleStatus  : {
        type : String,
        trim : true
    },
    demoLongTermUnemployed : {
        type : String,
        trim : true
    },
    demoExhaustingTANF     : {
        type : String,
        trim : true
    },
    demoFosterCare   : {
        type : String,
        trim : true
    },
    demoDisplacedHomemaker : {
        type : String,
        trim : true
    },
    demoEligibleMigrant : {
        type : String,
        trim : true
    },
    demoIfYesDOLGrant : {
        type : String,
        trim : true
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
});

mongoose.model('ParticipantDemographic', ParticipantDemographicSchema);
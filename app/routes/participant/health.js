
var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    healthWrite          = auth.verifyAccess('medical_mental_health.write');


var healthRouter = express.Router();

healthRouter.get("/participants/allhealths/byparticipants", participants.getAllParticipantsHealths);
healthRouter.post("/:participantID/participants/chronicillness",healthWrite, participants.addChronicIllness);
healthRouter.get("/participants/chronicillness/:chronicIllnessID", participants.getChronicIllnessByID);
healthRouter.put("/participants/chronicillness",healthWrite, participants.updateChronicIllness);
healthRouter.delete("/participants/chronicillness/:chronicIllnessID",healthWrite, participants.deleteChronicIllness);
healthRouter.get("/participants/chronicillnesses/:participantID", matchapp.bulidMatchCond(), participants.getAllChronicIllnesses);

healthRouter.post("/:participantID/participants/physicaldisability",healthWrite, participants.addPhysicalDisability);
healthRouter.get("/participants/physicaldisability/:disabilityID", participants.getPhysicalDisabilityByID);
healthRouter.put("/participants/physicaldisability",healthWrite, participants.updatePhysicalDisability);
healthRouter.delete("/participants/physicaldisability/:disabilityID",healthWrite, participants.deletePhysicalDisability);
healthRouter.get("/participants/physicaldisabilities/:participantID", matchapp.bulidMatchCond(), participants.getAllPhysicalDisabilities);

healthRouter.post("/:participantID/participants/mentalhealth",healthWrite, participants.addMentalHealth);
healthRouter.get("/participants/mentalhealth/:mentalhealthID", participants.getMentalHealthByID);
healthRouter.put("/participants/mentalhealth",healthWrite, participants.updateMentalHealth);
healthRouter.delete("/participants/mentalhealth/:mentalhealthID",healthWrite, participants.deleteMentalHealth);
healthRouter.get("/participants/mentalhealths/:participantID", participants.getAllParticipantMentalHealth);

healthRouter.post("/:participantID/participants/substanceabuse",healthWrite, participants.addSubstanceAbuse);
healthRouter.get("/participants/substanceabuse/:substanceAbuseID", participants.getSubstanceAbuseByID);
healthRouter.put("/participants/substanceabuse",healthWrite, participants.updateSubstanceAbuse);
healthRouter.delete("/participants/substanceabuse/:substanceAbuseID",healthWrite, participants.deleteSubstanceAbuse);
healthRouter.get("/participants/substanceabuses/:participantID", participants.getAllParticipantSubstanceAbuse);

healthRouter.post("/:participantID/participants/urinalysis",healthWrite, participants.addUrinalysis);
healthRouter.get("/participants/urinalysis/:urinalysisID", participants.getUrinalysisByID);
healthRouter.put("/participants/urinalysis",healthWrite, participants.updateUrinalysis);
healthRouter.delete("/participants/urinalysis/:urinalysisID",healthWrite, participants.deleteUrinalysis);
healthRouter.get("/participants/urinalyses/:participantID", participants.getAllParticipantUrinalysis);
healthRouter.put("/:urinalysisID/urinalysis/:docID/:remove", participants.urinalysisDocumentUpload);

healthRouter.get("/participants/medications/:participantID", participants.getAllMedicationHistory);

healthRouter.post("/:participantID/participants/activemedications",healthWrite, participants.addMedication);
healthRouter.get("/participants/activemedication/:activemedicationID", participants.getMedicationsByID);
healthRouter.get("/participants/activemedications/:participantID", participants.getAllParticipantMedications);
healthRouter.put("/participants/activemedication",healthWrite, participants.updateMedication);
healthRouter.delete("/participants/activemedication/:activemedicationID",healthWrite, participants.deleteMedication);


healthRouter.post("/:participantID/participants/logmedication",healthWrite, participants.addLogMedication);
healthRouter.get("/participants/alllogmedications/:participantID", participants.getAllLogMedications);


module.exports = healthRouter;


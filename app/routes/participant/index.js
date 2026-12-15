var express                     = require('express'),
    error                       = require('../../errors'),
    participants                = require('../../controllers'),
    addressRoutes               = require('./address'),
    educationRoutes             = require('./education'),
    employmentRoutes            = require('./employment'),
    healthRoutes                = require('./health'),
    prereleaseContactRoutes     = require('./prereleasecontact'),
    custodyReviewRoutes         = require('./custodyreview'),
    criminalJusticeRoutes       = require('./criminaljustice'),
    prereleaseContactRoutes      = require('./prereleasecontact'),
    criminalJusticeRoutes        = require('./criminaljustice'),
    customRoutes                 = require('./custom'),
    multer                      = require('multer'),
    upload                      = multer({ dest: './images/participants/' }),
    auth                        = require('../../middleware/auth'),
    matchapp                    = require('../../middleware/matchapp'),

    demographicWrite            = auth.verifyAccess('demographic_info.write'),

    participantRoutes;



var router = express.Router();

// Mandatory Fields For Client ID Number and State Federal ID Number
router.get("/participants/client/checkmandatory", participants.getMandatoryField);
router.get("/participants/assessments",matchapp.bulidMatchCond(), participants.ParticipantsWithAssessmentRecords);

router.post("/participants", demographicWrite, matchapp.bulidMatchCond(), participants.addParticipant);
router.get("/participants",matchapp.bulidMatchCond(), participants.viewParticipants);
router.get("/participants_info/:isExcel/:draw", matchapp.bulidMatchCond(), participants.getParticipants);
router.get("/participants_active", matchapp.bulidMatchCond(), participants.getActiveParticipants);
router.get("/participants_active_serviceregion", matchapp.bulidMatchCond(), participants.getActiveServiceParticipants);
router.get("/participants/checkCount", participants.checkParticipantCount);
router.delete("/participants/:participantID", demographicWrite, participants.deleteParticipant);
router.get("/participants/:participantID", demographicWrite, participants.editParticipant);
router.put("/participants", demographicWrite, matchapp.bulidMatchCond(),participants.updateParticipant);
router.post("/participants/upload", demographicWrite, participants.uploadParticipants);
router.post("/participants/uploadmap", demographicWrite, participants.uploadParticipantsMap);
router.post("/participants/uploadsave", demographicWrite, participants.uploadParticipantsSave);
router.get("/participants/info/:participantID", participants.viewParticipant);
router.put("/:participantID/participants/:photo/:remove", demographicWrite, participants.paricipantPhotoUpload);
router.get("/participants/photo/:imageName", participants.getParticipantPhoto);
router.put("/participants/redflag/:participantID/:flag", participants.setFlag);
router.post("/:participantID/participants/transferRegion", demographicWrite, participants.addTransferRegion);
router.get("/participants/transferRegion/:transferRegionID", participants.getTransferRegionByID);
router.get("/participants/transfersRegion/:participantID",  participants.getTransferRegions);
router.delete("/participants/transfersRegion/:transferRegionID", demographicWrite, participants.deleteTransferRegion);
router.put("/participants/transferRegion/:transferRegionID", demographicWrite, participants.updateTransferRegion);


//upload participant's documents
router.post("/:participantID/participants/document/:category",  participants.uploadParticipantDocument);
router.get("/:participantID/participants/document/:category", participants.getParticipantDocuments);
router.delete("/participants/document/:docID",  participants.deleteParticipantDocument);
//Participant details for RNR
router.get("/participants/infoforRnr/:participantID", participants.getPrcntInfoForRnr);

//Participant details for Participant Activity Report
//get participants details assigned to current user
router.get("/participants/assigned/user", matchapp.bulidMatchCond(), participants.getAssignedToUser);
router.get("/participants/regionavail/:participantID/:regionID", participants.participantRegionCheck);

router.use(addressRoutes);
router.use(educationRoutes);
router.use(employmentRoutes);
router.use(healthRoutes);
router.use(criminalJusticeRoutes);
router.use(prereleaseContactRoutes);
router.use(customRoutes);
module.exports = router;

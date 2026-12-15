var express               = require('express'),
    participants          = require('../../controllers'),
    auth                  = require('../../middleware/auth'),
    notesWrite            = auth.verifyAccess('notes.write');
    assessmentWrite       = auth.verifyAccess('part_assessments.write');
    followupWrite         = auth.verifyAccess('followup.write');
    outcomeExitWrite      = auth.verifyAccess('outcome_exit.write');
    empeduCredentialWrite = auth.verifyAccess('emp_edu_credentials.write');
    trainingServiceWrite   = auth.verifyAccess('training_services.write');
    coreServiceWrite       = auth.verifyAccess('core_services.write');
    criminalJusticeWrite   = auth.verifyAccess('WIOA_criminal_justice.write');
    empeduPublicAssistanceWrite   = auth.verifyAccess('emp_edu_public_assistance.write');
    demographicWrite       =  auth.verifyAccess('new_participant.write');
    cbiProgramWrite       = auth.verifyAccess('part_cbi_program.write');
    liteYouthWrite    = auth.verifyAccess('part_liteyouth.write');

var assessmentRouter = express.Router();

assessmentRouter.get("/participants/custnotes/:participantID", participants.getNotes);
assessmentRouter.post("/:participantID/participants/custnotes", notesWrite,participants.addNotes);
assessmentRouter.put("/participants/custnotes",notesWrite, participants.updateNotes);
assessmentRouter.delete("/participants/custnotes/:notesID",notesWrite, participants.deleteNotes);
assessmentRouter.get("/participants/notes/:notesID", participants.getNotesByID);

assessmentRouter.get("/participants/customassesments/:participantID", participants.getCustAssessments);
assessmentRouter.post("/:participantID/customassesments",assessmentWrite, participants.addCustAssessments);

assessmentRouter.get("/participants/custfollowup/:participantID", participants.getFollowup);
assessmentRouter.post("/:participantID/custfollowup",followupWrite, participants.addFollowup);

assessmentRouter.get("/participants/custoutcomeexit/:participantID", participants.getOutcomeExit);
assessmentRouter.post("/:participantID/custoutcomeexit",outcomeExitWrite, participants.addOutcomeExit);

assessmentRouter.get("/participants/custempeducredential/:participantID", participants.getEmpEduCredentials);
assessmentRouter.post("/:participantID/custempeducredential",empeduCredentialWrite, participants.addEmpEduCredentials);
assessmentRouter.get("/participants/custrainingservice/:participantID", participants.getTrainingService);
assessmentRouter.post("/:participantID/custrainingservice",trainingServiceWrite, participants.addTrainingService);

assessmentRouter.get("/participants/custcoreservice/:participantID", participants.getCoreService);
assessmentRouter.post("/:participantID/custcoreservice",coreServiceWrite, participants.addCoreService);

assessmentRouter.get("/participants/custcriminaljustice/:participantID", participants.getWIOACriminalJusctice);
assessmentRouter.post("/:participantID/custcriminaljustice",criminalJusticeWrite, participants.addWIOACriminalJusctice);

assessmentRouter.get("/participants/custempedupublicassist/:participantID", participants.getEmpEduPublicAssistance);
assessmentRouter.post("/:participantID/custempedupublicassist",empeduPublicAssistanceWrite, participants.addEmpEduPublicAssistance);

assessmentRouter.get("/participants/custnewdemographic/:participantID", participants.getNewDemographic);
assessmentRouter.post("/:participantID/custnewdemographic",demographicWrite, participants.addNewDemographic);

assessmentRouter.post("/:participantID/cbiprogram",cbiProgramWrite, participants.addcbiProgram);
assessmentRouter.get("/:participantID/cbiprograms/:participantID",  participants.getcbiProgram);
assessmentRouter.get("/:participantID/cbiprogram/:participantID",  participants.getcbiProgramByID);
assessmentRouter.put("/participants/cbiprogram",cbiProgramWrite, participants.updatecbiProgram);
assessmentRouter.delete("/participants/cbiprogram/:participantID",cbiProgramWrite, participants.deletecbiProgram);

assessmentRouter.get("/participants/liteyouthparent/:participantID", participants.getLiteYouthParent);
assessmentRouter.post("/:participantID/liteyouthparent",liteYouthWrite, participants.addLiteYouthParent);

 module.exports = assessmentRouter;
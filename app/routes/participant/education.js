
var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    educationWrite      = auth.verifyAccess('education.write');

var educationRouter = express.Router();

educationRouter.get("/participants/educations/:participantID", matchapp.bulidMatchCond(), participants.getParticipantEducations);
educationRouter.post("/:participantID/participants/education",educationWrite, participants.addParticipantEducation);
educationRouter.get("/participants/education/:educationID", participants.editParticipantEducation);
educationRouter.put("/participants/education",educationWrite, participants.updateParticipantEdcuation);
educationRouter.delete("/participants/education/:educationID",educationWrite, participants.deleteParticipantEducation);
educationRouter.get("/assignededucation", participants.getAssignedEducationParticipants);
//educationRouter.get("/education/mandatory", educationWrite, participants.getMandatoryEducType);
educationRouter.get("/education/mandatory", participants.getMandatoryEducType);


module.exports = educationRouter;

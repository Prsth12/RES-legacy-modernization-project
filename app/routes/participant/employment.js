var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp')
    employmentWrite     = auth.verifyAccess('employment.write');


var employmentRouter = express.Router();

employmentRouter.post("/:participantID/participants/employments",employmentWrite, participants.addCurrentEmployment);
employmentRouter.get("/participants/employments/:participantID", matchapp.bulidMatchCond(), participants.getParticipantEmployments);
employmentRouter.get("/participants/employment/:employmentID", participants.editEmployment);
employmentRouter.get("/participants/employment/info/:employmentID", participants.viewEmployment);
employmentRouter.put("/participants/employment",employmentWrite, participants.updateEmployment);
employmentRouter.delete("/participants/employment/:employmentID",employmentWrite, participants.deleteEmployment);
employmentRouter.get("/assignedemployment", participants.getAssignedEmploymentParticipants);


module.exports = employmentRouter;


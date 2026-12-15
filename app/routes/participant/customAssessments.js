var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    assessmentWrite      = auth.verifyAccess('part_assessments.write');

var assessmentRouter = express.Router();

assessmentRouter.get("/participants/custAssesments/:participantID", participants.getAssessments);
assessmentRouter.post("/:participantID/custAssesments",assessmentWrite, participants.addAssessments);

module.exports = assessmentRouter;
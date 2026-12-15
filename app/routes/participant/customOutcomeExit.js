var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    outcomeExitWrite      = auth.verifyAccess('outcome_exit.write');

var outcomeExitRouter = express.Router();

outcomeExitRouter.get("/participants/custOutcomeExit/:participantID", participants.getOutcomeExit);
outcomeExitRouter.post("/:participantID/custOutcomeExit",outcomeExitWrite, participants.addOutcomeExit);

module.exports = outcomeExitRouter;
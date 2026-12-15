var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
   followupWrite      = auth.verifyAccess('followup.write');

var followupRouter = express.Router();

followupRouter.get("/participants/custFollowup/:participantID", participants.getFollowup);
followupRouter.post("/:participantID/custFollowup",followupWrite, participants.addFollowup);

module.exports = followupRouter;
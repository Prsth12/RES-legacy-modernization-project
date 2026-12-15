var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    empeduCredentialWrite      = auth.verifyAccess('emp_edu_credentials.write');

var empeduCredentialRouter = express.Router();

empeduCredentialRouter.get("/participants/custEmpEduCredential/:participantID", participants.getEmpEduCredentials);
empeduCredentialRouter.post("/:participantID/custEmpEduCredential",empeduCredentialWrite, participants.addEmpEduCredentials);

module.exports = empeduCredentialRouter;
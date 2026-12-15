
var express                     = require('express'),
    participants                = require('../../controllers'),
    auth                        = require('../../middleware/auth'),
    matchapp                    = require('../../middleware/matchapp'),
    preCntWrite                 = auth.verifyAccess('prerelease_contact.write');


var prereleaseContactRouter = express.Router();

prereleaseContactRouter.get("/participants/prereleasecontacts/:participantID",matchapp.bulidMatchCond(), participants.getPrereleaseContact);
prereleaseContactRouter.post("/:participantID/participants/prereleasecontact",preCntWrite, participants.addPrereleaseContact);
prereleaseContactRouter.get("/participants/prereleasecontact/:prereleaseContactID", participants.editPrereleaseContact);
prereleaseContactRouter.put("/participants/prereleasecontact",preCntWrite, participants.updatePrereleaseContact);
prereleaseContactRouter.delete("/participants/prereleasecontact/:prereleaseContactID",preCntWrite, participants.deletePrereleaseContact);
prereleaseContactRouter.get("/assignedprereleasecontact", participants.getAssignedPrereleaseContactParticipants);
prereleaseContactRouter.get("/participants/prereleasecontacts/:participantID", participants.viewPrereleaseContact);


module.exports = prereleaseContactRouter;


var express                 = require('express'),
    participants            = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    matchapp                = require('../../middleware/matchapp'),
    crnlJticeWrite          = auth.verifyAccess('criminal_justice.write');


var criminalJusticeRouter = express.Router();

criminalJusticeRouter.get("/participants/criminaljustices/:participantID", matchapp.bulidMatchCond(), participants.getCriminalJusticeHistory);
criminalJusticeRouter.post("/:participantID/participants/criminaljustice",crnlJticeWrite, participants.addcriminalJusticeHistory);
criminalJusticeRouter.get("/participants/criminaljustice/:criminaljusticehistoryID", participants.editCriminalJusticeHistory);
criminalJusticeRouter.put("/participants/criminaljustice",crnlJticeWrite, participants.updateCriminalJusticeHistory);
criminalJusticeRouter.delete("/participants/criminaljustice/:criminaljusticehistoryID",crnlJticeWrite, participants.deleteCriminalJusticeHistory);
/*criminalJusticeRouter.get("/assignedcriminaljustice",participants.getAssignedCriminaljusticeParticipants);*/
//This route is for report
criminalJusticeRouter.get("/getcriminaljusticepartcipants", participants.getCriminaljusticeAssignedParticipants);

module.exports = criminalJusticeRouter;

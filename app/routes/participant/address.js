var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    addrsWrite          = auth.verifyAccess('residential_info.write');

var addressRouter = express.Router();

addressRouter.post("/:participantID/participants/addresses",addrsWrite, participants.addParticipantAddresses);
addressRouter.get("/participants/addresses/:addressID", participants.editParticipantAddresses);
addressRouter.get("/participants/address/:participantID",matchapp.bulidMatchCond(), participants.viewParticipantAddresses);
addressRouter.put("/participants/addresses",addrsWrite, participants.updateParticipantAddresses);
addressRouter.delete("/participants/addresses/:addressID",addrsWrite, participants.deleteParticipantAddresses);
addressRouter.get("/assignedaddress/:participantID", participants.getAddressesByPID);


module.exports = addressRouter;

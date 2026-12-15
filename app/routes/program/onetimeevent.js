var express             = require('express'),
    onetimeeventController    = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    oneTimeEventWrite       = auth.verifyAccess('one_time_event.write');

var onetimeeventRouter = express.Router();

onetimeeventRouter.post("/onetimeevent",oneTimeEventWrite, onetimeeventController.addOneTimeEvent);
onetimeeventRouter.get("/onetimeevent/:startTime/:eventID/:event", onetimeeventController.getOneTimeEventByID);
onetimeeventRouter.get("/onetimeevent/viewinfo/:eventID", onetimeeventController.viewOneTimeEvent);
onetimeeventRouter.get("/onetimeevent", matchapp.bulidMatchCond(), onetimeeventController.getOneTimeEvent);
onetimeeventRouter.put("/onetimeevent", onetimeeventController.updateOneTimeEvent);
onetimeeventRouter.get("/cancel/onetimeevent/:startTime/:eventID/:event", onetimeeventController.cancelOneTimeEvent);


module.exports = onetimeeventRouter;
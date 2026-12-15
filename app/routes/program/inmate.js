var express             = require('express'),
    inmateController    = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    inmtePgmWrite       = auth.verifyAccess('inmate_program.write');


var inmateRouter = express.Router();

inmateRouter.post("/:participantID/participants/inmateprogram",inmtePgmWrite, inmateController.addInmateProgram);
inmateRouter.get("/participants/inmateprogram/:inmateProgramID", inmateController.getInmateProgramByID);
inmateRouter.get("/participants/inmateprogram/info/:inmateProgramID", inmateController.viewInmateProgram);
inmateRouter.put("/participants/inmateprogram",inmtePgmWrite, inmateController.updateInmateProgram);
inmateRouter.delete("/participants/inmateprogram/:inmateProgramID",inmtePgmWrite, inmateController.deleteInmateProgram);
inmateRouter.get("/inmateprogramparticipants", matchapp.bulidMatchCond(), inmateController.getInmateProgramParticipants);

module.exports = inmateRouter;
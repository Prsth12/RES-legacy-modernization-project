var express             = require('express'),
    releasenotesCtrl    = require('../../controllers');


var releasenotesRouter = express.Router();

releasenotesRouter.get("/:user/releasenotes", releasenotesCtrl.getAllReleaseNotes);
releasenotesRouter.get("/releasenotes/:releasenoteID", releasenotesCtrl.viewReleaseNotes);

module.exports = releasenotesRouter;

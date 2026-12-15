var express             = require('express'),
    adhocServiceController    = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    adhoceServicesWrite  = auth.verifyAccess('adhoc_services.write');

var adhocServiceRouter = express.Router();

adhocServiceRouter.post("/adhocservice",adhoceServicesWrite, adhocServiceController.addAdhocServices);
adhocServiceRouter.get("/adhocservice", adhocServiceController.getAllAdhocServices);
adhocServiceRouter.get("/adhocservice/:adhocID", adhocServiceController.getAdhocByID);
adhocServiceRouter.get("/adhocservice/viewinfo/:adhocID", adhocServiceController.viewAdhocService);
adhocServiceRouter.put("/adhocservice", adhocServiceController.updateAdhocService);
adhocServiceRouter.delete("/adhocservice/:adhocserviceID", adhocServiceController.deleteAdhocServiceByID);


module.exports = adhocServiceRouter;
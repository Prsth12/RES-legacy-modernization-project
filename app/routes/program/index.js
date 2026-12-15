var express                 = require('express'),
    initiatives             = require('../../controllers'),
    inmateRoutes            = require('./inmate'),
    assignmentRoutes        = require('./assignment'),
    attendanceRoutes        = require('./attendance'),
    taskRoutes              = require('./task'),
    onetimeeventRoutes      = require('./onetimeevent'),
    adhocServiceRoutes       = require('./adhocservices'),
    auth                    = require('../../middleware/auth'),
    matchapp                = require('../../middleware/matchapp'),
    initiativeWrite         = auth.verifyAccess('initiatives.write');


var initiativeRouter = express.Router();

initiativeRouter.post("/initiatives",initiativeWrite, initiatives.addInitiative);
initiativeRouter.get("/initiatives", matchapp.bulidMatchCond(),initiatives.viewInitiatives);
initiativeRouter.get("/initiatives/info/:id", initiatives.viewInitiative);
initiativeRouter.delete("/initiatives/:id",initiativeWrite, initiatives.deleteInitiative);
initiativeRouter.get("/initiatives/:id", initiatives.editInitiative);
initiativeRouter.put("/initiatives",initiativeWrite, initiatives.updateInitiative);
initiativeRouter.get("/initiativesForAssignments/:regionID", matchapp.bulidMatchCond(), initiatives.getDistinctInitiatives);
initiativeRouter.get("/initiativesForReport/", matchapp.bulidMatchCond(), initiatives.getReportInitiatives);
initiativeRouter.get("/supplierByInitiative/:initiativeID/:regionID", matchapp.bulidMatchCond(), initiatives.getSupplierByInitiative);
initiativeRouter.get("/programCostBySupplier/:assignment", initiatives.getProgramCostBySupplier);
initiativeRouter.get("/programCost/:initiativeID/:noOfParticipants", initiatives.getProgramCost);
initiativeRouter.get("/initiatives/track/:initiativeID/:supplierID/:regionID", initiatives.getTrackByInitSupplier);
initiativeRouter.get("/initiatives/tracks/attachment",matchapp.bulidMatchCond(), initiatives.getTracksAndInits);
initiativeRouter.get("/initiatives/courses/:initiativeID/:supplierID/:track",initiatives.getCourseCompTitle);

//for document upload
initiativeRouter.post("/:initiativeID/initiatives/document/:category",initiativeWrite, initiatives.uploadInitiativeDoc);
initiativeRouter.get("/:initiativeID/initiatives/document/:category", initiatives.getInitiativeDocs);
initiativeRouter.delete("/initiatives/document/:docID",initiativeWrite, initiatives.deleteInitiativeDoc);

initiativeRouter.use(inmateRoutes);
initiativeRouter.use(taskRoutes);
initiativeRouter.use(assignmentRoutes);
initiativeRouter.use(attendanceRoutes);
initiativeRouter.use(onetimeeventRoutes);
initiativeRouter.use(adhocServiceRoutes);

module.exports = initiativeRouter;
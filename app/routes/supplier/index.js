var express             = require('express'),
    supplierCtrl        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    supplierWrite       = auth.verifyAccess('supplier.write');


var supplierRouter = express.Router();

supplierRouter.get("/supplier/services", supplierCtrl.getServices);
supplierRouter.post("/supplier/services/filter", supplierCtrl.filterServices);
supplierRouter.post("/supplier/services/initiatives", supplierCtrl.filterInitiatives);
supplierRouter.get("/supplier", matchapp.bulidMatchCond(), supplierCtrl.getSuppliers);
supplierRouter.get("/supplier/regions/:supplierID", matchapp.bulidMatchCond(),supplierCtrl.getSupplierRegion);
supplierRouter.post("/supplier/filter", matchapp.bulidMatchCond(),supplierCtrl.filterSuppliers);
supplierRouter.post("/supplier",supplierWrite, supplierCtrl.addSupplier);
supplierRouter.get("/supplier/:supplierID", supplierCtrl.getSupplier);
supplierRouter.put("/supplier",supplierWrite, supplierCtrl.updateSupplier);
supplierRouter.delete("/supplier/:supplierID",supplierWrite, supplierCtrl.deleteSupplier);
supplierRouter.get("/supplier/supplierByService/:programID",matchapp.bulidMatchCond(), supplierCtrl.getSupplierByService);
supplierRouter.get("/supplier/info/:supplierID", supplierCtrl.viewSupplier);
supplierRouter.get("/supplier/services/housingAssistance", matchapp.bulidMatchCond(), supplierCtrl.housingAssistanceSuppliers);


module.exports = supplierRouter;

var express     = require('express'),
    controller  = require('../../controllers');

var paymentRouter = express.Router();

paymentRouter.get("/paymentExecute", controller.paymentExecute);
paymentRouter.get("/paymentCancel", controller.paymentCancel);
paymentRouter.get("/createWebProfile", controller.createWebProfile);
paymentRouter.get("/updateWebProfile", controller.updateWebProfile);
paymentRouter.get("/clientToken", controller.getClientToken);

//paymentRouter.get("/checkPayment/:paymentID",controller.paymentCheck);


module.exports = paymentRouter;

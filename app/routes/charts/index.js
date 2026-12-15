var express				= require('express'),
    matchapp            = require('../../middleware/matchapp'),
    controller 			= require('../../controllers');

var chartsRouter = express.Router();

    chartsRouter.get('/charts/activeinsurance', matchapp.bulidMatchCond(), controller.activeMedicalInsurance);
    chartsRouter.get('/charts/medicalneeds', matchapp.bulidMatchCond(), controller.medicalEquipNeeds);

module.exports = chartsRouter;

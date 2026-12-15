var express             = require('express'),
    bodyParser          = require('body-parser'),
    session             = require('express-session'),
    passport            = require('passport'),
    path                = require('path'),
    routes              = require('../routes'),
    auth                = require('./auth'),
    logger              = require('../logger'),
    config              = require('../config'),

    setupMiddleware;


setupMiddleware = function (app) {

    app.use(function (req, res, next) {
        res.locals.url = req.protocol + '://' + req.headers.host + req.url;
        next();
    });

    app.use(bodyParser.urlencoded({
        extended: true, limit: '5mb'
    }));

    app.use(bodyParser.json({limit: '10mb'}));

    app.use(session({
        secret: config.secret,
        rolling: false,
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1800000,
            httpOnly: true,
            sameSite: 'lax'
        }
    }));

    app.use(passport.initialize());
    app.use(passport.session());

	app.use(express.static(path.resolve('./public')));

    app.use(routes.coreRoutes);
    app.use(routes.userRoutes);

    app.use(auth.verifySessionTimeOut);
    app.use(auth.verifyToken);

    app.use(routes.adminRoutes);
    app.use(routes.participantRoutes);
    app.use(routes.lookupRoutes);
    app.use(routes.programmingRoutes);
    app.use(routes.caseManagementRoutes);
    app.use(routes.reportRoutes);
    app.use(routes.supplierRoutes);
    app.use(routes.referralRoutes);
    app.use(routes.dashboardRoutes);
    app.use(routes.chartRoutes);
    app.use(routes.superAdminRoutes);
    app.use(routes.releasenotesRoutes);
    app.use(routes.supportRoutes);

    app.use(function (err, req, res, next) {
        if(err) {
            var statusCode = err.statusCode ? err.statusCode : 400;
            var message = err.message ? err.message : 'Something went wrong';
            res.status(statusCode).json({message : message});
        } else {
            next();
        }
    });


}

module.exports              = setupMiddleware;

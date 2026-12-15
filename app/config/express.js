'use strict';

/**
 * Module dependencies.
 */
var fs = require('fs'),
	http = require('http'),
	https = require('https'),
	express = require('express'),
	//morgan = require('morgan'),
	bodyParser = require('body-parser'),
	session = require('express-session'),
	compress = require('compression'),
	methodOverride = require('method-override'),
	cookieParser = require('cookie-parser'),
	helmet = require('helmet'),
	passport = require('passport'),
	/*mongoStore = require('connect-mongo')({
		session: session
	}),*/
	flash = require('connect-flash'),
	config = require('./config'),
	consolidate = require('consolidate'),
	path = require('path'),
	jwt = require('jsonwebtoken'),
	winston = require('winston');

module.exports = function(db) {
	//var logfile = fs.createWriteStream('./logfile.log', {flags: 'a'});
	// Initialize express app
	var app = express();

	app.set('superSecret', config.secret);

	// Globbing model files
	console.log("About to Resolve model paths");
	config.getGlobbedFiles('./app/models/**/*.js').forEach(function(modelPath) {
		console.log("Resolve model path: ", modelPath);
		require(path.resolve(modelPath));
	});

	/*var schedule = require('../app/schedules');
	schedule.init();*/

	// Setting application local variables
	app.locals.title = config.app.title;
	app.locals.description = config.app.description;
	app.locals.keywords = config.app.keywords;
	app.locals.facebookAppId = config.facebook.clientID;
	app.locals.jsFiles = config.getJavaScriptAssets();
	app.locals.cssFiles = config.getCSSAssets();

	// Passing the request url to environment locals
	//app.use(express.logger({ format: 'tiny', stream: logfile}));
	/*app.use(morgan('combined', {
		stream: logfile,
		skip: function (req, res) { return res.statusCode < 400 }
	}));
	morgan('combined', {
		skip: function (req, res) { return res.statusCode < 400 }
	})*/

	winston.add(winston.transports.File, {
		filename: 'reentry_log.log',
		handleExceptions: true,
		humanReadableUnhandledException: true
	});
	winston.cli();

	app.use(function(req, res, next) {
		res.locals.url = req.protocol + '://' + req.headers.host + req.url;
		next();
	});

	// Should be placed before express.static
	app.use(compress({
		filter: function(req, res) {
			return (/json|text|javascript|css/).test(res.getHeader('Content-Type'));
		},
		level: 9
	}));

	// Showing stack errors
	app.set('showStackError', true);

	// Set swig as the template engine
	app.engine('server.view.html', consolidate[config.templateEngine]);

	// Set views path and view engine
	app.set('view engine', 'server.view.html');
	app.set('views', './app/public/views');

	//app.set('view engine', 'ejs');

	// Environment dependent middleware
	/*if (process.env.NODE_ENV === 'development') {
		// Enable logger (morgan)
		app.use(morgan('dev'));

		// Disable views cache
		app.set('view cache', false);
	} else if (process.env.NODE_ENV === 'production') {
		app.locals.cache = 'memory';
	}else{
		// Enable logger (morgan)
		app.use(morgan('dev'));
	}*/

	// Request body parsing middleware should be above methodOverride
	app.use(bodyParser.urlencoded({
		extended: true
	}));
	app.use(bodyParser.json());
	app.use(methodOverride());

	// CookieParser should be above session
	app.use(cookieParser());

	app.use(session({
		secret: 'secret',
		resave: true,
		saveUninitialized: true,
		key: 'cookie.sid',
		maxAge: null
	}));

	/*// Express MongoDB session storage
	app.use(session({
		saveUninitialized: true,
		resave: true,
		secret: config.sessionSecret,
		/!*store: new mongoStore({
		 db: db.connection.db,
		 collection: config.sessionCollection
		 })*!/
	}));
*/
	// use passport session
	app.use(passport.initialize());
	app.use(passport.session());

	// connect flash for flash messages
	app.use(flash());

	// Use helmet to secure Express headers
	app.use(helmet.xframe());
	app.use(helmet.xssFilter());
	app.use(helmet.nosniff());
	app.use(helmet.ienoopen());
	app.disable('x-powered-by');

	// Setting the app router and static folder
	app.use(express.static(path.resolve('./public')));
	//app.use(logger());

	/*var mongoMiddleware = function (req, res, next) {
		req.mainConn      = db;
		next();
	};
	app.use(mongoMiddleware);*/

	require(path.resolve('./app/app-routes/users.server.routes.js'))(app);
	require(path.resolve('./app/app-routes/core.server.routes.js'))(app);
	
	app.use(function(req, res, next) {
		var token = req.body.token || req.query.token || req.headers['x-access-token'];
		if (token) {
			jwt.verify(token, app.get('superSecret'), function(err, decoded) {
				if (err) {
					return res.json({ success: false, message: 'Failed to authenticate token.' });
				} else {
					req.decoded = decoded;
					next();
				}
			});
		} else {
			return res.status(403).send({
				success: false,
				message: 'No token provided.'
			});
		}
	});

	// Globbing routing files
	console.log("About to get all routes");
	config.getGlobbedFiles('./app/routes/**/*.js').forEach(function(routePath) {
		console.log("Resolve route path: ", routePath);
		require(path.resolve(routePath))(app);
	});

/*	//Helper for ensuring authentication
	function ensureAuthenticated(req, res, next) {
		//console.log("req.session.reportingMonthList:"+JSON.stringify(req.session.reportingMonthList));
		if (req.isAuthenticated()) {
			console.log(moment().utc().local().format("YYYY-MM-DD hh:mm:ss")+": Cookie MaxAge:"+req.session.cookie.maxAge+" Requested URL: "+req.url);
			req.session.cookie.maxAge = validSessionDuration;
			return next();
		}
		console.log("Authentication failed - Redirecting to Login...."+req.session.cookie.maxAge);
		res.redirect('/login');
	}*/

	if (process.env.NODE_ENV === 'secure') {
		// Log SSL usage
		console.log('Securely using https protocol');

		// Load SSL key and certificate
		var privateKey = fs.readFileSync('./config/sslcerts/key.pem', 'utf8');
		var certificate = fs.readFileSync('./config/sslcerts/cert.pem', 'utf8');

		// Create HTTPS Server
		var httpsServer = https.createServer({
			key: privateKey,
			cert: certificate
		}, app);

		// Return HTTPS server instance
		return httpsServer;
	}

	// Return Express server instance
	return app;
};
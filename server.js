'use strict';

require('dotenv').config();

process.env.NODE_ENV = process.env.NODE_ENV || 'development';

var reentry 		= require('./app');

reentry();

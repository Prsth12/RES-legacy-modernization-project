var winston             = require('winston'),
    DailyRotateFile     = require('winston-daily-rotate-file'),
    fs                  = require('fs'),
    path                = require('path'),
    initNNRJLogger;

initNNRJLogger = function () {
    var logDir = 'log';
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir);
    }
    winston.transports.DailyRotateFile = DailyRotateFile;
    var nnrjlogger = new (winston.Logger)({
        exceptionHandlers: [
            new (winston.transports.DailyRotateFile)({filename: path.resolve('./'+logDir+'/nnrj-exception.log'), humanReadableUnhandledException: true,maxsize: 1024 * 1024 * 5})
        ],
        transports: [
            new (winston.transports.DailyRotateFile)({ filename: path.resolve('./'+logDir+'/nnrj-info.log'),name: 'info', maxsize: 1024 * 1024 * 10, level: 'info'}),
            new (winston.transports.DailyRotateFile)({ filename: path.resolve('./'+logDir+'/nnrj-error.log'),name: 'error', maxsize: 1024 * 1024 * 5, level: 'error'})
        ],
        exitOnError: false
    });
    return nnrjlogger;
}
module.exports = initNNRJLogger();
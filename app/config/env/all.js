var  _                  = require('lodash'),
    glob                = require('glob');

module.exports = {
    app: {
        title: 'REENTRY SOFTWATE',
        description: 'Full-Stack JavaScript with MongoDB, Express, AngularJS, and Node.js',
        keywords: 'MongoDB, Express, AngularJS, Node.js'
    },
    
    templateEngine: 'swig',
    sessionSecret: process.env.SESSION_SECRET,
    sessionCollection: 'sessions',
    authTokenExpiry: '12h',

    getGlobbedFiles : function (globPatterns, removeRoot) {

        var _this = this;

        var urlRegex = new RegExp('^(?:[a-z]+:)?\/\/', 'i');

        var output = [];

        if (_.isArray(globPatterns)) {
            globPatterns.forEach(function (globPattern) {
                output = _.union(output, _this.getGlobbedFiles(globPattern, removeRoot));
            });
        } else if (_.isString(globPatterns)) {
            if (urlRegex.test(globPatterns)) {
                output.push(globPatterns);
            } else {
                var files = glob.sync(globPatterns, {
                });
                if (removeRoot) {
                    files = files.map(function (file) {
                        return file.replace(removeRoot, '');
                    });
                }

                output = _.union(output, files);
            }
        }

        return output;
    }

};

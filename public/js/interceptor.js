angular
    .module('reentry')
    .config(function($httpProvider){
        $httpProvider.interceptors.push(function($q, $rootScope) {
            return {
                'request': function(config) {
                    if($rootScope.currentUser && $rootScope.currentUser.token){
                        config.headers['x-access-token'] = $rootScope.currentUser.token;
                    }
                    return config;
                }
            };
        });
    });

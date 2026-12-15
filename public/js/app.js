/**
 * Reentry Application module
 *
 */
(function () {
    angular.module('reentry', [
        'ui.router',                    // Routing
        'oc.lazyLoad',                  // ocLazyLoad
        'ui.bootstrap',                 // Ui Bootstrap
        'pascalprecht.translate',       // Angular Translate
        'ngIdle',                       // Idle timer
        'ngSanitize',                    // ngSanitize
        'toaster',
        'ngMask',
        'ngFileUpload',
        'ngCookies',
        'ui.timepicker',
        'datatables',
        'datatables.columnfilter',
        'datatables.light-columnfilter',
        'datatables.buttons'
        //'signup-app',
        
    ]).service('httpInterceptor', function ($q, $rootScope) {

        var numLoadings = 0;

        return {
            request: function (config) {
                numLoadings++;
                // Show loader
                $rootScope.$broadcast("loader_show");
                if(config.url.indexOf('/dashboard/events/') > -1 || config.url.indexOf('/dashboard/counter/') > -1){
                    $rootScope.$broadcast("loader_hide");
                }
                return config || $q.when(config)
            },
            response: function (response) {
                if ((--numLoadings) <= 1) {
                    // Hide loader
                    $rootScope.$broadcast("loader_hide");
                }
                return response || $q.when(response);
            },
            responseError: function (response) {
                if (!(--numLoadings)) {
                    // Hide loader
                    $rootScope.$broadcast("loader_hide");
                }
                return $q.reject(response);
            }
        };
    }).directive("loader", function () {
            return function ($scope, element) {
                $scope.$on("loader_show", function () {
                    return element.show();
                });
                return $scope.$on("loader_hide", function () {
                    return element.hide();
                });
            };
        }
    ).config(function ($httpProvider) {
        $httpProvider.interceptors.push('httpInterceptor');
    });

})();

// Other libraries are loaded dynamically in the config.js file using the library ocLazyLoad
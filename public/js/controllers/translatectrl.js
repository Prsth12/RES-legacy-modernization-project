function translateCtrl($translate, $scope) {
    $scope.changeLanguage = function (langKey) {
        $translate.use(langKey);
        $scope.language = langKey;
    };
}

angular
    .module('reentry')
    .controller('translateCtrl', translateCtrl);
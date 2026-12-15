function userAgreementCtrl($rootScope, $state, $stateParams, $scope, $http, $location, $modalStack, $modal, toaster, CookieService,$window) {

    $scope.userAgreementFlag = true;
    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };
    $scope.createUserAgreementPDF = function () {
        $http.get('/admin/useragreement/createpdf').success(function (res) {
            if(res.message == 'created'){
                var popup_window = $window.open('/views/terms/reentry_terms.pdf');
                if (popup_window == null || typeof(popup_window)=='undefined') {
                    toaster.pop({
                        type: 'error',
                        body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                        showCloseButton: true,
                        timeout: 5000
                    });
                } else {
                    $scope.userAgreementFlag = false;
                }

            }
        }).error(function (err) {
            toaster.pop({
                type: 'error',
                body: err.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }
    $scope.reAcceptUsrAgr = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.put('/users/agreement').then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: 'New Term Accepted by user',
                    showCloseButton: true,
                    timeout: 3000
                });
                $scope.closeModal();
                location.reload();

            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'some thing went wrong. please contact administrator',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    }
}
angular
    .module('reentry')
    .controller('userAgreementCtrl', userAgreementCtrl);
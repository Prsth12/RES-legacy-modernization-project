function modalCtrl($scope, $modalInstance, result, $window) {

    $scope.result = result;

    $scope.closeModal = function (action) {
        $modalInstance.dismiss('cancel');
        if(action === 'reload') {
            $window.location.reload();
        }
    };
}

angular
    .module('reentry')
    .controller('modalCtrl', modalCtrl);
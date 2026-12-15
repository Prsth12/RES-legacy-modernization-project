function settingsCtrl($rootScope, $scope, $http, $state, $filter, toaster, dashboardConfigService) {
    $scope.counts = {
        counts: [],
        links: []
    };
    $scope.countList=[];
    $scope.linkList=[];
    dashboardConfigService.getdashboardConfig($rootScope.currentUser.plan, $rootScope.currentUser.user.roles).then(function (res) {
        $scope.countList = res;
    });
    $scope.getDashboardSettings = function () {
        $http.get('/users/dashboard/settings').then(function (res) {
            $scope.counts = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.updateSettings = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/users/dashboard/settings', $scope.counts).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: res.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                form.$setPristine();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }else {
            toaster.pop({
                type: 'warning',
                body: 'Please select atleast one.',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.userSettings = {};
    $scope.getUserSettings = function () {
        $http.get('/users/settings').then(function (res) {
            $scope.userSettings = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.updateUserSetting = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/users/settings', $scope.userSettings).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: res.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                form.$setPristine();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    }

    $scope.mandatoryFields = {};
    $scope.viewMF=false;
    $scope.addMandatoryFields = function () {
        if(_.isEmpty($scope.mandatoryFields)){
            $scope.mandatoryFields.clientIDNumber=false;
            $scope.mandatoryFields.stateIDNumber=false;
        }
            $http.post('/users/addMandatory', $scope.mandatoryFields).then(function (resp) {
                if(resp.data){
                    toaster.pop({
                        type: 'success',
                        body: "Mandatory field added successfully",
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.viewMF=true;
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            })
    }

    $scope.getMandatoryFields = function () {
        $http.get('/users/MandatoryFields').then(function (res) {
            if(res.data){
                $scope.mandatoryFields.clientIDNumber = res.data.demographics.clientIDNumber;
                $scope.mandatoryFields.stateIDNumber = res.data.demographics.stateFedralIDNumber;
                $scope.viewMF=true;
            }
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };


    $scope.updateMandatoryFields = function () {
        if(_.isEmpty($scope.mandatoryFields)){
            $scope.mandatoryFields.clientIDNumber=false;
            $scope.mandatoryFields.stateIDNumber=false;
        }
        $http.put('/users/updateMandatory', $scope.mandatoryFields).then(function (res) {
            toaster.pop({
                type: 'success',
                body: "Mandatory field updated successfully",
                showCloseButton: true,
                timeout: 2000
            });
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        })
    }
}

angular
    .module('reentry')
    .controller('settingsCtrl', settingsCtrl);
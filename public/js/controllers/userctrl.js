function UsersCtrl($rootScope,$scope,$http, $modalStack,Upload,toaster,ConfirmOnAccept,$state, verificationService, $window){

    $scope.userInfoCopy={};
    $scope.userInfoCopy.address={};
    $scope.editProfile=function(){
        angular.copy($scope.user,$scope.userInfoCopy);
        $scope.userInfoCopy.photo = null;
        $scope.userInfoCopy.clientlogo = null;
        $state.go('users.edit_profile');
    };

    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };
    $scope.userNotify = function (form) {
        $scope.closeModal();
        $state.go('users.profile');
    };
    $scope.userDisablePushNotify = function () {
        $scope.closeModal();
        $http.get('/users/pushnotify').success(function (res) {
            //Disable 2FA push notify
        }).error(function (err) {
            toaster.pop({
                type: 'error',
                body: err.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    //To clear password data
    $scope.clearPwrdDetails = function () {
        $scope.userInfoCopy.currentPassword = '';
        $scope.userInfoCopy.newPassword = '';
        $scope.userInfoCopy.verifyPassword = '';
    };

    $scope.updateSignupUser=function(form){
        //ConfirmOnAccept.confirm("EULA must be updated with the new organization address. Please confirm to proceed ahead.",function(data){
        //API to check the valid phone number
        verificationService.checkValidPhone($scope.userInfoCopy.phone).then(function (phoneType) {
            if(phoneType.data && phoneType.data.phoneCarrierType){
                $scope.userInfoCopy.pushNotify = true;
                $scope.userInfoCopy.phoneCarrierType = phoneType.data.phoneCarrierType;
                $scope.resetPhoneValidity(form);
                if($scope.userInfoCopy.isAdmin&& (JSON.stringify($scope.userInfoCopy.address) !== JSON.stringify($rootScope.user.address))){
                    ConfirmOnAccept.confirm("Your profile changes require updates be made to your End User License Agreement on file, to proceed, please select “Accept” to update the EULA accordingly, or “Decline” to revert to the previous profile information.",function(data){
                        if(data) {
                            if (form.$valid) {
                                $scope.updateSignupUserSubFunc();
                            }
                        }
                    });
                } else {
                    if (form.$valid) {
                        $scope.updateSignupUserSubFunc();
                    }
                }
            } else {
                form.phone.$setValidity("hasValidPhone", false);
            }
        });
    };

    $scope.resetPhoneValidity = function(form){
        form.phone.$setValidity("hasValidPhone", true);
    };

    $scope.updateSignupUserSubFunc = function () {
        Upload.upload({
            url: '/users/update',
            method: 'POST',
            headers: {'Content-Type': 'multipart/form-data'},
            data: $scope.userInfoCopy
        }).then(function (resp) {
            toaster.pop({
                type: resp.data.status,
                body: resp.data.message,
                showCloseButton: true,
                timeout: 2000
            });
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
            $http.get('/users/me').success(function (res) {
                $rootScope.currentUser.user = res.user;
                $rootScope.currentUser.plan = res.plan;
                $rootScope.currentUser.state = res.state;
                $rootScope.currentUser.suspensionDate = res.suspensionDate;
                $rootScope.currentUser.user.displayName = res.user.displayName;
                $rootScope.user = res.user;
                //get user role
                $http.get("/users/role/" + JSON.stringify($rootScope.currentUser.user.client.roles)).success(function (res) {
                    $rootScope.currentUser.user.roles = res;
                    $rootScope.currentUser.role = $rootScope.currentUser.user.client.roles;
                    $http.get("/users/region/setup").then(function (res) {
                        $rootScope.currentUser.user.availableRegions = res.data.availableRegions || [];
                        $rootScope.currentUser.user.choosedRegion = res.data.choosedRegion || [];
                    }, function (err) {
                        $rootScope.currentUser.user.availableRegions = [];
                        $rootScope.currentUser.user.choosedRegion = [];
                    });
                });
                $http.get('/users/photo/' + $rootScope.currentUser.user._id).then(function (resp) {
                    $rootScope.currentUser.pic = resp.data.photo;

                }, function (err) {

                });

                //get client logo
                $http.get('/users/clientlogo/' + $rootScope.currentUser.user._id).then(function (resp) {
                    $rootScope.clientlogo = resp.data.clientlogo;
                    $state.go('users.profile');
                }, function (err) {

                });
            });
        }, function (resp) {
            toaster.pop({
                type: 'error',
                body: resp.data.message || 'Something went wrong!',
                showCloseButton: true,
                timeout: 2000
            });
        }, function (evt) {
            var progressPercentage = parseInt(100.0 * evt.loaded / evt.total);
            $scope.progress = progressPercentage;
        });
    };

    $scope.resetVerificationCode = function (type) {
        $http.put("/users/update/verify/reset", {contactType: type}).then(function (res) {
            toaster.pop({
                type: 'success',
                body: res.data.message,
                showCloseButton: true,
                timeout: 3000
            });
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Some thing went wrong. Please try again',
                showCloseButton: true,
                timeout: 3000
            });
        })
    };

    $scope.twoFactorForm = {};
    $scope.twoFactorDetails = {};
    $scope.getOTPCode = false;
    $scope.getTwoFactorDetails = function(){
        $scope.getOTPCode = false;
        $http.get('/users/twofactor').then(function (resp) {
            $scope.twoFactorForm = resp.data;
            $scope.twoFactorDetails = angular.copy(resp.data);
        }, function (err) {
            $scope.twoFactorForm = {};
            $scope.twoFactorDetails = {};
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong. Unable to get user details!',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.CheckTwoFactorAuth = function(type){
        var checked = $scope.twoFactorForm.hasTwoFactorAuth;
        if(checked && !$scope.twoFactorDetails.hasTwoFactorAuth) {
            $http.post('/users/phone/sendotp', {type:type}).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: resp.data.message || 'Successfully sent!',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getOTPCode = true;
            }, function (err) {
                if(type === ""){
                    $scope.getOTPCode = false;
                    $scope.getTwoFactorDetails();
                }
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong. Unable to get user details!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.updateTwoFactor = function() {
        var twoFactorPost = {
            code : $scope.twoFactorForm.otp,
            status: $scope.twoFactorForm.hasTwoFactorAuth
        };
        $http.post('/users/twofactor',twoFactorPost).then(function(resp){
            toaster.pop({
                type: 'success',
                body: resp.data.message || 'Details updated Successfully.',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.getOTPCode = false;
            $scope.userInfoCopy.hasTwoFactorAuth=$scope.twoFactorForm.hasTwoFactorAuth;
            $state.go('users.edit_profile');
        }, function(err){
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong. Unable to process request',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
}

angular
    .module('reentry')
    .controller('UsersCtrl', UsersCtrl);
function loginCtrl($rootScope, $state, $stateParams, $scope, $http, $location, $modalStack, $modal, toaster, $window,$filter,
                   LookupService, $ocLazyLoad, AuthStateService) {
    $scope.user = {};
    //$scope.user.invalid = true;
    $scope.clients = ["New York Jail", "Chicago Jail", "California Jail"];
    $scope.client = "";
    $scope.importLookup = {};

    var signupSteps = ['step_one', 'step_two', 'step_three','step_four'];
    $scope.signupStep = signupSteps[0];
    var signupProgressWidth=['10','35','60','85'];
    $scope.signupProgress=signupProgressWidth[0];

    /*$scope.newTerm=null;
    $scope.admin=null;
    $scope.signunDate=null;
    $scope.OldsignunDate=null;*/

    $scope.updateReleaseCounter = function () {
        $http.put('/users/releasecounter').then(function (response) {
        });
    };

    $scope.updateTaskNotificationCount = function () {
        $http.put('/users/taskNotificationCount').then(function (response) {
        });
    };

    $scope.updateFiremanDetails = function (form) {
        $scope.authenticate(form);
    };

    $scope.authenticate = function (form) {
        $rootScope.participantID = false;
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            var isFireManLogin = Boolean($scope.user.client && $scope.user.password === ''),
                signinURL = isFireManLogin ? '/users/fireman/signin' : '/users/signin';

            if (!isFireManLogin) {
                // Hide any prior identity in this tab while credentials are
                // checked, but preserve a newer shared cookie owned by another
                // tab until this login actually succeeds.
                AuthStateService.blockSessionChange();
            }

            $http.post(signinURL, {
                username: $scope.user.username,
                password: $scope.user.password,
                clientID: $scope.user.client,
                userID: $scope.user.userID
            }).then(function (result) {
                toaster.clear();
                $scope.closeModal();
                if (result.data["Type_Of_Auth"] == '2FA') {
                    toaster.pop({
                        type: 'success',
                        body: result.data["message"],
                        showCloseButton: true,
                        timeout: 5000
                    });
                    $state.go('verification_code', {
                        username: $scope.user.username,
                        token: result.data.verificationToken,
                        phone: result.data.phone_SMS
                    });
                } else {
                    $scope.authenticateSubFunc(result);
                }
            }, function (err) {
                $scope.user.invalid = true;
                if (err.data.message === 'Email address not verified') {
                    $scope.user.loginError = err.data.message;
                }
                else {
                    $scope.user.loginError = undefined;
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 4000
                    });
                }
            });
        }
    };

    $scope.signInVerification = function(form){
        $rootScope.participantID = false;
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            AuthStateService.blockSessionChange();
            $http.post('/users/signin/verify', {
                username: $state.params.username,
                token: $state.params.token,
                verificationCode: $scope.user.verificationCode
            }).then(function (result) {
                $scope.authenticateSubFunc(result);
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 4000
                });
            });
        }
    };

    $scope.resendVerificationCode = function (type) {
        $http.put("/users/signin/verify", {
            username: $state.params.username,
            token: $state.params.token,
            contactType: type
        }).then(function (res) {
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

    $scope.authenticateSubFunc = function(result){
        $scope.user = result.data.user;
        $scope.user.invalid = false;
        $scope.user.loginError = undefined;

        if (!AuthStateService.set(result.data, true, false)) {
            toaster.pop({
                type: 'error',
                body: 'Unable to establish a secure login session. Please try again.',
                showCloseButton: true,
                timeout: 4000
            });
            return;
        }
        var authenticatedToken = result.data.token,
            authenticatedUserID = result.data.user._id;

        $scope.newTerm= result.data.user.newTermAccepted;
        $scope.admin=result.data.user.isAdmin;
        $scope.signup_Date=new Date(result.data.user.created).toJSON().slice(0,10);
        $scope.oldSignup_Date=new Date('2019-04-01').toJSON().slice(0,10);
        $scope.pushNotify = result.data.user.pushNotify;
        $window.onkeydown = function (event) {
            if (event.keyCode == 27) {
                $scope.userAgrFlagUpdate();
            }
        };
        //get user role
        $http.get("/users/role/" + JSON.stringify($scope.user.client.roles)).then(function (res) {
            if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                return;
            }
            $rootScope.currentUser.user.roles = res.data;
            $rootScope.currentUser.role = $scope.user.client.roles;
            if (!AuthStateService.markReady(authenticatedToken)) {
                return;
            }
            if ($rootScope.currentUser.user.roles.indexOf('appadmin') > -1) {
                $state.go('appadmin.clientssummary');
            } else if($rootScope.currentUser.user.roles.indexOf('client') > -1){
                $state.go('clients.info');
            } else {
                //get user regions for setup
                $http.get("/users/region/setup").then(function (res) {
                    if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                        return;
                    }
                    $rootScope.currentUser.user.availableRegions = res.data.availableRegions|| [];
                    $rootScope.currentUser.user.choosedRegion = res.data.choosedRegion || [];
                    $state.go("dashboards.dashboard_1", {null: null}).then(function (resp) {
                        if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                            return;
                        }
                        if ($scope.admin && !$scope.pushNotify) {
                            angular.copy(result.data.user, $scope.userInfoCopy);
                            var modalInstance = $modal.open({
                                templateUrl: 'views/modal_pushnotify.html',
                                backdrop: false,
                                controller: 'UsersCtrl',
                                windowClass: "right fade modal-signup",
                                resolve: {
                                    loadPlugin: function ($ocLazyLoad) {
                                        return $ocLazyLoad.load([
                                            {
                                                files: ['js/controllers/userctrl.js']
                                            }
                                        ]);
                                    }
                                }
                            });
                        }
                        $scope.userAgrFlagUpdate();
                    }, function (err) {
                        if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                            return;
                        }
                        $rootScope.currentUser.user.availableRegions = [];
                        $rootScope.currentUser.user.choosedRegion = [];
                        $state.go("dashboards.dashboard_1");
                    });
                }, function (err) {
                    if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                        return;
                    }
                    $rootScope.currentUser.user.availableRegions = [];
                    $rootScope.currentUser.user.choosedRegion = [];
                    $state.go("dashboards.dashboard_1");
                });
            }
        }, function (err) {
            if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                return;
            }
            $scope.signout();
            toaster.pop({
                type: 'error',
                body: 'Internal system error. please contact support',
                showCloseButton: true,
                timeout: 4000
            });
        });

        $scope.closeModal();

        if ($scope.user.lastLoginDate === undefined && $scope.user.isAdmin === true && !$scope.user.fireMan) {
            $http.post("/lookup/import").success(function (res) {});
        }

        //update last login date
        if (!$scope.user.fireMan){
            $http.put("/users/lastlogin/" + $scope.user._id).success(function (res) {});
        }

        //get user photo
        $http.get('/users/photo/' + authenticatedUserID).then(function (resp) {
            if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                return;
            }
            $rootScope.currentUser.pic = resp.data.photo;
        }, function (err) {

        });

        //get client logo
        $http.get('/users/clientlogo/' + authenticatedUserID).then(function (resp) {
            if (!AuthStateService.isCurrentToken(authenticatedToken)) {
                return;
            }
            $rootScope.clientlogo = resp.data.clientlogo;
        }, function (err) {

        });
    };

    $scope.resendVerificationEmail = function () {
        $http.put('/users/resendverificationemail',{username: $scope.user.username,clientID: $scope.user.client}).then(function (res) {
            toaster.pop({
                type: 'success',
                body: 'Resend verification email has been sent',
                showCloseButton: true,
                timeout: 3000
            });
        },function (err) {
            toaster.pop({
                type: 'error',
                body: 'some thing went wrong. please contact administrator',
                showCloseButton: true,
                timeout: 3000
            });
        })
    }

    $scope.signupModal = function() {
        $scope.closeModal();
        $http.get('/getplans/'+ false).then(function(plans){
            $rootScope.plans={};
            var freeplan={};
            var customplans=[];
            if(plans.data.plans !=null){
                for(var i in plans.data.plans){
                    if(plans.data.plans[i].isFree===true){
                        freeplan=plans.data.plans[i];
                    }else{
                        customplans.push(plans.data.plans[i]);
                    }
                }
                $rootScope.plans.freeplan=freeplan;
                $rootScope.plans.customplans=customplans;
                var modalInstance = $modal.open({
                    templateUrl : 'views/modal_signup.html',
                    backdrop: false,
                    controller : loginCtrl,
                    windowClass: "right fade modal-signup"
                });
            }else{
                toaster.pop({
                    type: 'error',
                    body:'Sorry! No plans available right now.',
                    showCloseButton: true,
                    timeout: 3000
                });
            }
        },function(err){
            toaster.pop({
                type: 'error',
                body:'Something went wrong. Please contact us',
                showCloseButton: true,
                timeout: 3000
            });
        });
    };

    //Pricing Plan cost
    if($rootScope.plans){
        $scope.user.price=$rootScope.plans.freeplan.price;
        $scope.user.planID=$rootScope.plans.freeplan._id;
    }

    $scope.planChange=function(id){
        $scope.user.price=$filter('planPrice')($rootScope.plans.customplans,id);
    }

    /*    $scope.goStep2=function(plan, id){
            $scope.user.planID = id;
            if(plan=='freetrial'){
                $scope.user.pricing='freetrial';
                $scope.user.paymentMethod = null;
            }else{
                $scope.user.pricing='custom';
            }
            $scope.signupStep = signupSteps[1];
            $scope.signupProgress=signupProgressWidth[1];
        }*/
    $scope.goStep2=function(){
        $scope.signupStep = signupSteps[1];
        $scope.signupProgress=signupProgressWidth[1];
    }
    $scope.previous=function(){
        var step=signupSteps.indexOf($scope.signupStep);
        $scope.signupStep=signupSteps[step-1];
        $scope.signupProgress=signupProgressWidth[$scope.signupProgress-1];
    }
    $scope.signupStep1=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.signupStep = signupSteps[2];
            $scope.signupProgress=signupProgressWidth[2];
        }
    };
    $scope.goStep4=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            /*  if($scope.user.pricing=='freetrial'){
                  $scope.registerUser(form);
              }else{*/
            $scope.signupStep = signupSteps[3];
            $scope.signupProgress=signupProgressWidth[3];
            /*}*/
        }
    }

    $scope.loginTOClient=function (client) {
        $http.get("/users/role/" + client.role).success(function (res) {
            $rootScope.currentUser.user.roles = res;
            $rootScope.client = client;
            $state.go("dashboards.dashboard_1");
        }, function (err) {
            $scope.signout();
            toaster.pop({
                type: 'error',
                body: 'some thing went wrong. please contact administrator',
                showCloseButton: true,
                timeout: 3000
            });
        })
    }

    $scope.showTermsAndCond = function () {
        $scope.userAgreementFlag = false;
        var popup_window = $window.open('views/terms/reentry_terms.pdf');
        if (popup_window == null || typeof(popup_window)=='undefined') {
            toaster.pop({
                type: 'error',
                body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                showCloseButton: true,
                timeout: 5000
            });
        }
    };
    /* $scope.afterRender = function(){
         //Check if already nonce is received. Re-trigger is required when signup email id exists
         $http.get('/clientToken').then(function(res){
             var button = document.getElementById('pay-button');
             braintree.dropin.create({
                 authorization: res.data,
                 container: '#dropin-ui',
                 paypal: {
                     flow: 'vault'
                 }
             }, function (err, instance) {
                 if(err) {
                     toaster.pop({
                         type: 'error',
                         body: 'Not able to initialize dropin UI',
                         showCloseButton: true,
                         timeout: 5000
                     });
                 } else {
                     button.addEventListener('click', function () {
                         instance.requestPaymentMethod(function (err, payload) {
                             if(err){
                                 toaster.pop({
                                     type: 'error',
                                     body: err.message,
                                     showCloseButton: true,
                                     timeout: 5000
                                 });
                             } else {
                                 $scope.user.nonce = payload.nonce;
                                 $scope.registerUser();
                             }
                         });
                     });
                 }
             });

         }, function(err){
             toaster.pop({
                 type: 'error',
                 body: "Can't retrive client token for payment gateway!",
                 showCloseButton: true,
                 timeout: 5000
             });
         });

     };*/

    $scope.resetPhoneValidity = function(form){
        form.phone.$setValidity("hasValidPhone", true);
    };

    $scope.signupspinner = false;
    $scope.registerUser = function (form) {
        $scope.user.loginError = undefined;
        $scope.$broadcast('show-errors-check-validity');
        $scope.signupspinner = true;
        if(form.$valid){
            if($scope.user.pricing === 'freetrial'){
                $scope.user.price = null;
                $scope.user.paymentMethod = null;
            }/*else{
            $scope.user.pricing='custom';
        }*/
            $http.post("/users/signup", $scope.user).then(function (res) {
                /*var modalInstance = $modal.open({
                    templateUrl : 'views/modal_payment_status.html',
                    backdrop: true,
                    controller : modalCtrl,
                    resolve: {
                        result: function () {
                            return $scope.registerUserResult;
                        }
                    },
                    windowClass: "animated fadeIn"
                });
                 toaster.pop({
                    type: 'success',
                    body: 'Activation email sent.',
                    showCloseButton: true,
                    timeout: 2000
                });*/
                if(res.data.message === 'Invalid Phone'){
                    form.phone.$setValidity("hasValidPhone", false);
                } else {
                    $scope.registerUserResult = res.data;
                    $scope.registerUserResult.title = "Sign-Up Successful";
                    $scope.user.invalid = false;
                    $scope.user = {};
                    $scope.resetPhoneValidity(form);
                    $scope.closeModal();
                    toaster.pop({
                        type: 'success',
                        body:res.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
            }, function (err) {
                $scope.user.invalid = true;
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 3000
                });
                if(err.data.message == "User already exists with this email address"){
                    $scope.signupStep="step_two";
                    $scope.signupspinner = false;
                }
            });
        }
    }

    $scope.signout = function () {
        var signoutToken = $rootScope.currentUser && $rootScope.currentUser.token,
            requestConfig = {headers: {}};

        if (signoutToken) {
            requestConfig.headers['x-access-token'] = signoutToken;
        }

        $http.post('/users/signout', {}, requestConfig).then(angular.noop, angular.noop);
        AuthStateService.endLocalSession(signoutToken);
        $modalStack.dismissAll('logout');
        $scope.user = undefined;
        $state.go("landing");
    };

    $scope.showBGuide = function () {
        /* var popup_window = $window.open('views/user_manual/beginner_guide.pdf');
         if (popup_window == null || typeof(popup_window)=='undefined') {
             toaster.pop({
                 type: 'error',
                 body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                 showCloseButton: true,
                 timeout: 5000
             });
         }*/
        var modalInstance = $modal.open({
            templateUrl : 'views/modal_help.html',
            backdrop: true,
            controller : loginCtrl,
            windowClass: "right fade modal-signup"
        });
    };

    $scope.showNotification = function () {
        var modalInstance = $modal.open({
            templateUrl : 'views/modal_notification.html',
            backdrop: true,
            controller : loginCtrl,
            windowClass: "right fade modal-signup"
        });
    };

    $scope.createUserAgreementPDF = function () {
        $http.get('/admin/useragreement/useragreementpdf').success(function (res) {
            var popup_window = $window.open('/views/terms/reentry_terms.pdf');
            if (popup_window == null || typeof (popup_window) == 'undefined') {
                toaster.pop({
                    type: 'error',
                    body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        }).error(function (err) {
            toaster.pop({
                type: 'error',
                body: "Accept the agreement",
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    $scope.showUserManual = function () {
        var popup_window = $window.open('views/user_manual/Smart start guide.pdf');
        if (popup_window == null || typeof(popup_window)=='undefined') {
            toaster.pop({
                type: 'error',
                body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                showCloseButton: true,
                timeout: 5000
            });
        }
    };

    $scope.supportticketModal = function(){
        var modalInstances = $modal.open({
            templateUrl :"views/modal_supportticket.html",
            backdrop: false,
            controller : 'supportCtrl',
            windowClass: "animated fadeIn",
            size:'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/supportctrl.js']
                        }
                    ]);
                }
            }
        });
    };

    $scope.showHipaaComp = function () {
        var popup_window = $window.open('views/hipaacompliance/hipaacompliancev1.pdf');
        if (popup_window == null || typeof(popup_window)=='undefined') {
            toaster.pop({
                type: 'error',
                body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                showCloseButton: true,
                timeout: 5000
            });
        }
    };
    $scope.emailverifyed = true;
    $scope.forgotPassword = function (form) {
        $scope.emailverifyed = false;
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.post("/users/forgot", $scope.user).then(function (err, res) {
                $scope.user.invalid = false;
                $scope.user = {};
                toaster.pop({
                    type: 'success',
                    body: 'Please check your email.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $state.go('landing');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.resetUserPassword = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.post('/users/reset/' +$state.params.token, $scope.passwordDetails).success(function(response) {
                $scope.passwordDetails = {};
                $state.params.token = "";
                toaster.pop({
                    type: 'success',
                    body: 'Password successfully reset.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $state.go('landing');
            }).error(function(response) {
                toaster.pop({
                    type: 'error',
                    body: response.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                //$scope.error = response.message;
            });
        }
    };

    $scope.goNext = function(i){
        $('[href=#step'+(i+1)+']').tab('show');
        return false;
    };

    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };
    $scope.regionValid = function (item) {
        if ($rootScope.currentUser.user.choosedRegion.length <= 0) {
            $rootScope.currentUser.user.choosedRegion = [item._id];
            toaster.pop({
                type: 'error',
                body: 'Please select atleast one region',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.regionSetup = function () {
        if ($rootScope.currentUser.user.choosedRegion.length) {
            if ($rootScope.currentUser.user.choosedRegion[$rootScope.currentUser.user.choosedRegion.length-1] == 'All') {
                $rootScope.currentUser.user.choosedRegion = ['All'];
            }else{
                var regions = _.remove($rootScope.currentUser.user.choosedRegion, function (region) {
                    return region !== 'All';
                });
                $rootScope.currentUser.user.choosedRegion = regions;
            }
            LookupService.regionSetup($rootScope.currentUser.user.choosedRegion, $rootScope.currentUser.user.availableRegions).then(function (res) {
                $state.transitionTo($state.current, $stateParams, {
                    reload: true,
                    inherit: false,
                    notify: true
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Region setup failed, please login again',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.userAgrFlagUpdate = function () {
        if ($scope.admin === true && ($scope.signup_Date < $scope.oldSignup_Date) && $scope.newTerm != true) {
            var modalInstance = $modal.open({
                templateUrl: 'views/modal_useragreement.html',
                backdrop: false,
                controller: 'userAgreementCtrl',
                windowClass: "right fade modal-signup",
                resolve: {
                    loadPlugin: function ($ocLazyLoad) {
                        return $ocLazyLoad.load([
                            {
                                files: ['js/controllers/user_agreementctrl.js']
                            }
                        ]);
                    }
                }
            });
        }
    };
    $scope.viewReleaseNote = function () {
        $scope.updateReleaseCounter();
        $scope.currentUser.user.releaseCounter = 0;
        $state.go("releasenotes.view_releasenotes");
    };

    $scope.viewNotification = function () {
        $scope.updateTaskNotificationCount();
        $scope.currentUser.user.taskNotificationCount = 0;
        $state.go("programming.add_new_tasks");
    };

    $scope.emailverify;
    $scope.emailverifying = function(email) {
        $scope.$broadcast('show-errors-check-validity');
        if (email) {
            $http.post("/users/emailverify", {
                username: email
            }).then(function (result) {
                $scope.emailverify = true;
                $scope.clientID = result.data;
            }, function (err) {
                $scope.user.invalid = true;
                if (err.data.message === 'Email address not verified') {
                    $scope.user.loginError = err.data.message;
                } else {
                    $scope.user.loginError = undefined;
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 4000
                    });
                }
            });
        }
    }
}

angular
    .module('reentry')
    .controller('loginCtrl', loginCtrl);

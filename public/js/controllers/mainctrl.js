function MainCtrl($rootScope, $scope, $modalStack, $modal, $state, $http, toaster, $filter, Upload) {

    /*$rootScope.regexpName=/^[a-zA-Z]+([\s]{1}[a-zA-Z]+)*$/;*/
    $rootScope.regexpName=/^.+$/;
    $rootScope.regexpNameSpl=/^.+$/;
    $rootScope.regexpOrgName = /^.+$/;
    $rootScope.regexpState_federalID=/^[0-9]+$/;
    $rootScope.regexpCost =/^[0-9]+$/;
    $rootScope.regCost =/^[0-9]+(\.[0-9]{1,2})?$/;
    $rootScope.regexpAlphaNumeric=/^.+$/;
    $rootScope.regexpAlphaNumericSpl=/^.+$/;
    $rootScope.regexpAddress=/^.+$/;
    $rootScope.regexpEmail=/^[^\s@]+\@[^\s@]+\.[^\s@]{2,}$/;
    $rootScope.regexpRestrictSpecialChar = /^[^\/]+$/;
    $rootScope.regexpDouble = /^[0-9]\d*(\.\d+)?$/;
    $rootScope.regDouble = /^[0-9]+(\.[0-9]{1,2})?$/;
    $rootScope.regexpAlphaNumDot = /^[0-9]+[a-zA-Z0-9\s](\.[0-9]{1,2})?$/;
    //it allows above 4 digit year
    /*$rootScope.regexpDate=/^((0[13578]|1[02])[\-.]31[\-.](18|19|20)[0-9]{2})|((01|0[3-9]|1[1-2])[\-.](29|30)[\-.](18|19|20)[0-9]{2})|((0[1-9]|1[0-2])[\-.](0[1-9]|1[0-9]|2[0-8])     [\-.](18|19|20)[0-9]{2})|((02)[\-.]29[\-.](((18|19|20)(04|08|[2468][048]|[13579][26]))|2000))$/;*/

    $rootScope.regexpDate=/^(((((0[13578]|1[02])[\-](0[1-9]|[1-2][0-9]|3[0-1]))|((0[469]|11)[\-](0[1-9]|[1-2][0-9]|30)))[\-]((19[0-9]{2})|(20[0-9]{2})))|(02[\-](((0[1-9]|1[0-9]|2[0-8])[\-](19[0-9]{2}|20[0-9]{2}))|(0[1-9]|1[0-9]|2[0-9])[\-](((19|20)(04|08|[2468][048]|[13579][26]))|2000))))$/;

    $rootScope.regexpDate1=/^[0-9]{2}\-[0-9]{2}\-[0-9]{4}$/;
    var regexpDate2 = new  RegExp('^([0-9]{2}[\-][0-9]{2}[\-][0-9]{4})+$');

    //Function to convert the date textbox date value to date - object
    $rootScope.stringToDateConversion = function (dateSourceData) {
        if(dateSourceData){
            return new Date(dateSourceData.substring(6, 10),dateSourceData.substring(0, 2)-1,dateSourceData.substring(3, 5));
        }
    };

    //To set currentDate
    $rootScope.reentryToDayDate = new Date();


    $scope.data = {
        username: 'shaun',
        email: 'jfarrio@gmail.com'
    };

    //var isChrome = !!window.chrome && !!window.chrome.webstore;
    var UA = window.navigator.userAgent;
    var UASearch = UA.match(/Chrome/g) || UA.match(/Trident/g);

    if(UASearch === null){
        toaster.pop({
            type : 'warning',
            body:'Please choose Chrome or Internet Explorer browser for better user experience',
            showCloseButton: true,
            timeout: 5000
        });
    }

    $scope.userPlan = {};
    $scope.getPlans = function () {
        $http.get('/getplans/'+ false).then(function(plans){
            $rootScope.plans={};
            var freeplan={};
            var customplans=[];
            if(plans.data.plans !=null && plans.data.plans.length>0){
                for(var i in plans.data.plans){
                    if(plans.data.plans[i].isFree===true){
                        freeplan=plans.data.plans[i];
                    }else{
                        customplans.push(plans.data.plans[i]);
                    }
                }
                $rootScope.plans.freeplan=freeplan;
                $rootScope.plans.customplans=customplans;

                if($rootScope.plans){
                    $scope.userPlan.price=$rootScope.plans.customplans[0].price;
                    $scope.userPlan.planID=$rootScope.plans.customplans[0]._id;
                }

            }
        });
    }
    //$scope.getPlans();

    $scope.planChange=function(id){
        $scope.userPlan.price=$filter('planPrice')($rootScope.plans.customplans,id);
    }

    $scope.signupModal = function() {
        $scope.closeModal();
        $http.get('/getplans/'+ false).then(function(plans){
            $rootScope.plans={};
            var freeplan={};
            var customplans=[];
            if(plans.data.plans !=null && plans.data.plans.length>0){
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

    $scope.loginModal = function() {
        $scope.closeModal();
        var modalInstance = $modal.open({
            templateUrl : 'views/modal_login.html',
            backdrop: false,
            controller : loginCtrl,
            windowClass: "animated fadeIn modal-login"
        });
    };

    $scope.contactModal=function() {
        var modalInstance = $modal.open({
            templateUrl : 'views/modal_contact.html',
            backdrop: false,
            controller : MainCtrl,
            windowClass: "animated fadeIn",
            size:'lg'
        });
    };

    $rootScope.career = {};
    $scope.careerModal=function(appliedFor) {
        $rootScope.career.appliedFor = appliedFor;
        var modalInstance = $modal.open({
            templateUrl : 'views/modal_career.html',
            backdrop: false,
            controller : function ($scope, $modalStack, $rootScope) {
                $scope.careerMail = function (career_form) {
                    $scope.$broadcast('show-errors-check-validity');
                    if (career_form.$valid) {
                        $scope.closeModal();
                        Upload.upload({
                            url: '/careers',
                            method: 'POST',
                            headers: {'Content-Type': 'multipart/form-data'},
                            data: $rootScope.career
                        }).success(function (resp) {
                            $rootScope.career = {};
                            toaster.pop({
                                type: 'success',
                                body:resp.message,
                                showCloseButton: true,
                                timeout: 3000
                            });
                        }), function (err) {
                            //Error
                            toaster.pop({
                                type: 'error',
                                body: 'Something went wrong!.Try again',
                                showCloseButton: true,
                                timeout: 3000
                            });
                        };
                    }
                };

                $scope.closeModal = function() {
                    var top = $modalStack.getTop();
                    if (top) {
                        $modalStack.dismiss(top.key);
                    }
                };
            },
            windowClass: "animated fadeIn",
            size:'lg'
        });
    };

    $scope.contactMail=function(contact_form){
        $scope.$broadcast('show-errors-check-validity');
        if(contact_form.$valid) {
            $http.post('/contactus',$scope.contact).then(function(resp){
                //Success
                $scope.closeModal();
                toaster.pop({
                    type: 'success',
                    body:resp.data.message,
                    showCloseButton: true,
                    timeout: 3000
                });

            },function(err){
                //Error
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong!.Try again',
                    showCloseButton: true,
                    timeout: 3000
                });
            });
        }
    };

    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };

    $scope.closeAccordion= function (temp) {
        for(var i=1; i<=7;i++){
            if(i == temp){
                $scope["isCollapsed"+temp] = !$scope["isCollapsed"+temp];
            } else {
                $scope["isCollapsed"+i] = true;
            }
        }
    };
    $scope.closeAccordion(0);
};

angular
    .module('reentry')
    .controller('MainCtrl', MainCtrl);

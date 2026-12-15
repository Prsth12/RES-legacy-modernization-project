/**
 * Reentry Application module
 *
 * Main controller.js file
 * Define controllers with data used in Reentry Application module
 *
 */

function AdminCtrl($rootScope, $state, $stateParams, $scope, DTOptionsBuilder, DTColumnDefBuilder, $http, $filter, $modal, LookupService, toaster, $window,
                   ConfirmOnDelete, CookieService) {

    $scope.race = {};
    $scope.races = [];
    $scope.raceedit = false;

    $scope.mstatus = {};
    $scope.mstatuslist = [];
    $scope.mstatusedit = false;

    $scope.state = {};
    $scope.states = [];
    $scope.stateedit = false;

    $scope.gender = {};
    $scope.genderlist = [];
    $scope.genderedit = false;

    $scope.residencetype = {};
    $scope.residencetypes = [];
    $scope.residencetypeedit = false;

    $scope.nativelanguage = {};
    $scope.nativelanguages = [];
    $scope.nativelanguageedit = false;

    $scope.criminaljustice={};

    $scope.crimeofconviction = {};
    $scope.crimeofconvictions = [];
    $scope.crimeofconvictionedit = false;

    $scope.assignmentstatus = {};
    $scope.allassignmentstatus = [];
    $scope.assignmentstatusedit = false;

    $scope.assessmentfrequency = {};
    $scope.allassessmentfrequency = [];
    $scope.assessmentfrequencyedit = false;

    $scope.employmenttype = {};
    $scope.allemploymenttype = [];
    $scope.employmenttypeedit = false;

    $scope.jobcode = {};
    $scope.jobcodes = [];
    $scope.jobcodeedit = false;

    $scope.programname = {};
    $scope.programnames = [];
    $scope.programnameedit = false;

    $scope.internalprogramname = {};
    $scope.internalprogramnames = [];
    $scope.internalprogramnameedit = false;

    $scope.initiativelookup = {};
    $scope.initiativelookups = [];
    $scope.initiativelookupedit = false;

    $scope.employer = {};
    $scope.employers = [];
    $scope.employeredit = false;

    $scope.insurancecarrier = {};
    $scope.insurancecarriers = [];
    $scope.insurancecarrieredit = false;

    $scope.gdSource = {};
    $scope.gdSources = [];
    $scope.gdSourceedit = false;

    $scope.rfPlacement = {};
    $scope.rfPlacements = [];
    $scope.rfPlacementedit = false;

    $scope.region = {};
    $scope.regions = [];
    $scope.regionedit = false;

    $scope.referralSource = {};
    $scope.referralSources = [];
    $scope.referralSourceedit = false;

    $scope.users = {};
    $scope.useredit={};
    $scope.newuser = {};
    $scope.newuser.roles = [];

    $scope.templateConfig = {};


    $scope.roles = [];
    $scope.role = {};
    $scope.role.access = [];

    $scope.regExpLookups = /^[a-zA-Z0-9\s\.\&\-\'\/]+$/;

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReenrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
        ]);
    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];


    //dtoptions for billing
    $scope.dtOptionsBlng = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReenrySoftwareData'}
        ]).withOption('order', [0, 'desc']);
    $scope.dtColumnDefsBlng = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable(),
        DTColumnDefBuilder.newColumnDef([0]).withOption('type', 'date')
    ];

    //User Audit log report datatable options
    $scope.dtOptionsUALR = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'User Audit Log Report'},
            /*{extend: 'csv', title: 'User Audit Log Report'},
            {extend: 'pdf', title: 'User Audit Log Report', key: '1',
                action: function (e, dt, node, config) {
                    $http.get('/admin/auditlog/createpdf').success(function (res) {
                        if(res.message == 'created'){
                            var popup_window = $window.open('/reports/downloadpdf/userauditlog-report');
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
                            body: 'Something went wrong, please try again!.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }}*/
        ]);

    /*User Audit Log Report Changes --- Start*/
    $scope.usrAdtLogRprts = [];

    $scope.getUsrAdtLogReport = function () {

        $http.get('/admin/auditlog').then(function (res) {
            $scope.usrAdtLogRprts = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body:  'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.usrAdtLogRprts = [];
        })
    };

    /*User Audit Log Report Changes --- End*/

    /* Billing Section */
    $scope.plans=[];
    $scope.billing={};
    $scope.count={};
    $scope.progressBar={};
    $scope.subs={};
    $scope.subs.month=1;

    $scope.getBillingInfo=function(){
        $http.get('/admin/billing').then(function(resp){
            $scope.billing = resp.data.details;
            //$scope.billing.grade = ($filter('getByUnId')($scope.plans, $scope.billing.planID).grade)?$filter('getByUnId')($scope.plans, $scope.billing.planID).grade:0;
            //$scope.subs.planID = $filter('getByUnId')($scope.plans, $scope.billing.planID)._id;
            $scope.count = resp.data.count;
            $scope.progressBar = {
                "partPercent":calcPercentage($scope.count.participants,$scope.billing.numbParticipants),
                "progPercent":calcPercentage($scope.count.programs,50),
                "userPercent":calcPercentage($scope.count.users,10)
            }
        },function(err){
            toaster.pop({
                type: 'error',
                body:  err.data.message,
                showCloseButton: true,
                timeout: 3000
            });
        });
    };

    function calcPercentage(count,total){
        return (count/total)*100;
    }

    $scope.calcGrade = function(){
        $scope.subs.grade = $filter('getByUnId')($scope.plans, $scope.subs.planID).grade;
    };
   /* $scope.calcPrice = function(){
        $scope.subs.grade = $filter('getByUnId')($scope.plans, $scope.subs.planID).grade;
        var planPrice=$filter('planPrice')($scope.plans, $scope.subs.planID);
        var total = planPrice*$scope.subs.month;
        $scope.subs.price = (total)?total:0;
    };*/

    $scope.renewPlan = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            ConfirmOnDelete.confirm("Are you sure want to update subscription?", function (data) {
                if (data) {
                    $http.post('/admin/subscription',$scope.subs).then(function(res){
                        $scope.renewplanResult = res.data;
                        var modalInstance = $modal.open({
                            templateUrl : 'views/modal_payment_status.html',
                            backdrop: true,
                            controller : modalCtrl,
                            resolve: {
                                result: function () {
                                    return  $scope.renewplanResult;
                                }
                            },
                            windowClass: "animated fadeIn"
                        });
                    },function(err){
                        toaster.pop({
                            type: (err.data.status)?err.data.status:'error',
                            body: (err.data)?err.data.message:'Something went wrong. Please contact support',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    });
                }
            });
        }
    };

    $scope.addPaymentSource = false;
    $scope.showAddPaymentSource = function(val){
        $scope.addPaymentSource = val;
    };
    $scope.addPaymentMethod = function(){
        var button = document.getElementById('pay-button');
        $http.get('/clientToken').then(function(res){
            braintree.dropin.create({
                authorization: res.data,
                container: '#dropin-ui',
                paypal: {
                    flow: 'vault'
                }
            }, function (createErr, instance) {
                if(createErr) {
                    toaster.pop({
                        type: 'error',
                        body: 'Not able to initialize dropin UI!',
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
                                $http.post('/admin/paymentMethod',{nonce:payload.nonce}).then(function(res){
                                    toaster.pop({
                                        type: 'success',
                                        body: 'Payment source added successfully!',
                                        showCloseButton: true,
                                        timeout: 5000
                                    });
                                    $scope.getPaymentMethod();
                                    $scope.showAddPaymentSource(false);
                                },function(err1){
                                    toaster.pop({
                                        type: 'error',
                                        body: err1.data.message,
                                        showCloseButton: true,
                                        timeout: 5000
                                    });
                                });
                            }
                        });
                    });
                }
            });
        },function(err){
            toaster.pop({
                type: 'error',
                body: 'Not able to retrieve client token!',
                showCloseButton: true,
                timeout: 5000
            });
        });
    };
    $scope.currentPaymentMethod = {};
    $scope.getPaymentMethod = function(){
        $http.get('/admin/paymentMethod').then(function(res){
            $scope.currentPaymentMethod = res.data;
        }, function(err){
            $scope.currentPaymentMethod = {};
        });
    };
    $scope.subscription = {};
    $scope.getSubscription = function() {

        $http.get('/getplans').then(function(plans){
            var customplans=[];
            if(plans.data.plans !=null){
                for(var i in plans.data.plans){
                    if(plans.data.plans[i].isFree===false) {
                        customplans.push(plans.data.plans[i]);
                    }
                }
                $scope.plans=customplans;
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

        $http.get('/admin/getSubscription').then(function(res){
              $scope.subscription = res.data;
              $scope.billing.planID = $scope.subscription.planID;
              $scope.subs.planID = ($scope.subscription.plan === 'freetrial')? null:$scope.subscription.planID;
              $scope.billing.grade = ($filter('getByUnId')($scope.plans, $scope.billing.planID).grade)?$filter('getByUnId')($scope.plans, $scope.billing.planID).grade:0;
          }, function(err){
              $scope.subscription = {};
        });
    };

    //View invoice details
    $scope.viewInvoice = function () {
        $state.go("administration.view_invoice");
    };


    /* Race lookup settings changes - Start */
    $scope.addRace = function (form) {
        $scope.race.raceError = undefined;
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addRace($scope.race).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.race.raceDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else{
                    $scope.race = {};
                    $scope.getAllRaces();
                    $scope.raceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Race added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllRaces = function () {
        LookupService.getAllRaces().then(function(res){
            $scope.races=res.data;
        });
    }

    $scope.getRaceByID = function (id) {
        LookupService.getRaceByID(id).then(function(res){
            $scope.race = res.data;
            $scope.raceedit = true;
            $state.go("administration.race");
        });
    };

    $scope.updateRace = function (lookupRaceForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(lookupRaceForm.$valid) {
            LookupService.updateRace($scope.race._id, $scope.race).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.race.raceDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllRaces();
                    toaster.pop({
                        type: 'success',
                        body: 'Race updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.raceedit = false;
                    $scope.race = {};
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteRace = function (id) {

        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteRace(id).then(function(res){
                    $scope.getAllRaces();
                    $scope.raceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Race deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelRaceUpdate = function () {
        $scope.raceedit = false;
        $scope.race = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllRaces();
    /* Race lookup settings changes - End */

    /* Marital Status lookup settings changes - Start */
    $scope.addMaritalStatus = function (lookupMaritalStatusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupMaritalStatusForm.$valid) {
            LookupService.addMaritalStatus($scope.mstatus).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.mstatus.mstatusDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.mstatus = {};
                    $scope.getAllMaritalStatus();
                    $scope.mstatusedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Marital status added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }
    $scope.getAllMaritalStatus = function () {
        LookupService.getAllMaritalStatus().then(function(res){
            $scope.mstatuslist=res.data;
        });
    }

    $scope.getMaritalStatusByID = function (id) {
        LookupService.getMaritalStatusByID(id).then(function(res){
            $scope.mstatus = res.data;
            $scope.mstatusedit = true;
            $state.go("administration.marital_status");
        });
    };

    $scope.updateMaritalStatus = function (lookupMaritalStatusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupMaritalStatusForm.$valid) {
            LookupService.updateMaritalStatus($scope.mstatus._id, $scope.mstatus).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.mstatus.mstatusDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.mstatus = {};
                    $scope.getAllMaritalStatus();
                    $scope.mstatusedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Marital status updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteMaritalStatus = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteMaritalStatus(id).then(function(res){
                    $scope.getAllMaritalStatus();
                    $scope.mstatusedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Marital status deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelMaritalStatusUpdate = function () {
        $scope.mstatusedit = false;
        $scope.mstatus = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllMaritalStatus();
    /* Marital Status lookup settings changes - End */

    /* Gender lookup settings changes - Start */
    $scope.addGender = function (lookupGenderForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupGenderForm.$valid) {
            LookupService.addGender($scope.gender).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.gender.genderDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.gender = {};
                    $scope.genderedit = false;
                    $scope.getAllGender();
                    toaster.pop({
                        type: 'success',
                        body: 'Gender added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllGender = function () {
        LookupService.getAllGender().then(function(res){
            $scope.genderlist=res.data;
        });
    }

    $scope.getGenderByID = function (id) {
        LookupService.getGenderByID(id).then(function(res){
            $scope.gender = res.data;
            $scope.genderedit = true;
            $state.go("administration.gender");
        });
    };

    $scope.updateGender = function (lookupGenderForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupGenderForm.$valid) {
            LookupService.updateGender($scope.gender._id, $scope.gender).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.gender.genderDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.gender = {};
                    $scope.getAllGender();
                    $scope.genderedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Gender updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        };
    }

    $scope.deleteGender = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteGender(id).then(function(res){
                    $scope.getAllGender();
                    $scope.genderedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Gender deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelGenderUpdate = function () {
        $scope.genderedit = false;
        $scope.gender = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllGender();
    /* Gender lookup settings changes - End */

    /* Residence Type lookup settings changes - Start */
    $scope.addResidenceType = function (lookupResidenceTypeForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupResidenceTypeForm.$valid) {
            LookupService.addResidenceType($scope.residencetype).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.residencetype.residenceTypeDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.residencetype = {};
                    $scope.residencetypeedit = false;
                    $scope.getAllResidenceType();
                    toaster.pop({
                        type: 'success',
                        body: 'Residence type added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllResidenceType = function () {
        LookupService.getAllResidenceType().then(function(res){
            $scope.residencetypes=res.data;
        });
    }

    $scope.getResidenceTypeByID = function (id) {
        LookupService.getResidenceTypeByID(id).then(function(res){
            $scope.residencetype = res.data;
            $scope.residencetypeedit = true;
            $state.go("administration.residence_type");
        });
    };

    $scope.updateResidenceType = function (lookupResidenceTypeForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupResidenceTypeForm.$valid) {
            LookupService.updateResidenceType($scope.residencetype._id, $scope.residencetype).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.residencetype.residenceTypeDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.residencetype = {};
                    $scope.getAllResidenceType();
                    $scope.residencetypeedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Residence type updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteResidenceType = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteResidenceType(id).then(function(res){
                    $scope.getAllResidenceType();
                    $scope.residencetypeedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Residence type deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelResidenceTypeUpdate = function () {
        $scope.residencetypeedit = false;
        $scope.residencetype = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllResidenceType();
    /* Residence Type  lookup settings changes - End */

    /* States lookup settings changes - Start */
    $scope.addStates = function (lookupStateForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupStateForm.$valid) {
            LookupService.addStates($scope.state).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.state.stateDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.state = {};
                    $scope.stateedit = false;
                    $scope.getAllStates();
                    toaster.pop({
                        type: 'success',
                        body: 'State added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllStates = function () {
        LookupService.getAllStates().then(function(res){
            $scope.states=res.data;
        });
    }

    $scope.getStatesByID = function (id) {
        LookupService.getStatesByID(id).then(function(res){
            $scope.state = res.data;
            $scope.stateedit = true;
            $state.go("administration.states");
        });
    };

    $scope.updateStates = function (lookupStateForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupStateForm.$valid) {
            LookupService.updateStates($scope.state._id, $scope.state).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.state.stateDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.state = {};
                    $scope.getAllStates();
                    $scope.stateedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'State updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    } ;

    $scope.deleteState = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteState(id).then(function(res){
                    $scope.getAllStates();
                    $scope.stateedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'State deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelStateUpdate = function () {
        $scope.stateedit = false;
        $scope.state = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllStates();
    /* States  lookup settings changes - End */

    /* crime of conviction lookup settings changes - Start */
    $scope.addCrimeOfConviction = function (lookupCrimeOfConvictionForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupCrimeOfConvictionForm.$valid) {
            LookupService.addCrimeOfConviction($scope.crimeofconviction).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.crimeofconviction.cocDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.crimeofconviction = {};
                    $scope.crimeofconvictionedit = false;
                    $scope.getAllCrimeOfConviction();
                    toaster.pop({
                        type: 'success',
                        body: 'Crime of conviction added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }
    $scope.getAllCrimeOfConviction = function () {
        LookupService.getAllCrimeOfConviction().then(function(res){
            $scope.crimeofconvictions=res.data;
        });
    }

    $scope.getCrimeOfConvictionByID = function (id) {
        LookupService.getCrimeOfConvictionByID(id).then(function (res) {
            $scope.crimeofconviction = res.data;
            $scope.crimeofconvictionedit = true;
            $state.go("administration.crime_of_conviction");
        });

    };

    $scope.updateCrimeOfConviction = function (lookupCrimeOfConvictionForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupCrimeOfConvictionForm.$valid) {
            LookupService.updateCrimeOfConviction($scope.crimeofconviction._id, $scope.crimeofconviction).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.crimeofconviction.cocDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.crimeofconviction = {};
                    $scope.getAllCrimeOfConviction();
                    $scope.crimeofconvictionedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Crime of conviction updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteCrimeOfConviction = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteCrimeOfConviction(id).then(function(res){
                    $scope.getAllCrimeOfConviction();
                    $scope.crimeofconvictionedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Crime of conviction deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelCrimeOfConvictionUpdate = function () {
        $scope.crimeofconvictionedit = false;
        $scope.crimeofconviction = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllCrimeOfConviction();
    /* Crime Of Conviction Type  lookup settings changes - End */

    /* Native Language lookup settings changes - Start */
    $scope.addNativeLanguage = function (lookupNativeLanguageForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupNativeLanguageForm.$valid) {
            LookupService.addNativeLanguage($scope.nativelanguage).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.nativelanguage.nativeLangDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.nativelanguage = {};
                    $scope.nativelanguageedit = false;
                    $scope.getAllNativeLanguage();
                    toaster.pop({
                        type: 'success',
                        body: 'Native language added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllNativeLanguage = function () {
        LookupService.getAllNativeLanguage().then(function(res){
            $scope.nativelanguages=res.data;
        });
    }

    $scope.getNativeLanguageByID = function (id) {
        LookupService.getNativeLanguageByID(id).then(function(res){
            $scope.nativelanguage = res.data;
            $scope.nativelanguageedit = true;
            $state.go("administration.native_language");
        });
    };

    $scope.updateNativeLanguage = function (lookupNativeLanguageForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupNativeLanguageForm.$valid) {
            LookupService.updateNativeLanguage($scope.nativelanguage._id, $scope.nativelanguage).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.nativelanguage.nativeLangDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.nativelanguage = {};
                    $scope.getAllNativeLanguage();
                    $scope.nativelanguageedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Native language updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    } ;

    $scope.deleteNativeLanguage = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteNativeLanguage(id).then(function(res){
                    $scope.getAllNativeLanguage();
                    $scope.nativelanguageedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Native language deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelNativeLanguageUpdate = function () {
        $scope.nativelanguageedit = false;
        $scope.nativelanguage = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllNativeLanguage();
    /* Native Language  lookup settings changes - End */

    /* Assignment Status lookup settings changes - Start */
    $scope.addAssignmentStatus = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addAssignmentStatus($scope.assignmentstatus).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.assignmentstatus.assignmentstatusDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.assignmentstatus = {};
                    $scope.getAllAssignmentStatus();
                    $scope.assignmentstatusedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Assignment Status added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllAssignmentStatus = function () {
        LookupService.getAllAssignmentStatus().then(function(res){
            $scope.allassignmentstatus=res.data;
        });
    }

    $scope.getAssignmentStatusByID = function (id) {
        LookupService.getAssignmentStatusByID(id).then(function(res){
            $scope.assignmentstatus = res.data;
            $scope.assignmentstatusedit = true;
            $state.go("administration.assignment_status");
        });
    };

    $scope.updateAssignmentStatus = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateAssignmentStatus($scope.assignmentstatus._id, $scope.assignmentstatus).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.assignmentstatus.assignmentstatusDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.assignmentstatusedit = false;
                    $scope.assignmentstatus = {};
                    $scope.getAllAssignmentStatus();
                    toaster.pop({
                        type: 'success',
                        body: 'Assignment Status updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteAssignmentStatus = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteAssignmentStatus(id).then(function(res){
                    $scope.getAllAssignmentStatus();
                    $scope.assignmentstatusedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Assignment Status deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelAssignmentStatusUpdate = function () {
        $scope.assignmentstatusedit = false;
        $scope.assignmentstatus = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllAssignmentStatus();
    /* Assignment Status lookup settings changes - End */

    /* Assessment Frequency lookup settings changes - Start */
    $scope.addAssessmentFrequency = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addAssessmentFrequency($scope.assessmentfrequency).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.assessmentfrequency.assessmentfrequencyDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.assessmentfrequency = {};
                    $scope.getAllAssessmentFrequency();
                    $scope.assessmentfrequencyedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Review Frequency added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllAssessmentFrequency = function () {
        LookupService.getAllAssessmentFrequency().then(function(res){
            $scope.allassessmentfrequency=res.data;
        });
    }

    $scope.getAssessmentFrequencyByID = function (id) {
        LookupService.getAssessmentFrequencyByID(id).then(function(res){
            $scope.assessmentfrequency = res.data;
            $scope.assessmentfrequencyedit = true;
            $state.go("administration.assessment_frequency");
        });
    };

    $scope.updateAssessmentFrequency = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateAssessmentFrequency($scope.assessmentfrequency._id, $scope.assessmentfrequency).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.assessmentfrequency.assessmentfrequencyDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.assessmentfrequencyedit = false;
                    $scope.assessmentfrequency = {};
                    $scope.getAllAssessmentFrequency();
                    toaster.pop({
                        type: 'success',
                        body: 'Review Frequency updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteAssessmentFrequency = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteAssessmentFrequency(id).then(function(res){
                    $scope.getAllAssessmentFrequency();
                    $scope.assessmentfrequencyedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Review Frequency deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelAssessmentFrequencyUpdate = function () {
        $scope.assessmentfrequencyedit = false;
        $scope.assessmentfrequency = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllAssessmentFrequency();
    /* Assessment Frequency lookup settings changes - End */

    /* Employment Type lookup settings changes - Start */
    $scope.addEmploymentType = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addEmploymentType($scope.employmenttype).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.employmenttype.employmenttypeDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.employmenttype = {};
                    $scope.getAllEmploymentTypes();
                    $scope.employmenttypeedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Employment Type added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    }

    $scope.getAllEmploymentTypes = function () {
        LookupService.getAllEmploymentTypes().then(function(res){
            $scope.allemploymenttype=res.data;
        });
    }

    $scope.getEmploymentTypeByID = function (id) {
        LookupService.getEmploymentTypeByID(id).then(function(res){
            $scope.employmenttype = res.data;
            $scope.employmenttypeedit = true;
            $state.go("administration.employment_type");
        });
    };

    $scope.updateEmploymentType = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateEmploymentType($scope.employmenttype._id, $scope.employmenttype).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.employmenttype.employmenttypeDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllEmploymentTypes();
                    toaster.pop({
                        type: 'success',
                        body: 'Employment Type updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.employmenttypeedit = false;
                    $scope.employmenttype = {};
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteEmploymentType = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteEmploymentType(id).then(function(res){
                    $scope.getAllEmploymentTypes();
                    $scope.employmenttypeedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Employment Type deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelEmploymentTypeUpdate = function () {
        $scope.employmenttypeedit = false;
        $scope.employmenttype = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllEmploymentTypes();
    /* Employment Type lookup settings changes - End */

    /* Job Code starts*/
    $scope.addJobCode = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addJobCode($scope.jobcode).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.jobcode.jobDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.jobcode = {};
                    $scope.getAllJobCodes();
                    $scope.jobcodeedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Job Code added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {

            });
        }
    }

    $scope.getAllJobCodes = function () {
        LookupService.getAllJobCodes().then(function(res){
            $scope.jobcodes=res.data;
        });
    }

    $scope.getJobCodeByID = function (id) {
        LookupService.getJobCodeByID(id).then(function(res){
            $scope.jobcode = res.data;
            $scope.jobcodeedit = true;
            $state.go("administration.jobcode");
        });
    };

    $scope.updateJobCode = function (lookupRaceForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(lookupRaceForm.$valid) {
            LookupService.updateJobCode($scope.jobcode._id, $scope.jobcode).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.jobcode.jobDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllJobCodes();
                    toaster.pop({
                        type: 'success',
                        body: 'Job Code updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.jobcodeedit = false;
                    $scope.jobcode = {};
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteJobCode = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteJobCode(id).then(function(res){
                    $scope.getAllJobCodes();
                    $scope.jobcodeedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Job Code deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelJobCodeUpdate = function () {
        $scope.jobcodeedit = false;
        $scope.jobcode = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllJobCodes();
    /*Job Code End */

    /* Program Name starts*/
    $scope.addProgramName = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addProgramName($scope.programname).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.programname.programNameDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.programname = {};
                    $scope.getAllProgramNames();
                    $scope.programnameedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Service Type added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {

            });
        }
    }

    $scope.getAllProgramNames = function () {
        LookupService.getAllProgramNames().then(function(res){
            $scope.programnames=res.data;
        });
    }

    $scope.getProgramNameByID = function (id) {
        LookupService.getProgramNameByID(id).then(function(res){
            $scope.programname = res.data;
            $scope.programnameedit = true;
            $state.go("administration.programname");
        });
    };

    $scope.updateProgramName = function (lookupRaceForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(lookupRaceForm.$valid) {
            LookupService.updateProgramName($scope.programname._id, $scope.programname).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.programname.programNameDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllProgramNames();
                    toaster.pop({
                        type: 'success',
                        body: 'Service Type updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.programnameedit = false;
                    $scope.programname = {};
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteProgramName = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteProgramName(id).then(function(res){
                    $scope.getAllProgramNames();
                    $scope.programnameedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Service Type deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelProgramNameUpdate = function () {
        $scope.programnameedit = false;
        $scope.programname = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllProgramNames();
    /*Program Name End */

    /*Internal Program Name starts*/
    $scope.addInternalProgramName = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addInternalProgramName($scope.internalprogramname).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.internalprogramname.internalProgramNameDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.internalprogramname = {};
                    $scope.getAllInternalProgramNames();
                    $scope.internalprogramnameedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Pre-Admit Service Type added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllInternalProgramNames = function () {
        LookupService.getAllInternalProgramNames().then(function(res){
            $scope.internalprogramnames=res.data;
        });
    }

    $scope.getInternalProgramNameByID = function (id) {
        LookupService.getInternalProgramNameByID(id).then(function(res){
            $scope.internalprogramname = res.data;
            $scope.internalprogramnameedit = true;
            $state.go("administration.internalprogramname");
        });
    };

    $scope.updateInternalProgramName = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateInternalProgramName($scope.internalprogramname._id, $scope.internalprogramname).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.internalprogramname.internalProgramNameDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllInternalProgramNames();
                    toaster.pop({
                        type: 'success',
                        body: 'Pre-Admit Service Type updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.internalprogramnameedit = false;
                    $scope.internalprogramname = {};
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.deleteInternalProgramName = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteInternalProgramName(id).then(function(res){
                    $scope.getAllInternalProgramNames();
                    $scope.internalprogramnameedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Pre-Admit Service Type deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelInternalProgramNameUpdate = function () {
        $scope.internalprogramnameedit = false;
        $scope.internalprogramname = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllInternalProgramNames();
    /*Internal Program Name End */

    /* Initiative lookup settings changes - Start */
    $scope.addInitiativeLookup = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addInitiativeLookup($scope.initiativelookup).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body: '"' + $scope.initiativelookup.initiative + '" and " Program " already exists.' ,
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else{
                    $scope.initiativelookup = {};
                    $scope.getAllInitiativeLookups();
                    $scope.initiativelookupedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Initiative added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during initiative insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllInitiativeLookups = function () {
        LookupService.getAllInitiativeLookups().then(function(res){
            $scope.initiativelookups = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body:  'Error occurred during get all initiatives',
                showCloseButton: true,
                timeout: 3000
            });
        });
    }
    var programid = undefined;

    $scope.getInitiativeLookupByID = function (id) {
        LookupService.getInitiativeLookupByID(id).then(function(res){
            $scope.initiativelookup = res.data;
            $scope.initiativelookupedit = true;
            if($scope.initiativelookup.reference){
                programid =  $scope.initiativelookup.program;
            }else {
                programid = undefined;
            }
            $state.go("administration.initiativelookup");
        },function (err) {
            toaster.pop({
                type: 'error',
                body:  err.data.message,
                showCloseButton: true,
                timeout: 3000
            });
        });
    };

    $scope.updateInitiativeLookup = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if($scope.initiativelookup.program === null || $scope.initiativelookup.program === undefined || $scope.initiativelookup.program === ''){
                $scope.initiativelookup.program = programid;
            }
            LookupService.updateInitiativeLookup($scope.initiativelookup._id, $scope.initiativelookup).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.initiativelookup.initiative + '" and " Program " already exists.' ,
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllInitiativeLookups();
                    toaster.pop({
                        type: 'success',
                        body: 'Initiative updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.initiativelookupedit = false;
                    $scope.initiativelookup = {};
                    programid = undefined;
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during initiative updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.cancelInitiativeLookupUpdate = function () {
        $scope.initiativelookupedit = false;
        $scope.initiativelookup = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllInitiativeLookups();

    $scope.deleteInitiativeLookup = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteInitiativeLookup(id).then(function(res){
                    $scope.getAllInitiativeLookups();
                    $scope.initiativelookupedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Pre-Admit Service Type deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });

    };
    /* Initiative lookup settings changes - End */

    /* Employer lookup settings changes - Start */
    $scope.addEmployer = function (form) {
        $scope.employer.empError = undefined;
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addEmployer($scope.employer).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.employer.empName + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.employer = {};
                    $scope.getAllEmployers();
                    $scope.employeredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Employer added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                $scope.employer.empError  = err.data;
            });
        }
    }

    $scope.getAllEmployers = function () {
        LookupService.getAllEmployers().then(function(res){
            $scope.employers=res.data;
        });
    }

    $scope.getEmployerByID = function (id) {
        LookupService.getEmployerByID(id).then(function(res){
            $scope.employer = res.data;
            $scope.employeredit = true;
            $state.go("administration.employer");
        });
    };

    $scope.updateEmployer = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateEmployer($scope.employer._id, $scope.employer).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.employer.empName + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllEmployers();
                    toaster.pop({
                        type: 'success',
                        body: 'Employer updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.employeredit = false;
                    $scope.employer = {};
                    $scope.$broadcast('show-errors-reset');
                }
            });
        }
    };

    $scope.deleteEmployer = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteEmployer(id).then(function(res){
                    $scope.getAllEmployers();
                    $scope.employeredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Employer deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    $scope.cancelEmployerUpdate = function () {
        $scope.employeredit = false;
        $scope.employer = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllEmployers();
    /* Employers lookup settings changes - End */

    /* Insurance Carrier lookup settings changes - Start */
    $scope.addInsuranceCarrier = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addInsuranceCarrier($scope.insurancecarrier).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.insurancecarrier.insuranceCarrier + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.insurancecarrier = {};
                    $scope.getAllInsuranceCarriers();
                    $scope.insurancecarrieredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Insurance Carrier added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Insurance Carrier insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllInsuranceCarriers = function () {
        LookupService.getAllInsuranceCarriers().then(function(res){
            $scope.insurancecarriers = res.data;
        });
    }

    $scope.getInsuranceCarrierByID = function (id) {
        LookupService.getInsuranceCarrierByID(id).then(function(res){
            $scope.insurancecarrier = res.data;
            $scope.insurancecarrieredit = true;
            $state.go("administration.insurancecarrier");
        });
    };

    $scope.updateInsuranceCarrier = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateInsuranceCarrier($scope.insurancecarrier._id, $scope.insurancecarrier).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.insurancecarrier.insuranceCarrier + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getAllInsuranceCarriers();
                    toaster.pop({
                        type: 'success',
                        body: 'Insurance Carrier updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.insurancecarrieredit = false;
                    $scope.insurancecarrier = {};
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Insurance Carrier updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.deleteInsuranceCarrier = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteInsuranceCarrier(id).then(function(res){
                    $scope.getAllInsuranceCarriers();
                    $scope.insurancecarrieredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Insurance Carrier deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.cancelInsuranceCarrierUpdate = function () {
        $scope.insurancecarrieredit = false;
        $scope.insurancecarrier = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllInsuranceCarriers();
    /* Insurance Carrier lookup settings changes - End */

    /* Grant and Donations Sources lookup settings changes - Start */
    $scope.addGDSource = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addGDSource($scope.gdSource).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.gdSource.gdSourceDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.gdSource = {};
                    $scope.getGDSources();
                    $scope.gdSourceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Grant and Donations Sources added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Grant and Donations Sources insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getGDSources = function () {
        LookupService.getGDSources().then(function(res){
            $scope.gdSources = res.data;
        });
    };

    $scope.getGDSourceByID = function (id) {
        LookupService.getGDSourceByID(id).then(function(res){
            $scope.gdSource = res.data;
            $scope.gdSourceedit = true;
            $state.go("administration.grant_donation_sources");
        });
    };

    $scope.updateGDSource = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateGDSource($scope.gdSource._id, $scope.gdSource).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.gdSource.gdSourceDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getGDSources();
                    toaster.pop({
                        type: 'success',
                        body: 'Grant and Donations Sources updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.gdSourceedit = false;
                    $scope.gdSource = {};
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Grant and Donations Sources updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.cancelGDSourceUpdate = function () {
        $scope.gdSourceedit = false;
        $scope.gdSource = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getGDSources();

    $scope.deleteGDSource = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteGDSource(id).then(function(res){
                    $scope.getGDSources();
                    $scope.gdSourceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Grant and Donations Sources deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });

    };
    /* Grant and Donations Sources lookup settings changes - End */

    /* Reason for Placement with your Organization lookup settings changes - Start */
    $scope.addRFPlacement = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addRFPlacement($scope.rfPlacement).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.rfPlacement.rfPlacementDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.rfPlacement = {};
                    $scope.getRFPlacements();
                    $scope.rfPlacementedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Reason for Placement added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Reason for Placement insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getRFPlacements = function () {
        LookupService.getRFPlacements().then(function(res){
            $scope.rfPlacements = res.data;
        });
    };

    $scope.getRFPlacementByID = function (id) {
        LookupService.getRFPlacementByID(id).then(function(res){
            $scope.rfPlacement = res.data;
            $scope.rfPlacementedit = true;
            $state.go("administration.reason_for_placement");
        });
    };

    $scope.updateRFPlacement = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateRFPlacement($scope.rfPlacement._id, $scope.rfPlacement).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.rfPlacement.rfPlacementDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getRFPlacements();
                    toaster.pop({
                        type: 'success',
                        body: 'Reason for Placement updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.rfPlacementedit = false;
                    $scope.rfPlacement = {};
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Reason for Placement updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.cancelRFPlacementUpdate = function () {
        $scope.rfPlacementedit = false;
        $scope.rfPlacement = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getRFPlacements();

    $scope.deleteRFPlacement = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteRFPlacement(id).then(function(res){
                    $scope.getRFPlacements();
                    $scope.rfPlacementedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Reason for Placement deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };
    /* Reason for Placement with your Organization lookup settings changes - End */

    /* Region lookup settings changes - Start */
    $scope.addRegion = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.addRegion($scope.region).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.region.regionDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.region = {};
                    $scope.getRegions();
                    $scope.regionedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Region added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Region insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getRegions = function () {
        LookupService.getRegions().then(function(res){
            $scope.regions = res.data;
        });
    };

    $scope.getRegionByID = function (id) {
        LookupService.getRegionByID(id).then(function(res){
            $scope.region = res.data;
            $scope.regionedit = true;
            $state.go("administration.region");
        });
    };

    $scope.updateRegion = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            LookupService.updateRegion($scope.region._id, $scope.region).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.region.regionDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getRegions();
                    toaster.pop({
                        type: 'success',
                        body: 'Region updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.regionedit = false;
                    $scope.region = {};
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Region updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.cancelRegionUpdate = function () {
        $scope.regionedit = false;
        $scope.region = {};
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getRegions();

    $scope.deleteRegion = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteRegion(id).then(function(res){
                    $scope.getRegions();
                    $scope.regionedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Region deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };
    /* Region lookup settings changes - End */

    /* Referral Source lookup settings changes - Start */

    //Phone numbers
    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phoneNum){
                    if($scope.phoneNumSetting(-1)){
                        $scope.phoneNums.push({phoneNum: '', phoneType: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            alert('Invalid data not allowed');
        }
    };
    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phoneNum: '', phoneType: ''});
        }
    };
    $scope.phoneNumSetting = function (index) {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.phoneType){
                if(phone.phoneType == 'Primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            if(index > -1){
                $scope.phoneNums[index].phoneType = '';
            }
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };


    $scope.addReferralSource = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.referralSource.phone = $scope.phoneNums;
            LookupService.addReferralSource($scope.referralSource).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  'Referral source already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.referralSource = {};
                    $scope.referralSource.phone = [];
                    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                    $scope.getReferralSources();
                    $scope.referralSourceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Referral source added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Region insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getReferralSources = function () {
        LookupService.getReferralSources().then(function(res){
            if(res.data){
                $scope.referralSources = [];
                angular.forEach(res.data, function (rs) {
                    $scope.tempRSObj = {
                        _id: rs._id,
                        referralSourceName: rs.referralSourceName,
                        region: rs.region,
                        organization: rs.organization
                    };
                    $scope.pPhone = -1;
                    $scope.sPhone = -1;
                    angular.forEach(rs.phone, function (rsPhone, $index) {
                        if(rsPhone.phoneType == 'Primary'){
                            $scope.pPhone = $index;
                        } else if(rsPhone.phoneType == 'Secondary'){
                            if($index == 0){
                                $scope.sPhone = $index;
                            }
                        }
                    });

                    if(rs.phone && rs.phone.length > 0){
                        if($scope.pPhone > -1){
                            $scope.tempRSObj.phone = {
                                phoneNum: rs.phone[$scope.pPhone].phoneNum,
                                phoneType: rs.phone[$scope.pPhone].phoneType
                            };
                        } else if((($scope.sPhone== 0) && (rs.phone.length === 1))||($scope.sPhone!==0)){
                            $scope.tempRSObj.phone = {
                                phoneNum: rs.phone[0].phoneNum,
                                phoneType: rs.phone[0].phoneType
                            };
                        } else {
                            $scope.tempRSObj.phone = {
                                phoneNum: rs.phone[1].phoneNum,
                                phoneType: rs.phone[1].phoneType
                            };
                        }
                    }

                    $scope.referralSources.push($scope.tempRSObj);
                });
            }
        });
    };
    $scope.getReferralSources();

    $scope.getReferralSourceByID = function (id) {
        LookupService.getReferralSourceByID(id).then(function(res){
            $scope.referralSource = res.data;
            $scope.phoneNums = $scope.referralSource.phone;
            $scope.referralSourceedit = true;
            $state.go("administration.referral_source");
        });
    };

    $scope.updateReferralSource = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.referralSource.phone = $scope.phoneNums;
            LookupService.updateReferralSource($scope.referralSource._id, $scope.referralSource).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  'Referral source already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.getReferralSources();
                    toaster.pop({
                        type: 'success',
                        body: 'Referral source updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.referralSourceedit = false;
                    $scope.referralSource = {};
                    $scope.referralSource.phone = [];
                    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during Region updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.cancelReferralSourceUpdate = function () {
        $scope.referralSourceedit = false;
        $scope.referralSource = {};
        $scope.referralSource.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
        $scope.$broadcast('show-errors-reset');
    };

    $scope.deleteReferralSource = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteReferralSource(id).then(function(res){
                    $scope.getReferralSources();
                    $scope.referralSourceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Referral source deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };
    /* Referral Source lookup settings changes - End */

    //User
    $scope.createNewUser = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            var temp = [];
            _.each($scope.newuser.roles, function (role) {
                temp.push(role._id);
            })
            $scope.newuser.roles = temp;
            $http.post("/admin/user", {user: $scope.newuser}).then(function (res) {
                if(res.data.message === 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.newuser.email + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                    $scope.newuser.roles = [];
                }
                else {
                    $scope.userForUserMgnt();
                    $scope.newuser = {};
                    toaster.pop({
                        type: 'success',
                        body: 'User added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $state.go("administration.view_user");
                }
            },function (err) {
                $scope.newuser.roles = [];
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'something went wrong',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.resetUserForm = function () {
        $scope.newuser = {};
    }

    $scope.userForUserMgnt = function () {
        $http.get('/admin/userforusermgnt').success(function (res) {
            $scope.users = res;
        });
    }

    $scope.userForUserMgnt();

    $scope.editUser = function (id) {
        $http.get('/admin/user/' + id).success(function (response) {
            $scope.useredit = response;
            $scope.useredit.client.rolesObj=$scope.useredit.client.roles;
            $state.go("administration.edit_user");
        });
    };
    $scope.useredit.client={};
    $scope.useredit.client.roles=[];
    $scope.updateUser = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            var temp = [];
            _.each($scope.useredit.client.rolesObj, function (role) {
                temp.push(role._id);
            });
            $scope.useredit.client.roles = temp;
            $http.put('/admin/user', $scope.useredit)
                .then(function (response) {
                    $scope.userForUserMgnt();
                    $scope.useredit = {};
                    toaster.pop({
                        type: 'success',
                        body: 'User updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $state.go("administration.view_user");
                },function(err){
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    }

    $scope.activateOrInactivateUser = function (id) {
        $http.put('/admin/user/' + id).then(function (response) {
            toaster.pop({
                type: 'success',
                body: response.data.message,
                showCloseButton: true,
                timeout: 2000
            });
            $scope.userForUserMgnt();
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.addOrRemoveAccess = function (accesskey, parent, val) {
        if (val) {
            var index1 = $scope.role.access.indexOf(accesskey);
            if (index1 > -1) {
                $scope.role.access.splice(index1, 1);
            }
            $scope.role.access.push(accesskey);
            $scope.role.access.push(parent);

        } else {
            var index3 = $scope.role.access.indexOf(accesskey);
            if (index3 > -1) {
                $scope.role.access.splice(index3, 1);
            }

            var index4 = $scope.role.access.indexOf(parent);
            if (index4 > -1) {
                $scope.role.access.splice(index4, 1);
            }

        }
    }

    $scope.checkboxValidatationErr = false;


    $scope.createNewRole = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if (typeof $scope.role.access[0] !== 'undefined' && $scope.role.access[0] !== null) {
                var keys = [];
                keys.push("dashboard");
                angular.forEach($scope.role.access, function (key) {
                    if (keys.indexOf(key) === -1) {
                        keys.push(key);
                    }
                });

                $scope.role.access = keys;

                $http.post("/admin/role", $scope.role).then(function (data) {
                    $scope.role = {};
                    $scope.role.access = [];
                    $scope.getAllRoles();
                    toaster.pop({
                        type: 'success',
                        body: 'Role added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.checkboxValidatationErr = false;
                    $state.go("administration.view_roles");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.checkboxValidatationErr = true;
            }
        }
    }


    $scope.resetRoleForm = function () {
        $scope.role = {};
        $scope.role.access = [];
    }

    $scope.getAllRoles = function () {
        $http.get('/admin/role').success(function (res) {
            $scope.roles = res;
        });
    }

    $scope.roleedit = {};
    $scope.roleedit.access = [];

    $scope.getRoleById = function (id) {
        $http.get('/admin/role/'+id).success(function (res) {
            $scope.roleedit = res;
            $scope.viewRoleDetails = false;
            $scope.populateAccess();
            $state.go("administration.edit_role");
        });
    }

    $scope.populateAccess = function () {
        var access = $scope.roleedit.access;
        if (typeof access[0] !== 'undefined' && access[0] !== null) {

            if(access.indexOf('administration') > -1){
                $scope.roleedit.access.splice(access.indexOf('administration'), 1);
            }

            if(access.indexOf('billing.read') > -1){
                $scope.roleedit.billing_read = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('billing.write') > -1){
                $scope.roleedit.billing_write = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('lookup.read') > -1){
                $scope.roleedit.lookup_read = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('lookup.write') > -1){
                $scope.roleedit.lookup_write = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('user_mgnt.read') > -1){
                $scope.roleedit.user_mgnt_read = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('user_mgnt.write') > -1){
                $scope.roleedit.user_mgnt_write = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('role_mgnt.read') > -1){
                $scope.roleedit.role_mgnt_read = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('role_mgnt.write') > -1){
                $scope.roleedit.role_mgnt_write = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('user_auditlog.read') > -1){
                $scope.roleedit.user_auditl_read = true;
                $scope.roleedit.access.push('administration');
            }

            if(access.indexOf('participants') > -1){
                $scope.roleedit.access.splice(access.indexOf('participants'), 1);
            }

            if(access.indexOf('demographic_info.read') > -1){
                $scope.roleedit.demographic_info_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('demographic_info.write') > -1){
                $scope.roleedit.demographic_info_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('residential_info.read') > -1){
                $scope.roleedit.residential_info_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('residential_info.write') > -1){
                $scope.roleedit.residential_info_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('education.read') > -1){
                $scope.roleedit.education_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('education.write') > -1){
                $scope.roleedit.education_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('employment.read') > -1){
                $scope.roleedit.employment_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('employment.write') > -1){
                $scope.roleedit.employment_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('medical_mental_health.read') > -1){
                $scope.roleedit.medical_mental_health_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('medical_mental_health.write') > -1){
                $scope.roleedit.medical_mental_health_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('criminal_justice.read') > -1){
                $scope.roleedit.criminal_justice_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('criminal_justice.write') > -1){
                $scope.roleedit.criminal_justice_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('prerelease_contact.read') > -1){
                $scope.roleedit.prerelease_contact_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('prerelease_contact.write') > -1){
                $scope.roleedit.prerelease_contact_write = true;
                $scope.roleedit.access.push('participants');
            }

            if(access.indexOf('programs') > -1){
                $scope.roleedit.access.splice(access.indexOf('programs'), 1);
            }
            if(access.indexOf('inmate_program.read') > -1){
                $scope.roleedit.inmate_program_read = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('inmate_program.write') > -1){
                $scope.roleedit.inmate_program_write = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('initiatives.read') > -1){
                $scope.roleedit.initiatives_read = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('initiatives.write') > -1){
                $scope.roleedit.initiatives_write = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('assignments.read') > -1){
                $scope.roleedit.assignments_read = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('assignments.write') > -1){
                $scope.roleedit.assignments_write = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('attendances.read') > -1){
                $scope.roleedit.attendances_read = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('attendances.write') > -1){
                $scope.roleedit.attendances_write = true;
                $scope.roleedit.access.push('programs');
            }

            if(access.indexOf('casemanagement') > -1){
                $scope.roleedit.access.splice(access.indexOf('casemanagement'), 1);
            }

            if(access.indexOf('reviews.read') > -1){
                $scope.roleedit.reviews_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('reviews.write') > -1){
                $scope.roleedit.reviews_write = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('assessments.read') > -1){
                $scope.roleedit.assessments_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('assessments.write') > -1){
                $scope.roleedit.assessments_write = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('rnrtools.read') > -1){
                $scope.roleedit.rnrtools_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('rnrtools.write') > -1){
                $scope.roleedit.rnrtools_write = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('referral.read') > -1){
                $scope.roleedit.referral_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('referral.write') > -1){
                $scope.roleedit.referral_write = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('formstemplates.read') > -1){
                $scope.roleedit.formstemplates_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('formstemplates.write') > -1){
                $scope.roleedit.formstemplates_write = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('participant_profile.read') > -1){
                $scope.roleedit.prcntprofile_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('case_plan.read') > -1){
                $scope.roleedit.caseplan_read = true;
                $scope.roleedit.access.push('casemanagement');
            }
            if(access.indexOf('case_plan.write') > -1){
                $scope.roleedit.caseplan_write = true;
                $scope.roleedit.access.push('casemanagement');
            }
            //reports menu
            if(access.indexOf('reports') > -1){
                $scope.roleedit.access.splice(access.indexOf('reports'), 1);
            }
            if(access.indexOf('general_report.read') > -1){
                $scope.roleedit.general_report_read = true;
                $scope.roleedit.access.push('reports');
            }
            if(access.indexOf('programming_report.read') > -1){
                $scope.roleedit.programming_report_read = true;
                $scope.roleedit.access.push('reports');
            }
            if(access.indexOf('case_mgnt_report.read') > -1){
                $scope.roleedit.case_mgnt_report_read = true;
                $scope.roleedit.access.push('reports');
            }
            if(access.indexOf('recidivism_report.read') > -1){
                $scope.roleedit.recidivism_report_read = true;
                $scope.roleedit.access.push('reports');
            }
            if(access.indexOf('custom_report.read') > -1){
                $scope.roleedit.custom_report_read = true;
                $scope.roleedit.access.push('reports');
            }
            if(access.indexOf('reprot_chart.read') > -1){
                $scope.roleedit.reprot_chart_read = true;
                $scope.roleedit.access.push('reports');
            }
            //supplier menu
            if(access.indexOf('suppliers') > -1){
                $scope.roleedit.access.splice(access.indexOf('suppliers'), 1);
            }
            if(access.indexOf('supplier.read') > -1){
                $scope.roleedit.supplier_read = true;
                $scope.roleedit.access.push('suppliers');
            }
            if(access.indexOf('supplier.write') > -1){
                $scope.roleedit.supplier_write = true;
                $scope.roleedit.access.push('suppliers');
            }
            //Administrative Menu
            if(access.indexOf('administrative_report.read') > -1){
                $scope.roleedit.admsrtive_report_read = true;
                $scope.roleedit.access.push('reports');
            }
        }
    }

    $scope.viewRoleDetails = false;
    $scope.viewRoleDetailsByID = function (id) {
        $http.get('/admin/role/'+id).success(function (res) {
            $scope.roleedit = res;
            $scope.viewRoleDetails = true;
            $scope.populateAccess();
            $state.go("administration.edit_role");
        });
    };

    $scope.setRoleView = function (id) {
        $scope.viewRoleDetails = false;
        $scope.roleedit = {};
        $scope.roleedit.access = [];
        $state.go("administration.view_roles");
    };

    $scope.addOrRemoveAccessEdit = function (accesskey, parent, val) {
        if (val) {
            var index1 = $scope.roleedit.access.indexOf(accesskey);
            if (index1 > -1) {
                $scope.role.access.splice(index1, 1);
            }
            $scope.roleedit.access.push(accesskey);
            $scope.roleedit.access.push(parent);

        } else {
            var index3 = $scope.roleedit.access.indexOf(accesskey);
            if (index3 > -1) {
                $scope.roleedit.access.splice(index3, 1);
            }

            var index4 = $scope.roleedit.access.indexOf(parent);
            if (index4 > -1) {
                $scope.roleedit.access.splice(index4, 1);
            }
        }
    };
    $scope.checkboxValidatationErrEdit = false;

    $scope.$watchCollection('roleedit.access', function (val) {
        if (typeof $scope.roleedit.access[0] !== 'undefined' && $scope.roleedit.access[0] !== null) {
            $scope.checkboxValidatationErrEdit = false;
        } else {
            $scope.checkboxValidatationErrEdit = true;
        }
    });

    $scope.$watchCollection('role.access', function (val) {
        if (typeof $scope.role.access[0] !== 'undefined' && $scope.role.access[0] !== null) {
            $scope.checkboxValidatationErr = false;
        } else {
            $scope.checkboxValidatationErr = true;
        }
    });

    $scope.updateRole = function (form) {
        var index = $scope.roleedit.access.indexOf("dashboard");
        if (index > -1) {
            $scope.roleedit.access.splice(index, 1);
        }
        var indexFW = $scope.roleedit.access.indexOf("fmhprepostAssessment.write");
        if (indexFW > -1) {
            $scope.roleedit.access.splice(indexFW, 1);
        }
        var indexFR = $scope.roleedit.access.indexOf("fmhprepostAssessment.read");
        if (indexFR > -1) {
            $scope.roleedit.access.splice(indexFR, 1);
        }
        var indexUW = $scope.roleedit.access.indexOf("uricaAssessment.write");
        if (indexUW > -1) {
            $scope.roleedit.access.splice(indexUW, 1);
        }
        var indexUR = $scope.roleedit.access.indexOf("uricaAssessment.read");
        if (indexUR > -1) {
            $scope.roleedit.access.splice(indexUR, 1);
        }
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if (typeof $scope.roleedit.access[0] !== 'undefined' && $scope.roleedit.access[0] !== null) {
                var keys = [];
                keys.push("dashboard");
                angular.forEach($scope.roleedit.access, function (key) {
                    if (keys.indexOf(key) === -1) {
                        keys.push(key);
                    }
                });
                $scope.roleedit.access = keys;

                $http.put('/admin/role', $scope.roleedit)
                    .then(function (response) {
                        $scope.getAllRoles();
                        $scope.roleedit = {};
                        $scope.roleedit.access = [];
                        toaster.pop({
                            type: 'success',
                            body: 'Role updated successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.checkboxValidatationErrEdit = false;
                        $state.go("administration.view_roles");
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message,
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
            } else {
                $scope.checkboxValidatationErrEdit = true;
            }
        }
    }
    $scope.getAllRoles();

};

function participantCtrl($rootScope, $state, $stateParams, $scope, DTOptionsBuilder, DTColumnBuilder, DTColumnDefBuilder, $http, $filter, toaster, $q, LookupService, Upload, $window, ConfirmOnDelete, ParticipantService, $compile, $controller) {

    /*****************************************************************Participant Demographic Start************************************************************************/
    $controller('documentCtrl', {$scope: $scope});
    //lookup values
    $scope.genders = [];
    LookupService.getAllGender().then(function (res) {
        $scope.genders = res.data;
    });

    $scope.maritalStatus = [];
    LookupService.getAllMaritalStatus().then(function (res) {
        $scope.maritalStatus = res.data;

    });

    $scope.races = [];
    LookupService.getAllRaces().then(function (res) {
        $scope.races = res.data;

    });

    $scope.nativeLanguage = [];
    LookupService.getAllNativeLanguage().then(function (res) {
        $scope.nativeLanguage = res.data;

    });

    $scope.insuranceCarriers = [];
    LookupService.getAllInsuranceCarriers().then(function (res) {
        $scope.insuranceCarriers = res.data;
    });

    $scope.rfPlacements = [];
    LookupService.getRFPlacements().then(function (res) {
        $scope.rfPlacements = res.data;
    });

    $scope.referralSources = [];
    LookupService.getReferralSources().then(function (res) {
        $scope.referralSources = res.data;
    });

    //Participant Grid changes
   /* var vm = this;
    vm.delete = deleteParticipant;
    vm.edit = $scope.getParticipantByID;
    vm.viewParticipant = $scope.viewParticipant;
    vm.dtInstance = {};

    vm.dtColumns = [
        DTColumnBuilder.newColumn('firstname').withTitle('First Name'),
        DTColumnBuilder.newColumn('lastname').withTitle('Last Name'),
        DTColumnBuilder.newColumn('participantIDNumber').withTitle('Participant ID'),
        DTColumnBuilder.newColumn('ssn').withTitle('SSN'),
        DTColumnBuilder.newColumn('birthdate').withTitle('Birth Date'),
        //DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID'),
        DTColumnBuilder.newColumn(null).withTitle('State/Fed ID').renderWith(function (data, type, full) {
           return data.state_federal ?  data.state_federal : '';
        }),
        DTColumnBuilder.newColumn('isActive').withTitle('Status'),
        DTColumnBuilder.newColumn('statusChangeDate').withTitle('Status Date'),
        DTColumnBuilder.newColumn(null).withTitle('Actions').notSortable()
            .renderWith(actionsHtml)
    ];

    function actionsHtml(data, type, full, meta) {
        return ' <a tooltip-placement="top" tooltip="View Participant" class="btn btn-default btn-circle" ng-click="showCase.viewParticipant(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-eye-open"></i>' + '</a>' +
            ' <a access="demographic_info.write" tooltip-placement="top" tooltip="Edit Participant" class="btn btn-warning btn-circle" ng-click="showCase.edit(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-edit"></i>' + '</a>' +
            ' <a access="demographic_info.write" tooltip-placement="top" tooltip="Delete Participant" class="btn btn-danger btn-circle" ng-click="showCase.delete(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-remove"></i>' + '</a>';
    }

    function createdRow(row, data, dataIndex) {
        $compile(angular.element(row).contents())($scope);
    }

    vm.dtOptions = DTOptionsBuilder.newOptions().withOption('ajax', {
        url: '/participants_info',
        type: 'GET',
        contentType: 'application/json',
        dataType: 'json',
        accepts: "application/json",
        headers: {
            Accept: "application/json",
            'x-access-token': $rootScope.currentUser.token
        },
        data: function (d, settings) {
            var api = new $.fn.dataTable.Api(settings);
            // Update URL
            if (!d.search.value) {
                d.search.value = 'NULL';
            }

            var sort = {};

            if (d.order[0].column == 0 && d.order[0].dir == 'desc') {
                sort = {"firstname": -1}
            }
            if (d.order[0].column == 0 && d.order[0].dir == 'asc') {
                sort = {"firstname": 1}
            }
            if (d.order[0].column == 1 && d.order[0].dir == 'desc') {
                sort = {"lastname": -1}
            }
            if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                sort = {"lastname": 1}
            }
            if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                sort = {"participantIDNumber": -1}
            }
            if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                sort = {"participantIDNumber": 1}
            }
            if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                sort = {"ssn": -1}
            }
            if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                sort = {"ssn": 1}
            }
            if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                sort = {"birthdate": -1}
            }
            if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                sort = {"birthdate": 1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                sort = {"state_federal": -1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                sort = {"state_federal": 1}
            }
            if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                sort = {"isActive": -1}
            }
            if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                sort = {"isActive": 1}
            }
            if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                sort = {"statusChangeDate": -1}
            }
            if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                sort = {"statusChangeDate": 1}
            }

            if (_.isEmpty(sort)) {
                sort = {"firstname": 1}
            }

            api.ajax.url(
                '/participants_info/' + d.draw + '/' + d.start + '/' + d.length + '/' + d.search.value + '/' + JSON.stringify(sort) + '/' + $scope.partStatus
            );

            // Store "draw" parameter
            vm.dtDraw = d.draw;

            return JSON.stringify(d);
        }
    })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withDataProp(function (json) {
            // Retrieve "draw" parameter
            json.draw = vm.dtDraw;
            json.recordsTotal = json.list.length;
            json.recordsFiltered = json.list.length;

            return json.list;
        })
        .withDataProp('data')
        .withOption('processing', true)
        .withOption('serverSide', true)
        .withPaginationType('full_numbers')
        .withOption('responsive', true)
        .withOption('createdRow', createdRow);*/

    $scope.dtOptionsPA = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants_info',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Participants List',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'select',
                bRegex: false,
                values :["Active","InActive"]
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    $scope.dtColumnsPA = [
        DTColumnBuilder.newColumn('firstname').withTitle('First Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('lastname').withTitle('Last Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('participantIDNumber').withTitle('Participant ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('ssn').withTitle('SSN').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Birth Date').renderWith(function (data) { return $filter('date')(data.birthdate, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('isActive').withTitle('Status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).renderWith(function (data) { return $filter('date')(data.statusChangeDate, 'MM-dd-yyyy'); }).withTitle('Status Date').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assignedTo').withTitle('Assigned To').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Actions').renderWith(function(data){
            return ' <a tooltip-placement="top" tooltip="View Participant" class="btn btn-default btn-circle" onclick="angular.element(this).scope().viewParticipant(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-eye-open"></i>' + '</a>' +
                ' <a access="demographic_info.write" tooltip-placement="top" tooltip="Edit Participant" class="btn btn-warning btn-circle" onclick="angular.element(this).scope().getParticipantByID(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-edit"></i>' + '</a>' +
                ' <a access="demographic_info.write" tooltip-placement="top" tooltip="Delete Participant" class="btn btn-danger btn-circle" onclick="angular.element(this).scope().deleteParticipant(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-remove"></i>' + '</a>';
        })
    ];

    $scope.dtInstancePA = {};
    $scope.dtInstancePACall = function(instance){
        $scope.dtInstancePA = instance;
    }

    /*$scope.partStatus = "all";
    //Used to show participant by status
    $scope.showParticipantByStatus = function () {
        vm.dtInstance.reloadData();
    }*/


    $scope.rolesAndUsers = [];

    $scope.resetParticipant = function(){
        $rootScope.participantID = false;
    };

    // Used to check that the user can add more participants
    $scope.checkParticipantCount = function () {
        $http.get('/participants/checkCount').then(function (resp) {
            getAllRolesAndUsers(function (err, rolesAndUsers) {
                if (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data,
                        showCloseButton: true,
                        timeout: 2000
                    });
                } else {
                    $scope.rolesAndUsers = rolesAndUsers;
                    $state.go("participants.add_new_participant");
                }
            });
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    //Used get users list for Assigned to dropdown
    function getAllRolesAndUsers(callback) {
        $http.get('/admin/rolesAndUsers').then(function (res) {
            callback(null, res.data);
        }, function (err) {
            callback(err, []);
        });
    };

    $scope.participant = {};
    $scope.participantPhoto = {};
    $scope.requiredAssistanceData = ['Home Maintenance','Transportation','Housework','Laundry','Meal Preparation','Money Management','Telephone Use','Other'];
    $scope.requiredDirectServiceData = ['Food','Shelter','Medication',' Identification Documentation','Clothing','In-Kind Services (e.g. food stamps, Medicaid)'];

    //convert birth date to age - Add participant page
    $scope.$watch("participant.birthdate", function (newValue, oldValue) {
        if ($scope.participant.birthdate != undefined) {

            var date = new Date();
            $scope.year1 = date.getFullYear();
            $scope.month1 = date.getMonth() + 1;
            $scope.days1 = date.getDate();

            $scope.month2 = $scope.participant.birthdate.substring(0, 2);
            $scope.days2 = $scope.participant.birthdate.substring(3, 5);
            $scope.year2 = $scope.participant.birthdate.substring(6, 10);
            $scope.participant.age = $scope.year1 - $scope.year2;
            if ($scope.month1 == $scope.month2) {
                if ($scope.days1 < $scope.days2)
                    $scope.participant.age--;
            }
            else if ($scope.month1 < $scope.month2) {
                $scope.participant.age--;
            }
            else
                $scope.participant.age = $scope.participant.age;
        }
    });

    //convert birth date to age - Edit participant page
    $scope.$watch("participantedit.birthdate", function (newValue, oldValue) {
        if ($scope.participantedit.birthdate != undefined) {
            var date = new Date();
            $scope.year1 = date.getFullYear();
            $scope.month1 = date.getMonth() + 1;
            $scope.days1 = date.getDate();

            $scope.month2 = $scope.participantedit.birthdate.substring(0, 2);
            $scope.days2 = $scope.participantedit.birthdate.substring(3, 5);
            $scope.year2 = $scope.participantedit.birthdate.substring(6, 10);
            $scope.participantedit.age = $scope.year1 - $scope.year2;
            if ($scope.month1 == $scope.month2) {
                if ($scope.days1 < $scope.days2)
                    $scope.participantedit.age--;
            }
            else if ($scope.month1 < $scope.month2) {
                $scope.participantedit.age--;
            }
            else
                $scope.participantedit.age = $scope.participantedit.age;
        }
    });


    //Clear populated fields --- Start
    $scope.clearDependents = function (pageType) {
        if(pageType === 'add'){
            $scope.dependents = [{name: '', birthdate: ''}];
            $scope.participant.hasExistCustodialArrangement = null;
            $scope.participant.isChildSupport = null;
            $scope.participant.hasLitigation = null;
            $scope.clearExistCustodialArrangement('add');
            $scope.clearChildSupport('add');
        } else if (pageType === 'edit'){
            $scope.dependents = [{name: '', birthdate: ''}];
            $scope.participantedit.hasExistCustodialArrangement = null;
            $scope.participantedit.isChildSupport = null;
            $scope.participantedit.hasLitigation = null;
            $scope.clearExistCustodialArrangement('edit');
            $scope.clearChildSupport('edit');
        }
    };
    $scope.clearExistCustodialArrangement = function (pageType) {
        if(pageType === 'add'){
            $scope.participant.specifyCustodyArrangement = '';
        } else if(pageType === 'edit'){
            $scope.participantedit.specifyCustodyArrangement = '';
        }
    };
    $scope.clearActiveMedicalInsurance = function (pageType) {
        if(pageType === 'add') {
            $scope.participant.policyNumber = '';
            $scope.participant.insuranceCarrier = '';
            $scope.insuranceCarrierText = '';
            $scope.participant.specifyInsuranceCarrierOther = '';
        } else if (pageType === 'edit'){
            $scope.participantedit.policyNumber = '';
            $scope.participantedit.insuranceCarrier = '';
            $scope.insuranceCarrierText = '';
            $scope.participantedit.specifyInsuranceCarrierOther = '';
        }
    };
    $scope.clearDisabilityCoverage = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.disabilityStatus = "";
            $scope.participant.disabilityAmount = "";
        } else if (pageType === 'edit'){
            $scope.participantedit.disabilityStatus = "";
            $scope.participantedit.disabilityAmount = "";
        }
    };
    $scope.clearDisabilityCoverageAmt = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.disabilityAmount = "";
        } else if (pageType === 'edit'){
            $scope.participantedit.disabilityAmount = "";
        }
    };
    $scope.clearVetran=function(pageType){
        if(pageType === 'add'){
            $scope.participant.militaryID='';
            $scope.participant.status='';
            $scope.participant.branch='';
        } else if (pageType === 'edit'){
            $scope.participantedit.militaryID='';
            $scope.participantedit.status='';
            $scope.participantedit.branch='';
        }
    };
    $scope.clearAssistanceRequired = function (pageType) {
        if(pageType === 'add'){
            $scope.participant.requiredAssistance = [];
            $scope.participant.requiredAssistanceHasOther = false;
            $scope.participant.requiredAssistanceOther = '';
        } else if (pageType === 'edit'){
            $scope.participantedit.requiredAssistance = [];
            $scope.participantedit.requiredAssistanceHasOther = false;
            $scope.participantedit.requiredAssistanceOther = '';
        }
    };
    $scope.clearDirectServiceRequired = function (pageType) {
        if(pageType === 'add'){
            $scope.participant.requiredDirectService = [];
        } else if (pageType === 'edit'){
            $scope.participantedit.requiredDirectService = [];
        }
    };
    $scope.clearCurrentIncome = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.currentIncome = '';
            $scope.participant.currentIncomeOther = '';
            $scope.participant.monthlyIncome = '';
        } else if (pageType === 'edit'){
            $scope.participantedit.currentIncome = '';
            $scope.participantedit.currentIncomeOther = '';
            $scope.participantedit.monthlyIncome = '';
        }
    };
    $scope.clearFinancialOb = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.financialOb = '';
            $scope.participant.financialObAmount = '';
        } else if (pageType === 'edit'){
            $scope.participantedit.financialOb = '';
            $scope.participantedit.financialObAmount = '';
        }
    };
    $scope.clearFoodStamp = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.receiveFS = null;
        } else if (pageType === 'edit'){
            $scope.participantedit.receiveFS = null;
        }
    };
    $scope.clearFoodStampRecv = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.fsAmount = '';
        } else if (pageType === 'edit'){
            $scope.participantedit.fsAmount = '';
        }
    };
    $scope.clearLCDisability = function (pageType) {
        if (pageType === 'add'){
            $scope.participant.lcDisability = '';
        } else if (pageType === 'edit'){
            $scope.participantedit.lcDisability = '';
        }
    };
    $scope.clearSupervision = function (pageType) {
        if(pageType === 'add'){
            $scope.participant.participantOn = null;
        } else if(pageType === 'edit'){
            $scope.participantedit.participantOn = null;
        }
    };
    $scope.clearChildSupport = function (pageType) {
        if(pageType === 'add'){
            $scope.participant.childSupport = null;
            $scope.participant.childSupportAmount = null;
        } else if(pageType === 'edit'){
            $scope.participantedit.childSupport = null;
            $scope.participantedit.childSupportAmount = null;
        }
    };
    $scope.clearLitigations = function(pageType){
        if(pageType === 'add' || pageType === 'edit'){
            $scope.litigations = [{courtDate: '', location: ''}];
        }
    };

    //Clear populated fields --- End

    //Used to add a participant's demographic data
    $scope.addParticipant = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.participant.dependents = $scope.dependents;
            $scope.participant.litigations = $scope.litigations;
            $scope.participantPhoto.photo = $scope.participant.photo;
            $scope.participant.photo = '';

            $http.post('/participants', $scope.participant).then(function (res) {
                if (res.data.message == 'success') {
                    $rootScope.participantID = res.data.participantID;
                    $scope.participantPhoto.participantID = res.data.participantID;
                    if ($scope.participantPhoto.participantID) {
                        if ($scope.participantPhoto.photo) {
                            Upload.upload({
                                url: '/participants/photo',
                                method: 'PUT',
                                headers: {'Content-Type': 'multipart/form-data'},
                                data: $scope.participantPhoto
                            }).success(function (resp) {
                                $scope.participant = {};
                                $scope.participantPhoto = {};
                                $state.go("participants.participant_addresses", {participantID: $rootScope.participantID});
                            });

                        } else {
                            $scope.participant = {};
                            $scope.participantPhoto = {};
                            $state.go("participants.participant_addresses", {participantID: res.data.participantID});
                        }
                    } else {
                        $scope.participant = {};
                        $scope.participantPhoto = {};
                        $state.go("participants.participant_addresses", {participantID: res.data.participantID});
                    }
                    toaster.pop({
                        type: 'success',
                        body: 'Participant added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                } else if(res.data.message == 'Already exists'){
                    $scope.participant.photo = $scope.participantPhoto.photo;
                    toaster.pop({
                        type: 'warning',
                        body:  'Participant already exists with same First Name, Middle Name, Last Name and Birth Date.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Participant not added',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //Used to delete a participant based on id
    $scope.deleteParticipant = function(id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant?", function (data) {
            if (data) {
                $http.delete('/participants/' + id).then(function (response) {
                    $scope.dtInstancePA.reloadData();
                    toaster.pop({
                        type: 'success',
                        body: 'Participant deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    }

    //To check insurance carrier is Other or not
    $scope.insuranceCarrierText = '';
    $scope.checkInsuranceCarrier = function (icid) {
        if(icid){
            _.find($scope.insuranceCarriers, function (stat) {
                if (stat._id == icid) {
                    $scope.insuranceCarrierText = stat.insuranceCarrier;
                }
            })
        } else {
            $scope.insuranceCarrierText = '';
        }
    };

    $scope.checkRequiredAssistance = function (requiredAssistance) {
        if(requiredAssistance.indexOf('Other') > -1){
            $scope.participant.requiredAssistanceHasOther = true;
        } else {
            $scope.participant.requiredAssistanceHasOther = false;
            $scope.participant.requiredAssistanceOther = '';
        }
    };

    $scope.checkRequiredAssistanceEdit = function (requiredAssistanceEdit) {
        if(requiredAssistanceEdit && requiredAssistanceEdit.indexOf('Other') > -1){
            $scope.participantedit.requiredAssistanceHasOther = true;
        } else {
            $scope.participantedit.requiredAssistanceHasOther = false;
            $scope.participantedit.requiredAssistanceOther = '';
        }
        if(requiredAssistanceEdit && !angular.isArray(requiredAssistanceEdit)){
            $scope.participantedit.requiredAssistance=[];
        }
    };

    $scope.dependents = [{name: '', birthdate: ''}];

    $scope.addNewDependent = function() {
        var newItemNo = $scope.dependents.length+1;
        $scope.dependents.push({'id':'choice'+newItemNo});
    };

    $scope.removeDependent = function() {
        var lastItem = $scope.dependents.length-1;
        $scope.dependents.splice(lastItem);
    };

    $scope.litigations = [{courtDate: '', location: ''}];
    $scope.addLitigation = function() {
        $scope.litigations.push({courtDate: '', location: ''});
    };
    $scope.removeLitigation = function() {
        var lastItem = $scope.litigations.length-1;
        $scope.litigations.splice(lastItem);
    };

    $scope.participantedit = {};
    $scope.participanteditPhoto = {};

    //get participant details by id
    $scope.getParticipantByID = function (id) {
        $scope.showAttachment = false;
        $scope.participanteditPhoto = {};
        $http.get('/participants/' + id).then(function (resp) {
            $scope.participantedit = resp.data;
            $rootScope.participantID = resp.data._id;

            $scope.checkInsuranceCarrier($scope.participantedit.insuranceCarrier);
            $scope.checkRequiredAssistanceEdit($scope.participantedit.requiredAssistance);

            $scope.participantedit.birthdate = $filter('date')($scope.participantedit.birthdate, 'MM-dd-yyyy');
            $scope.participantedit.admitDate = $filter('date')($scope.participantedit.admitDate, 'MM-dd-yyyy');
            $scope.participantedit.dischargeDate = $filter('date')($scope.participantedit.dischargeDate, 'MM-dd-yyyy');

            if (_.isEmpty($scope.participantedit.dependents)) {
                $scope.dependents = [{name: '', birthdate: ''}];
            } else {
                $scope.dependents = $scope.participantedit.dependents;
                _.forEach($scope.dependents, function (dependent) {
                    dependent.dependentBirthdate = $filter('date')(dependent.dependentBirthdate, 'MM-dd-yyyy');
                })
            }

            if (_.isEmpty($scope.participantedit.litigations)) {
                $scope.litigations = [{courtDate: '', location: ''}];
            } else {
                $scope.litigations = $scope.participantedit.litigations;
                _.forEach($scope.litigations, function (dependent) {
                    dependent.courtDate = $filter('date')(dependent.courtDate, 'MM-dd-yyyy');
                })
            }

            //get participant photo
            if ($scope.participantedit.photo) {
                $http.get('/participants/photo/' + $scope.participantedit.photo).then(function (resp) {
                    $scope.participanteditPhoto.photo = resp.data.photo;
                    $scope.participantedit.photo = null;
                    getAllRolesAndUsers(function (err, rolesAndUsers) {
                        if (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data,
                                showCloseButton: true,
                                timeout: 2000
                            });
                        } else {
                            $scope.rolesAndUsers = rolesAndUsers;
                            $state.go("participants.edit_participant");
                        }
                    });

                }, function (err) {
                    getAllRolesAndUsers(function (err, rolesAndUsers) {
                        if (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data,
                                showCloseButton: true,
                                timeout: 2000
                            });
                        } else {
                            $scope.rolesAndUsers = rolesAndUsers;
                            $state.go("participants.edit_participant");
                        }
                    });
                });
            } else {
                $scope.participanteditPhoto = {};
                getAllRolesAndUsers(function (err, rolesAndUsers) {
                    if (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data,
                            showCloseButton: true,
                            timeout: 2000
                        });
                    } else {
                        $scope.rolesAndUsers = rolesAndUsers;
                        $state.go("participants.edit_participant");
                    }
                });
            }
        }, function (err) {
            $scope.participantedit.photo = null;
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    $scope.changePhoto = function(val){
        $scope.photoChanged = true;
    }

    $scope.removePhoto = function(){
        $scope.photoChanged = false;
        $scope.participantedit.photo = null;
    }

    $scope.updateParticipant = function (editParticipantForm) {
        $scope.$broadcast('show-errors-check-validity');

        if (editParticipantForm.$valid) {

            $scope.participantedit.dependents = $scope.dependents;
            $scope.participantedit.litigations = $scope.litigations;
            $scope.participanteditPhoto.photo = $scope.participantedit.photo;
            /*$scope.participantedit.photo = null;*/

            $http.put('/participants', $scope.participantedit).then(function (res) {
                if (res.data.message == 'success') {
                    $scope.participanteditPhoto.participantID = res.data.participantID;
                    if ($scope.photoChanged) {
                        Upload.upload({
                            url: '/participants/photo',
                            method: 'PUT',
                            headers: {'Content-Type': 'multipart/form-data'},
                            data: $scope.participanteditPhoto
                        }).then(function (resp) {

                        }, function (err) {

                        });

                        /*$scope.participantedit = {};
                        $scope.participanteditPhoto = {};
                        $state.go("participants.view_participants");*/

                    }else{
                        /*$scope.participantedit = {};
                        $scope.participanteditPhoto = {};
                        $state.go("participants.view_participants");*/
                    }
                    $scope.participanteditPhoto = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Participant updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }else if(res.data.message == 'Already exists'){
                    /*$scope.participantedit.photo = $scope.participanteditPhoto.photo;*/
                    toaster.pop({
                        type: 'warning',
                        body:  'Participant already exists with same First Name, Middle Name, Last Name and Birth Date.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                /*else{
                    /!*$scope.participantedit = {};
                    $scope.participanteditPhoto = {};
                    $state.go("participants.view_participants");*!/
                }*/
                /*editParticipantForm.$setPristine();*/
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Participant update failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $rootScope.backPage = function () {

        if($rootScope.currentUser.user.roles.indexOf('demographic_info.write')>=0){
            return true;
        } else {
            return false;
        }
    };

    //participant sub module next and back button changes
    $rootScope.nextPage = function(pages){
        _.some(pages, function(page){
            if($rootScope.currentUser.user.roles.indexOf(page)>=0){

                if((page == 'residential_info.write') || (page == 'residential_info.read')){
                    $state.go("participants.participant_addresses", {participantID: $rootScope.participantID});
                    return true;
                }

                if((page == 'education.write') || (page == 'education.read')){
                    $state.go("participants.participant_education", {participantID: $rootScope.participantID});
                    return true;
                }

                if((page == 'employment.write') || (page == 'employment.read')){
                    $state.go("participants.participant_employment", {participantID: $rootScope.participantID});
                    return true;
                }

                if((page == 'medical_mental_health.write') || (page == 'medical_mental_health.read')){
                    $state.go("participants.participant_health", {participantID: $rootScope.participantID});
                    return true;
                }

                if((page == 'criminal_justice.write') || (page == 'criminal_justice.read')){
                    $state.go("participants.participant_criminaljustice", {participantID: $rootScope.participantID});
                    return true;
                }

                if((page == 'prerelease_contact.write') || (page == 'prerelease_contact.read')){
                    $state.go("participants.participant_prerelease", {participantID: $rootScope.participantID});
                    return true;
                }
            }
        });
    }

    $scope.resetParticipantForm = function () {
        $scope.participant = {};
        $scope.participantPhoto = {};
    };

    //To view participant by participantID
    $scope.participantview = {};
    $scope.participantview.dependents = [];
    $scope.participantviewPhoto = {};

    $scope.viewParticipant = function (id) {
        $http.get('/participants/info/' + id).then(function (response) {
            $scope.participantview = response.data;
            $rootScope.participantID = response.data._id;
            $scope.participantview.birthdate = $filter('date')($scope.participantview.birthdate, 'MM-dd-yyyy');
            $scope.participantview.admitDate = $filter('date')($scope.participantview.admitDate, 'MM-dd-yyyy');
            $scope.participantview.dischargeDate = $filter('date')($scope.participantview.dischargeDate, 'MM-dd-yyyy');
            if(_.isEmpty($scope.participantview.dependents)){
                $scope.dependents = [{name: '', birthdate: ''}];
            }else{
                $scope.dependents = $scope.participantview.dependents;
                _.forEach($scope.dependents, function (dependent) {
                    dependent.dependentBirthdate = $filter('date')(dependent.dependentBirthdate, 'MM-dd-yyyy');
                })
            }

            if(_.isEmpty($scope.participantview.litigations)){
                $scope.litigations = [{courtDate: '', location: ''}];
            }else{
                $scope.litigations = $scope.participantview.litigations;
                _.forEach($scope.litigations, function (dependent) {
                    dependent.courtDate = $filter('date')(dependent.courtDate, 'MM-dd-yyyy');
                })
            }
            if($scope.participantview.photo){
                $http.get('/participants/photo/' + $scope.participantview.photo).then(function (resp) {
                    $scope.participantviewPhoto.photo = resp.data.photo;
                    $state.go("participants.view_participant");
                }, function (err) {
                    $scope.participantviewPhoto = {};
                });
            } else {
                $scope.participantviewPhoto.photo = null;
                $state.go("participants.view_participant");
            }
        },function(err){
            toaster.pop({
                type: 'error',
                body: 'Something went wrong. Not able to retrive participant information',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };


    //upload participant's demographic documents
    $scope.demogDoc = {};
    $scope.uploadDemogDocument = function (form, participantEditForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/demographic',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.demogDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.demogDoc = {};
                participantEditForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getDemogDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload demographic document
    $scope.showAttachment = false;
    $scope.cancelDemogDocUpload = function(){
        $scope.demogDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's demographic documents
    $scope.demogDocs = [];
    $scope.getDemogDocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/demographic').success(function (res) {
            $scope.demogDocs = res;
        });
    }

    //download participant's demographic document by id
    $scope.downloadDemogDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's demographic document by id
    $scope.deleteDemogDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getDemogDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }


    /*****************************************************************Participant Demographic End************************************************************************/
}

function participantAddressCtrl($rootScope, $state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, Upload, $window, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    //lookup values
    $scope.states = [];

    LookupService.getAllStates().then(function (res) {
        $scope.states = res.data;
    });

    $scope.residencetypes = [];
    LookupService.getAllResidenceType().then(function (res) {
        $scope.residencetypes = res.data;
    });

    $scope.regions = [];
    LookupService.getRegions().then(function(res){
        $scope.regions = res.data;
    });

    $scope.participantID;

    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewAddr = false;
        $scope.editAddr = false;
        $scope.addAddr = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //Phone numbers
    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phoneNum){
                    if($scope.phoneNumSetting(-1)){
                        $scope.phoneNums.push({phoneNum: '', phoneType: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            alert('Invalid data not allowed');
        }
    };
    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phoneNum: '', phoneType: ''});
        }
    };
    $scope.phoneNumSetting = function (index) {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.phoneType){
                if(phone.phoneType == 'Primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            if(index > -1){
                $scope.phoneNums[index].phoneType = '';
            }
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    $scope.addresses = [];

    //get residential information by participant id
    $scope.getParticipantAddresses = function () {
        $http.get('/participants/address/' + $scope.participantID).then(function (response) {
            if (response.data.message != "ID_NOT_FOUND") {
                $scope.firstname = response.data.firstname;
                $scope.lastname = response.data.lastname;
                $scope.participantName = response.data.firstname + " " + response.data.lastname;
                /*$scope.addresses = response.data.addresses;*/
                if(!_.isEmpty(response.data.addresses)){
                    $scope.addresses = [];
                    angular.forEach(response.data.addresses, function (rs) {
                        $scope.tempAddrObj = {
                            _id: rs._id,
                            address1: rs.address1,
                            city: rs.city,
                            state: rs.state.stateDesc,
                            zip: rs.zip,
                            email: rs.email
                        };
                        $scope.pPhone = -1;
                        $scope.sPhone = -1;
                        angular.forEach(rs.phone, function (rsPhone, $index) {
                            /*$scope.pPhone = -1;
                            $scope.sPhone = -1;*/
                            if(rsPhone.phoneType == 'Primary'){
                                $scope.pPhone = $index;
                            } else if(rsPhone.phoneType == 'Secondary'){
                                if($index == 0){
                                    $scope.sPhone = $index;
                                }
                            }
                        });
                        if(rs.phone && rs.phone.length > 0){
                            if($scope.pPhone > -1){
                                $scope.tempAddrObj.phone = {
                                    phoneNum: rs.phone[$scope.pPhone].phoneNum,
                                    phoneType: rs.phone[$scope.pPhone].phoneType
                                };
                            } else if((($scope.sPhone== 0) && (rs.phone.length === 1))||($scope.sPhone!==0)){
                                $scope.tempAddrObj.phone = {
                                    phoneNum: rs.phone[0].phoneNum,
                                    phoneType: rs.phone[0].phoneType
                                };
                            } else {
                                $scope.tempAddrObj.phone = {
                                    phoneNum: rs.phone[1].phoneNum,
                                    phoneType: rs.phone[1].phoneType
                                };
                            }
                        }
                        $scope.addresses.push($scope.tempAddrObj);
                    });
                }
            }else{
                $scope.participantID = false;
                $rootScope.participantID = false;
                $state.go("participants.view_participants");
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong !',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }, function (err) {
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.getParticipantAddresses();

    //if residential type = Transitional Home show supplier info
    $scope.restidenceDescription = '';
    $scope.residencetypeCheck = function (rid) {
        if(rid){
            _.find($scope.residencetypes, function (stat) {
                if (stat._id == rid) {
                   /* $scope.address.currentSupplier = '';
                    $scope.address.residenceSupplier = '';
                    $scope.address.monthlyRent = '';*/
                    $scope.restidenceDescription = stat.residenceTypeDesc;
                }
            })
        }
    }

    $scope.residenceSupplier = [];

    //get supplier by housing assistance service
    $scope.getResidenceSupplier = function () {
        $http.get('/supplier/services/housingAssistance').then(function (res) {
           /* $scope.address.residenceSupplier = '';*/
            $scope.residenceSupplier = res.data;
        }, function (err) {
            toaster.pop({
                type: 'warning',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    $scope.address = {};

    //add participant's residentail information
    $scope.addAddress = function (addAddressesForm, prntAddrForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (addAddressesForm.$valid) {
            $scope.address.phone = $scope.phoneNums;
            $http.post('/' + $scope.participantID + '/participants/addresses', $scope.address).then(function (data) {
                $scope.address = {};
                $scope.address.phone = [];
                $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                $scope.restidenceDescription = '';
                toaster.pop({
                    type: 'success',
                    body: 'Participant address added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getParticipantAddresses();
                prntAddrForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to add participant address details',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //get Address by addressID
    $scope.getAddressByID = function (id) {
        $http.get('/participants/addresses/' + id).success(function (response) {
            if (response.message != "ID_NOT_FOUND") {
                $scope.participantName = response.firstname + " " + response.lastname;
                $scope.address = response.addresses[0];
                $scope.residencetypeCheck($scope.address.residencetype);
                $scope.getResidenceSupplier();
                $scope.address.moveIn = $filter('date')($scope.address.moveIn, 'MM-dd-yyyy');
                $scope.address.moveOut = $filter('date')($scope.address.moveOut, 'MM-dd-yyyy');
                $scope.editAddr = true;
                //$scope.phoneNums = $scope.address.phone;
                $scope.phoneNums = ($scope.address.phone.length > 0) ? $scope.address.phone : [{
                    phoneNum: '',
                    phoneType: ''
                }];
            }
        });
    };

    $scope.addressview=[];
    //view participant address details
    $scope.viewAddress = function(id){
        $http.get('/participants/address/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.addressview = response.addresses;
                $scope.viewAddr = true;
                $scope.editAddr = false;
                $scope.addAddr = false;
            }
        });
    };

    //cancel address update
    $scope.cancelUpdate = function (form) {
        $scope.editAddr = false;
        $scope.address = {};
        $scope.restidenceDescription = '';
        $scope.address.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //cancel address view
    $scope.cancelView = function () {
        $scope.editAddr = false;
        $scope.viewAddr = false;
        $scope.addAddr = true;
        $scope.address = {};
        $scope.restidenceDescription = '';
        $scope.address.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    };

    //update participant's address id
    $scope.updateAddress = function (form, prntAddrForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.address.phone = $scope.phoneNums;
            $http.put('/participants/addresses', $scope.address).then(function (response) {
                $scope.address = {};
                $scope.address.phone = [];
                $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                $scope.restidenceDescription = '';
                $scope.getParticipantAddresses();
                $scope.editAddr = false;
                toaster.pop({
                    type: 'success',
                    body: 'Participant address updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntAddrForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete participant address by address id
    $scope.deleteAddress = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant address?", function (data) {
            if (data) {
                $http.delete('/participants/addresses/' + id).then(function (response) {
                    $scope.getParticipantAddresses();
                    toaster.pop({
                        type: 'success',
                        body: 'Participant address deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //upload participant's address documents
    $scope.addressDoc = {};
    $scope.uploadAddressDocument = function (form, prntAddrForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/residential',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.addressDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.addressDoc = {};
                prntAddrForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getAddrDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload address document
    $scope.showAttachment = false;
    $scope.cancelAddrDocUpload = function(){
        $scope.addressDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's address documents
    $scope.addrDocs = [];
    $scope.getAddrDocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/residential').success(function (res) {
            $scope.addrDocs = res;
        });
    }

    //download participant's address document by id
    $scope.downloadAddrDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's address document by id
    $scope.deleteAddrDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAddrDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

}

function participantEducationCtrl($state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, $rootScope, Upload, $controller) {

    $controller('documentCtrl', {$scope: $scope});

    $scope.participantID;

    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.editEdu = false;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    //lookup values
    $scope.states = [];

    LookupService.getAllStates().then(function (res) {
        $scope.states = res.data;
    });


    $scope.clearOtherCert=function(){
        $scope.education.diplomaOrCertificationOthers='';
    }

    $scope.educations = [];
    //get all education details for participant
    $scope.getParticipantEducations = function () {
        $http.get('/participants/educations/' + $scope.participantID).then(function (res) {
            if (res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.educations = res.data.educations;
            }
        }, function (err) {
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getParticipantEducations();

    $scope.education = {};
    //add participant education details
    $scope.addEducation = function (addEducationForm, prntEduForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (addEducationForm.$valid) {
            $http.post('/' + $scope.participantID + '/participants/education', $scope.education).then(function (data) {
                $scope.getParticipantEducations();
                $scope.education = {};
                toaster.pop({
                    type: 'success',
                    body: 'Participant education added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEduForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //get participant education by id
    $scope.getEducationByID = function (id) {
        $http.get('/participants/education/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.education = response.educations[0];
                $scope.education.startDate = $filter('date')($scope.education.startDate, 'MM-dd-yyyy');
                $scope.education.endDate = $filter('date')($scope.education.endDate, 'MM-dd-yyyy');
                $scope.editEdu = true;
            }
        });
    };

    //cancel education update
    $scope.cancelUpdate = function (form) {
        $scope.editEdu = false;
        $scope.education = {};
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //update participant education
    $scope.updateEducation = function (form, prntEduForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/participants/education', $scope.education).then(function (response) {
                    $scope.getParticipantEducations();
                    $scope.education = {};
                    $scope.editEdu = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Participant education updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    prntEduForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete participant education details
    $scope.deleteEducation = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant education?", function (data) {
            if(data){
                $http.delete('/participants/education/' + id).then(function (response) {
                    $scope.getParticipantEducations();
                    toaster.pop({
                        type: 'success',
                        body: 'Participant education deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //upload participant's Education documents
    $scope.eduDoc = {};
    $scope.uploadEduDocument = function (form, prntEduForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/education',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.eduDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.eduDoc = {};
                prntEduForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getEduDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload education document
    $scope.showAttachment = false;
    $scope.cancelEduDocUpload = function(){
        $scope.eduDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's education documents
    $scope.eduDocs = [];
    $scope.getEduDocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/education').success(function (res) {
            $scope.eduDocs = res;
        });
    }

    //download participant's education document by id
    $scope.downloadEduDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's education document by id
    $scope.deleteEduDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getEduDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }
}

function participantEmploymentCtrl($state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, $rootScope,Upload) {

    $scope.participantID;

    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewEmp = false;
        $scope.editEmp = false;
        $scope.addEmp = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    $scope.phoneNums = [{phone: '', type: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phone){
                    if($scope.phoneNumSetting()){
                        $scope.phoneNums.push({phone: '', type: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            console.log('Please select correct phone num');
        }
    };

    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phone: '', type: ''});
        }
    };

    $scope.phoneNumSetting = function () {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.type){
                if(phone.type == 'primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            $scope.phoneNums[$scope.phoneNums.length -1].type = '';
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    //lookup values
    $scope.states = [];
    LookupService.getAllStates().then(function (res) {
        $scope.states = res.data;
    });

    $scope.employmenttypes = [];
    LookupService.getAllEmploymentTypes().then(function (res) {
        $scope.employmenttypes = res.data;
    });

    $scope.employers = [];
    LookupService.getAllEmployers().then(function (res) {
        $scope.employers = res.data;
    });

    $scope.jobcodes = [];
    LookupService.getAllJobCodes().then(function (res) {
        $scope.jobcodes = res.data;
    });

    $scope.clearNewJob = function () {
        $scope.employment.newjob = {};
    };

    $scope.employments = [];
    //get all employment details for participant
    $scope.getParticipantEmployments = function () {
        $http.get('/participants/employments/' + $scope.participantID).then(function (res) {
            if (res.data.message != "ID_NOT_FOUND") {
                $scope.firstname = res.data.firstname;
                $scope.lastname = res.data.lastname;
                $scope.participantName = res.data.firstname + " " + res.data.lastname;
                $scope.employments = res.data.employments;
            }
        }, function (err) {
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getParticipantEmployments();

    $scope.clearTermination=function(){
        $scope.employment.termination = '';
        $scope.employment.leavingreason = '';
    };

    $scope.calcEmpDuration = function(start, end){
        var end = new Date(end);
        var start = new Date(start);
        if(end >= start) {
            var year = end.getFullYear();
            var month = end.getMonth() + 1;
            var day = end.getDate();
            var yy = start.getFullYear();
            var mm = start.getMonth() + 1;
            var dd = start.getDate();
            var years, months;
            // months
            months = month - mm;
            if (day < dd) {
                months = months - 1;
            }
            // years
            years = year - yy;
            if (month * 100 + day < mm * 100 + dd) {
                years = years - 1;
                months = months + 12;
            }
            var duration = years+" Year(s) "+months+" month(s)";
            $scope.employment.empDuration = duration;
        } else {
            $scope.employment.empDuration = '';
        }
    };

    $scope.employment = {};
    $scope.employment.newjob = {};
    $scope.employment.empDuration = '';
    //add participant employment details
    $scope.addEmployment = function (form, prntEmpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.employment.isEmployed == 'Yes') {
                $scope.employment.termination = '';
                $scope.employment.leavingreason = '';
            }
            $http.post('/' + $scope.participantID + '/participants/employments', $scope.employment).then(function (data) {
                $scope.employment = {};
                $scope.employment.newjob = {};
                $scope.getParticipantEmployments();
                toaster.pop({
                    type: 'success',
                    body: 'Participant employment added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEmpForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //get Employment by EmploymentID
    $scope.getEmploymentByID = function (id) {
        $http.get('/participants/employment/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.employment = response.employments[0];
                $scope.employment.startdate = $filter('date')($scope.employment.startdate, 'MM-dd-yyyy');
                $scope.employment.enddate = $filter('date')($scope.employment.enddate, 'MM-dd-yyyy');
                if((!$scope.employment.empDuration) || ($scope.employment.empDuration == '')){
                    $scope.calcEmpDuration($scope.employment.startdate,$scope.employment.enddate);
                }
                $scope.editEmp = true;
            }
        });
    };

    //cancel employment update
    $scope.cancelUpdate = function(form){
        $scope.employment = {};
        $scope.employment.newjob = {};
        $scope.editEmp = false;
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    };

    //cancel employment view
    $scope.cancelView = function(){
        $scope.viewEmp = false;
        $scope.editEmp = false;
        $scope.addEmp = true;
    }

    $scope.employmentview = {};
    $scope.viewEmployment = function (id) {
        $http.get('/participants/employment/info/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.employmentview = response.employments[0];
                $scope.employmentview.startdate = $filter('date')($scope.employmentview.startdate, 'MM-dd-yyyy');
                $scope.employmentview.enddate = $filter('date')($scope.employmentview.enddate, 'MM-dd-yyyy');

                $scope.viewEmp = true;
                $scope.editEmp = false;
                $scope.addEmp = false;
            }
        });
    };

    $scope.updateEmployment = function (form, prntEmpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/participants/employment', $scope.employment).then(function (response) {
                $scope.employment = {};
                $scope.employment.newjob = {};
                $scope.editEmp = false;
                $scope.getParticipantEmployments();
                toaster.pop({
                    type: 'success',
                    body: 'Participant employment updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                prntEmpForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete participant employment
    $scope.deleteEmployment = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant employment?", function (data) {
            if (data) {
                $http.delete('/participants/employment/' + id)
                    .then(function (response) {
                        $scope.getParticipantEmployments();
                        toaster.pop({
                            type: 'success',
                            body: 'Participant employment deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
            }
        });
    };

    //upload participant's employment documents
    $scope.employmentDoc = {};
    $scope.uploadEmpDocument = function (form, prntEmpForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/employment',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.employmentDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.employmentDoc = {};
                prntEmpForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getEmpDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload employment document
    $scope.showAttachment = false;
    $scope.cancelEmpDocUpload = function(){
        $scope.employmentDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's employment documents
    $scope.empDocs = [];
    $scope.getEmpDocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/employment').success(function (res) {
            $scope.empDocs = res;
        });
    }

    $scope.downloadEmpDoc=function(docId){
        window.open('/participants/document/'+docId);
    }

    //delete participant's employment document by id
    $scope.deleteEmpDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getEmpDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }
}

function participantHealthCtrl($state, $stateParams, $scope, $http, toaster, LookupService, ConfirmOnDelete, $filter, $rootScope, Upload) {

    $scope.participantID;

    $scope.drugOfChoiceList = ['Prescription Drugs','Hallucinogens','Cannabinoids','Anabolic Steroids','Opioids and Morphine Derivatives','Depressants',
        'Inhalants','Stimulants'];

    function init() {
        $scope.participantID = $stateParams.participantID;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();

    /* ----------------- Participant Physical Health - Chronic Illness changes - start ---------------------- */

    $scope.chronicIllnesses = [];
    //get all chronic illnessess by participant id
    $scope.getAllChronicIllnessess = function () {
        $http.get('/participants/chronicillnesses/' + $scope.participantID).then(function (res) {
            $scope.participantName = res.data.firstname+' '+res.data.lastname;
            $scope.chronicIllnesses = res.data.chronicillnesses;
        },function (err) {
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    //$scope.getAllChronicIllnessess();

    //Clear chronic illness fields -- Start
    $scope.clearReceivingTx=function(){
        $scope.chronicillness.typeOfTreatment = '';
        $scope.chronicillness.treatmentFacility = '';
        $scope.chronicillness.location = '';
        $scope.chronicillness.contact = '';
        $scope.chronicillness.treatmentDuration = '';
        /*$scope.chronicillness.isAssessment = '';
        $scope.chronicillness.assessment = '';*/
    };

    $scope.clearPrescribedMedications=function(){
            $scope.chronicillness.prescribedMedicationType = '';
            $scope.chronicillness.prescribedDosage = '';
    };

    /*$scope.clearAssessment=function(){
        $scope.chronicillness.assessment = '';
    };*/

    $scope.medicalEquipmentClear=function(section){
        if(section=='physical'){
            $scope.physicaldisability.medicalEquipments = [];
            $scope.physicaldisability.medicalEquipmentsOther='';
            $scope.physicaldisability.medicalEquipmentMobility=false;
            $scope.physicaldisability.medicalEquipmentBrace=false;
            $scope.physicaldisability.medicalEquipmentCommunication=false;
            $scope.physicaldisability.medicalEquipmentProsthetic=false;
            $scope.physicaldisability.medicalEquipmentPhysical=false;
            $scope.physicaldisability.medicalEquipmentOther=false;
        }else if(section=='chronic'){
            $scope.chronicillness.medicalEquipments = [];
            $scope.chronicillness.medicalEquipmentsOther='';
            $scope.chronicillness.medicalEquipmentMobility=false;
            $scope.chronicillness.medicalEquipmentBrace=false;
            $scope.chronicillness.medicalEquipmentCommunication=false;
            $scope.chronicillness.medicalEquipmentProsthetic=false;
            $scope.chronicillness.medicalEquipmentPhysical=false;
            $scope.chronicillness.medicalEquipmentOther=false;
        }
    };

    $scope.clearCIScreening = function () {
        $scope.chronicillness.ciScreening = '';
    };
    //Clear chronic illness fields -- End

    $scope.addOrRemoveChronicMedicalEquipment = function (equipment) {
        var idx = $scope.chronicillness.medicalEquipments.indexOf(equipment);
        if (idx > -1) {
            $scope.chronicillness.medicalEquipments.splice(idx, 1);
            if (equipment == 'Other') {
                $scope.chronicillness.medicalEquipmentsOther = '';
            }
        } else {
            $scope.chronicillness.medicalEquipments.push(equipment);
        }
    };

    $scope.chronicillness = {};
    $scope.chronicillness.medicalEquipments = [];
    //add participant chronic illness details
    $scope.addChronicIllness = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {

            $http.post('/' + $scope.participantID + '/participants/chronicillness', $scope.chronicillness).then(function (data) {
                $scope.CancelCI();
                toaster.pop({
                    type: 'success',
                    body: 'Chronic illness added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllChronicIllnessess();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Chronic illness not added to this participant',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //get chronic illness  by chronicIllnessID
    $scope.getChronicIllnessByID = function (id, mode) {
        $http.get('/participants/chronicillness/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.chronicillness = {};
                $scope.editCI = false;
                $scope.viewCI = false;
            } else {
                $scope.chronicillness = response;
                if($scope.chronicillness.medicalEquipments.indexOf('Mobility Device (cane, walker, wheelchair, grab bars, handicap access)') > -1){
                    $scope.chronicillness.medicalEquipmentMobility=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Brace and Stabilization Device (knee or leg brace, arm brace, back and neck, ankle, etc.)') > -1){
                    $scope.chronicillness.medicalEquipmentBrace=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Communication Device (telecommunication devices, hearing aid, braile)') > -1){
                    $scope.chronicillness.medicalEquipmentCommunication=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Prosthetic Device (dentures, etc.)') > -1){
                    $scope.chronicillness.medicalEquipmentProsthetic=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Physical Health (Oxygen Equipment, Incontinence Supplies, Ostomy/Colostomy bag, etc.)') > -1){
                    $scope.chronicillness.medicalEquipmentPhysical=true;
                }
                if($scope.chronicillness.medicalEquipments.indexOf('Other') > -1){
                    $scope.chronicillness.medicalEquipmentOther=true;
                }
                if(mode == 'view'){
                    $scope.editCI = false;
                    $scope.viewCI = true;
                } else if (mode == 'edit'){
                    $scope.editCI = true;
                    $scope.viewCI = false;
                }
            }
        });
    };

    //cancel chronic illness view or update mode
    $scope.CancelCI = function () {
        $scope.viewCI = false;
        $scope.editCI = false;
        $scope.chronicillness = {};
        $scope.$broadcast('show-errors-reset');
    };

    //update a chronic illness of Participant
    $scope.updateChronicIllness = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {

            $http.put('/participants/chronicillness', $scope.chronicillness).then(function (response) {
                toaster.pop({
                    type: 'success',
                    body: 'Chronic illness updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.CancelCI();
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllChronicIllnessess();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete a Chronic Illness of Participant
    $scope.deleteChronicIllness = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete chronic illness?", function (data) {
            if(data){
                $http.delete('/participants/chronicillness/' + id).then(function (response) {
                    $scope.getAllChronicIllnessess();
                    toaster.pop({
                        type: 'success',
                        body: 'Chronic illness deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Chronic illness deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //upload participant's Chronic illness documents
    $scope.ciDoc = {};
    $scope.uploadCIDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/chronicillness',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.ciDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.ciDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getCIDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload Chronic illness document
    $scope.showAttachmentCI = false;
    $scope.cancelCIDocUpload = function(){
        $scope.ciDoc = {};
        $scope.showAttachmentCI = !$scope.showAttachmentCI;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's Chronic illness documents
    $scope.ciDocs = [];
    $scope.getCIDocs = function () {
        $scope.showAttachmentCI = true;
        $http.get($rootScope.participantID + '/participants/document/chronicillness').success(function (res) {
            $scope.ciDocs = res;
        });
    }

    //download participant's Chronic illness document by id
    $scope.downloadCIDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Chronic illness document by id
    $scope.deleteCIDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCIDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    //used to reset chronic illness and physical disability attachment forms
    $scope.resetAttachmentForm = function(){
        $scope.showAttachmentCI = false;
        $scope.showAttachmentPD = false;
        $scope.ciDoc = {};
        $scope.pdDoc = {};
    }
    /* ---------------- Participant Physical Health - Chronic Illness changes - end  ----------------------*/

    /* ----------------- Participant Physical Health - physical disabilities changes - start ---------------------- */

    //get all physical disabilities  by participant id
    $scope.getAllPhysicalDisabilities = function () {
        $http.get('/participants/physicaldisabilities/' + $scope.participantID).success(function (response) {
            $scope.physicaldisabilities = response;
        });
    };
    //$scope.getAllPhysicalDisabilities();

    //Clear populated fields in physical disablities --- Start
    $scope.clearPhyReceivingTx = function () {
        $scope.physicaldisability.typeOfTreatment = '';
        $scope.physicaldisability.treatmentFacility = '';
        $scope.physicaldisability.location = '';
        $scope.physicaldisability.contact = '';
        $scope.physicaldisability.treatmentDuration = '';
        /*$scope.physicaldisability.isAssessment = '';
        $scope.physicaldisability.assessment = '';*/
    };
    $scope.clearPhyPrescribedMed=function(){
        $scope.physicaldisability.prescribedMedicationType = '';
        $scope.physicaldisability.prescribedDosage = '';
    };
    /*$scope.clearPhyAssessment=function(){
        $scope.physicaldisability.assessment = '';
    };*/
    $scope.clearPDScreening = function () {
        $scope.physicaldisability.pdScreening = '';
    };
    //Clear populated fields in physical disablities --- End

    $scope.addOrRemovePhysicalMedicalEquipment=function(equipment){
        var idx = $scope.physicaldisability.medicalEquipments.indexOf(equipment);
        if (idx > -1) {
            $scope.physicaldisability.medicalEquipments.splice(idx, 1);
            if (equipment == 'Other') {
                $scope.physicaldisability.medicalEquipmentsOther = '';
            }
        }
        else {
            $scope.physicaldisability.medicalEquipments.push(equipment);
        }
    };

    $scope.physicaldisability = {};
    $scope.physicaldisability.medicalEquipments=[];
    //add physical disability to participant
    $scope.addPhysicalDisablility = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {

            $http.post('/' + $scope.participantID + '/participants/physicaldisability', $scope.physicaldisability).then(function (data) {
                $scope.cancelPD();
                toaster.pop({
                    type: 'success',
                    body: 'Physical disability added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllPhysicalDisabilities();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //get chronic illness  by chronicIllnessID
    $scope.getPhysicalDisabilityByID = function (id, mode) {
        $http.get('/participants/physicaldisability/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.physicaldisability = {};
                $scope.editPD = false;
                $scope.viewPD = false;
            } else {
                $scope.physicaldisability = response;
                if($scope.physicaldisability.medicalEquipments.indexOf('Mobility Device (cane, walker, wheelchair, grab bars, handicap access)') > -1){
                    $scope.physicaldisability.medicalEquipmentMobility=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Brace and Stabilization Device (knee or leg brace, arm brace, back and neck, ankle, etc.)') > -1){
                    $scope.physicaldisability.medicalEquipmentBrace=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Communication Device (telecommunication devices, hearing aid, braile)') > -1){
                    $scope.physicaldisability.medicalEquipmentCommunication=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Prosthetic Device (dentures, etc.)') > -1){
                    $scope.physicaldisability.medicalEquipmentProsthetic=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Physical Health (Oxygen Equipment, Incontinence Supplies, Ostomy/Colostomy bag, etc.)') > -1){
                    $scope.physicaldisability.medicalEquipmentPhysical=true;
                }
                if($scope.physicaldisability.medicalEquipments.indexOf('Other') > -1){
                    $scope.physicaldisability.medicalEquipmentOther=true;
                }
                if (mode == 'view') {
                    $scope.editPD = false;
                    $scope.viewPD = true;
                } else if (mode == 'edit') {
                    $scope.editPD = true;
                    $scope.viewPD = false;
                }
            }
        });
    };

    //cancel physical disability view or update mode
    $scope.cancelPD = function () {
        $scope.physicaldisability = {};
        $scope.editPD = false;
        $scope.viewPD = false;
        $scope.$broadcast('show-errors-reset');
    };

    //update a Physical Disability of Participant
    $scope.updatePhysicalDisability = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {

            $http.put('/participants/physicaldisability', $scope.physicaldisability).then(function (response) {
                $scope.cancelPD();
                toaster.pop({
                    type: 'success',
                    body: 'Physical disability updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllPhysicalDisabilities();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
            }, function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete a Physical Disability of Participant
    $scope.deletePhysicalDisability = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant physical disability?", function (data) {
            if(data){
                $http.delete('/participants/physicaldisability/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Physical disability deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllPhysicalDisabilities();
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Physical disability deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //upload participant's Physical Disability documents
    $scope.pdDoc = {};
    $scope.uploadPDDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/physicaldisability',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.pdDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.pdDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getPDDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload Physical Disability document
    $scope.showAttachmentPD = false;
    $scope.cancelPDDocUpload = function(){
        $scope.pdDoc = {};
        $scope.showAttachmentPD = !$scope.showAttachmentPD;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's physicaldisability documents
    $scope.pdDocs = [];
    $scope.getPDDocs = function () {
        $scope.showAttachmentPD = true;
        $http.get($rootScope.participantID + '/participants/document/physicaldisability').success(function (res) {
            $scope.pdDocs = res;
        });
    }

    //download participant's physicaldisability document by id
    $scope.downloadPDDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's physicaldisability document by id
    $scope.deletePDDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getPDDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    /* ---------------- Participant Physical Health - physical disabilities changes - end  ----------------------*/


    /* ----------------- Participatn Mental Health changes - start ---------------------- */


    $scope.mentalhealths = [];
    //get all Mental Health
    $scope.getAllParticipantMentalHealth = function () {
        $http.get('/participants/mentalhealths/' + $scope.participantID).success(function (res) {
            $scope.participantName = res.firstname+' '+res.lastname;
            $scope.mentalhealths = res.mentalhealths;
        });
        //reset attachment form
        $scope.showAttachmentMH = false;
        $scope.mhDoc = {};
    };

    //Clear populated fields in Menatl health --- Start
    $scope.clearMentalHistory=function(){
        $scope.mentalhealth.mentalHealthHistory = '';
    };
    $scope.clearMentalHosp=function(){
        $scope.mentalhealth.hospitalized = '';
    };
    $scope.clearMentalFamilyHistory=function(){
        $scope.mentalhealth.familyHistory = '';
    };
    $scope.clearMentalReceivingTx=function(){
        $scope.mentalhealth.treatmentDuration = '';
        $scope.mentalhealth.typeOfTreatment = '';
        $scope.mentalhealth.treatmentFacility = '';
        $scope.mentalhealth.location = '';
        $scope.mentalhealth.contact = '';
    };
    $scope.clearMentalPrescribedMed=function(){
        $scope.mentalhealth.prescribedMedicationType = '';
        $scope.mentalhealth.prescribedDosage = '';
    };
    $scope.clearMentalExistDisorder=function(){
        $scope.mentalhealth.coexistingDisorders = '';
    };
    $scope.clearCriminalOffense=function(){
        $scope.mentalhealth.criminalOffense = '';
    };
    $scope.clearMentalScreening=function(){
        $scope.mentalhealth.screening = '';
    };

    $scope.clearSubSuicidalIdeation = function () {
        $scope.mentalhealth.hasPastSuicideAttempts = '';
        $scope.clearSubSuicideAttempts();
    };

    $scope.clearSubSuicideAttempts = function() {
        $scope.mentalhealth.pastSuicideAttemptsCount = '';
        $scope.mentalhealth.lastSuicideAttemptDate = '';
        $scope.mentalhealth.previousAttemptsMethods = '';
        $scope.mentalhealth.isFurtherAssmtNeeded = '';
    };

    $scope.clearSubHomicidalIdeation = function () {
        $scope.mentalhealth.hasCurrentHomicidalIdeation = '';
        $scope.mentalhealth.isFurtherAssmtOrDutyWarnNeeded = '';
    };

    //Clear populated fields in Menatl health --- End

    $scope.mentalhealth = {};
    $scope.addMentalHealth = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {

            $http.post('/' + $scope.participantID + '/participants/mentalhealth', $scope.mentalhealth).then(function (data) {
                toaster.pop({
                    type: 'success',
                    body: 'Participant mental health added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.mentalhealth = {};
                $scope.cancelMH();
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllParticipantMentalHealth();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //get Mental Health by ID
    $scope.getMentalHealthByID = function (id, mode) {
        $http.get('/participants/mentalhealth/' + id).success(function (response) {
            if (response.message == "ID_NOT_FOUND") {
                $scope.mentalhealth = {};
                $scope.cancelMH();
            } else {
                $scope.mentalhealth = response;
                if (mode == 'view') {
                    $scope.editMH = false;
                    $scope.viewMH = true;
                } else if (mode == 'edit') {
                    $scope.editMH = true;
                    $scope.viewMH = false;
                }
                $scope.mentalhealth.lastSuicideAttemptDate = $filter('date')($scope.mentalhealth.lastSuicideAttemptDate,"MM-dd-yyyy");
                $scope.mentalhealth.lastSelfInflictedInjuryDate = $filter('date')($scope.mentalhealth.lastSelfInflictedInjuryDate,"MM-dd-yyyy");
            }
        });
    };

    //cancel mental health view or update
    $scope.cancelMH = function () {
        $scope.mentalhealth = {};
        $scope.editMH = false;
        $scope.viewMH = false;
        $scope.$broadcast('show-errors-reset');
    };

    //update a Mental Health of Participant
    $scope.updateMentalHealth = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {

            $http.put('/participants/mentalhealth', $scope.mentalhealth).then(function (response) {
                $scope.cancelMH();
                toaster.pop({
                    type: 'success',
                    body: 'Participant mental health updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                if(referral){
                    $state.go("assessments.new_referral");
                } else {
                    $scope.getAllParticipantMentalHealth();
                }
                form.$setPristine();
                form.$$parentForm.$setPristine();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //delete a Mental Health of Participant
    $scope.deleteMentalHealth = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete mental health?",function (data) {
            if(data){
                $http.delete('/participants/mentalhealth/' + id).then(function (response) {
                    $scope.getAllParticipantMentalHealth();
                    toaster.pop({
                        type: 'success',
                        body: 'Participant mental health deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred Mental health deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    //upload participant's Mental Health documents
    $scope.mhDoc = {};
    $scope.uploadMHDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/mentalhealth',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.mhDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.mhDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getMHDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload Mental Health document
    $scope.showAttachmentMH = false;
    $scope.cancelMHDocUpload = function(){
        $scope.mhDoc = {};
        $scope.showAttachmentMH = !$scope.showAttachmentMH;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's Mental Health documents
    $scope.mhDocs = [];
    $scope.getMHDocs = function () {
        $scope.showAttachmentMH = true;
        $http.get($rootScope.participantID + '/participants/document/mentalhealth').success(function (res) {
            $scope.mhDocs = res;
        });
    }

    //download participant's Mental Health document by id
    $scope.downloadMHDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Mental Health document by id
    $scope.deleteMHDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getMHDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    /* ---------------- Participant Mental Health changes - end  ----------------------*/

    /* ---------------- Participatn Substance Abuse - Start  ----------------------*/

    $scope.substanceabuses = [];
    //get all Substance Abuse
    $scope.getAllParticipantSubstanceAbuse = function () {
        $http.get('/participants/substanceabuses/' + $scope.participantID).success(function (res) {
            $scope.participantName = res.firstname+' '+res.lastname;
            $scope.substanceabuses = res.substanceabuses;
        });
        //reset attachment form
        $scope.showAttachment = false;
        $scope.saDoc = {};
    };

    $scope.substanceabuse={};
    $scope.substanceabuse.previousDependence = [];

    //Clear populated fields of Substance Abuse --- Start
    $scope.clearSubReceivedTx=function(){
        $scope.substanceabuse.receivedTreatmentInfo = '';
    };
    $scope.clearSubFamilyDepend=function(){
        $scope.substanceabuse.familyDependenceInfo = '';
    };
    $scope.clearSubCurrentDepend=function(){
        $scope.substanceabuse.currentDependenceInfo = '';
    };
    $scope.clearSubReceivingTx=function(){
        $scope.substanceabuse.treatmentType = '';
        $scope.substanceabuse.treatmentFacility = '';
        $scope.substanceabuse.treatmentLocation = '';
        $scope.substanceabuse.treatmentContact = '';
        $scope.substanceabuse.treatmentDuration = '';
    };
    $scope.clearSubCriminalHistory=function(){
        $scope.substanceabuse.criminalHistoryInfo = '';
    };
    $scope.clearSAScreening = function () {
        $scope.substanceabuse.saScreening = '';
    };
    $scope.clearDsmvDepdnceCode = function () {
        $scope.substanceabuse.dsmvDepdnceCode = '';
    };
    //Clear populated fields of Substance Abuse --- End

    $scope.addOrRemovePrevDepend = function (val) {
        var index = $scope.substanceabuse.previousDependence.indexOf(val);
        if(index < 0){
            $scope.substanceabuse.previousDependence.push(val);
        }else{
            $scope.substanceabuse.previousDependence.splice(index, 1);
        }
        if($scope.substanceabuse.previousDependence.indexOf('Substance') == -1 && $scope.substanceabuse.previousDependence.indexOf('Alcohol') == -1){
            $scope.substanceabuse.drugOfChoice = '';
            $scope.substanceabuse.frequencyOfUsePerWeek = '';
        } else if($scope.substanceabuse.previousDependence.indexOf('Substance') == -1 ){
            $scope.substanceabuse.drugOfChoice = '';
        }
    };

    $scope.clearSubIsRelapsed = function () {
        $scope.substanceabuse.recentReturnDate = '';
        $scope.substanceabuse.returnReason = '';
    };

    $scope.clearOutpatientTrtmt = function () {
        if($scope.substanceabuse.hasOPTreatment === 'No'){
            $scope.substanceabuse.opAdmissionsCount = '';
            $scope.substanceabuse.opCompletedCount = '';
            $scope.substanceabuse.opProgramsAttended = '';
        }
    };
    $scope.clearInpatientTrtmt = function () {
        if($scope.substanceabuse.hasIPTreatment === 'No'){
            $scope.substanceabuse.ipAdmissionsCount = '';
            $scope.substanceabuse.ipCompletedCount = '';
            $scope.substanceabuse.ipProgramsAttended = '';
        }
    };

    //Function to validate atleast one field is valid
    $scope.isValidSubstanceUse = function () {
        $scope.isAnyOneValid  = false;
        angular.forEach($scope.substanceabuse, function(value, key) {
            if(key === 'previousDependence'){
                if(value.length > 0){
                    $scope.isAnyOneValid = true;
                }
            } else {
                if(value){
                    $scope.isAnyOneValid = true;
                }
            }
        });
        return $scope.isAnyOneValid;
    };

    $scope.addSubstanceAbuse = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.isValidSubstance = $scope.isValidSubstanceUse();
            if($scope.isValidSubstance){
                $http.post('/' + $scope.participantID + '/participants/substanceabuse', $scope.substanceabuse).then(function (data) {
                    $scope.cancelSA();
                    toaster.pop({
                        type: 'success',
                        body: 'Participant substance abuse added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if(referral){
                        $state.go("assessments.new_referral");
                    } else {
                        $scope.getAllParticipantSubstanceAbuse();
                    }
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to add substance abuse.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Please fill atleast one field.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }

        }
    };

    //update a substance abuse of Participant
    $scope.updateSubstanceAbuse = function (form, referral) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.isValidSubstanceEdit = $scope.isValidSubstanceUse();
            if($scope.isValidSubstanceEdit){
                $http.put('/participants/substanceabuse', $scope.substanceabuse).then(function (response) {
                    $scope.cancelSA();
                    toaster.pop({
                        type: 'success',
                        body: 'Participant substance abuse updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if (referral) {
                        $state.go("assessments.new_referral");
                    } else {
                        $scope.getAllParticipantSubstanceAbuse();
                    }
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Please fill atleast one field.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }
    };

    //get Substance Abuse by ID
    $scope.getSubstanceAbuseByID = function (id, mode) {
        $http.get('/participants/substanceabuse/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.substanceabuse = {};
                $scope.substanceabuse.previousDependence = [];
            }else {
                $scope.substanceabuse = response;
                if (mode == 'view') {
                    $scope.editSA = false;
                    $scope.viewSA = true;
                } else if (mode == 'edit') {
                    $scope.editSA = true;
                    $scope.viewSA = false;
                }
                $scope.substanceabuse.recentReturnDate = $filter('date')($scope.substanceabuse.recentReturnDate,"MM-dd-yyyy");
                $scope.populatePreviousDependence($scope.substanceabuse.previousDependence);
            }
        });
    };

    $scope.populatePreviousDependence = function (previousDependence) {
        var previousDependence = previousDependence;
        if (previousDependence) {
            if(previousDependence.indexOf('Substance') > -1){
                $scope.substanceabuse.prevDependSub = true;
            }
            if(previousDependence.indexOf('Alcohol') > -1){
                $scope.substanceabuse.prevDependAlc = true;
            }
        }
    };

    //cancel substance abuse view or update
    $scope.cancelSA = function () {
        $scope.substanceabuse = {};
        $scope.substanceabuse.previousDependence = [];
        $scope.editSA = false;
        $scope.viewSA = false;
        $scope.$broadcast('show-errors-reset');
    };

    //Delete Substance Abuse of Participant
    $scope.deleteSubstanceAbuse = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete substance abuse?", function (data) {
            if (data) {
                $http.delete('/participants/substanceabuse/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant substance abuse deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantSubstanceAbuse();
                    $scope.cancelSA();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Substance abuse deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    //upload participant's Substance Abuse documents
    $scope.saDoc = {};
    $scope.uploadSADocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/substanceabuse',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.saDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.saDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getSADocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload Substance Abuse document
    $scope.showAttachment = false;
    $scope.cancelSADocUpload = function(){
        $scope.saDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's Substance Abuse documents
    $scope.saDocs = [];
    $scope.getSADocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/substanceabuse').success(function (res) {
            $scope.saDocs = res;
        });
    }

    //download participant's Substance Abuse document by id
    $scope.downloadSADoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Substance Abuse document by id
    $scope.deleteSADoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getSADocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }


    /* ---------------- Participatn Substance Abuse - End  ----------------------*/

}


function participantCriminalJusticeCtrl($state, $stateParams, $scope, $http, $filter, toaster, ConfirmOnDelete, $rootScope,Upload, $controller){

    $controller('documentCtrl', {$scope: $scope});
    $scope.participantID;
    $scope.users = [];
    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewCjh = false;
        $scope.editCjh = false;
        $scope.addCjh = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
        $http.get('/admin/rolesandusers').then(function (res) {
            $scope.users = res.data;
        }, function(err){
            toaster.pop({
                type: 'error',
                body: 'Unable to load users, Please refresh and try again!',
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    init();

    //get all criminal justice details for participant
    $scope.criminalJusticeHistory = [];
    $scope.getParticipantCriminalJustice = function () {
        $http.get('/participants/criminaljustices/' + $scope.participantID).then(function (res) {
            $scope.firstname = res.data.firstname;
            $scope.lastname = res.data.lastname;
            $scope.participantName = res.data.firstname + " " + res.data.lastname;
            $scope.criminalJusticeHistory = res.data.criminaljusticehistory;
        },function (err){
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.criminaljustice={};
    $scope.criminaljustice.addstatus=[];
    $scope.addOrRemoveaddStatus = function (accesskey) {
        var index = $scope.criminaljustice.addstatus.indexOf(accesskey);
        if(index < 0){
            $scope.criminaljustice.addstatus.push(accesskey);
        }else{
            $scope.criminaljustice.addstatus.splice(index, 1);
        }
    };

    $scope.clearSexOffender = function () {
        $scope.criminaljustice.sexOffenderInfo = null;
    };

    $scope.clearCrimeTypeOptions=function(){
        $scope.criminaljustice.againstPersons='';
        $scope.criminaljustice.violent='';
        $scope.criminaljustice.nonviolent='';
        $scope.criminaljustice.againstProperty='';
        $scope.criminaljustice.inchoateCrime='';
        $scope.criminaljustice.statutoryCrime='';
    };

    $scope.clearViolentOptions=function(){
        $scope.criminaljustice.violent='';
        $scope.criminaljustice.nonviolent='';
    };
    $scope.clearSentence=function(){
        $scope.criminaljustice.sentence='';
        $scope.criminaljustice.courtDates = [];
        $scope.courtDates = [''];
        $scope.clearSentenceDetails();
    };
    $scope.clearSentenceDetails=function(){
        $scope.criminaljustice.assignedFacility='';
        $scope.criminaljustice.facilityduration='';
        $scope.criminaljustice.incarcerationdate='';
        $scope.criminaljustice.esmtReleaseDate='';
        $scope.criminaljustice.probationOfficer={};
        $scope.criminaljustice.supervision ='';
        $scope.criminaljustice.supervisionlevel = '';
        $scope.criminaljustice.probationduration='';
        $scope.criminaljustice.probationdate='';
        $scope.criminaljustice.endOfPrbOrPrlDate='';
        $scope.criminaljustice.specificConditions='';
        $scope.criminaljustice.defermentPeriod='';
        $scope.criminaljustice.programDetails='';
    };

    $scope.clearcddate=function(){
        $scope.criminaljustice.cddate='';
        $scope.crimevalidation = false;
        $scope.clearSentence();
    }

    $scope.courtDates = [''];

    $scope.addCourtDate = function() {
        var newItemNo = $scope.courtDates.length+1;
        $scope.courtDates.push('');
    };

    $scope.removeCourtDate = function() {
        var lastItem = $scope.courtDates.length-1;
        $scope.courtDates.splice(lastItem);
    };

    $scope.clearSupervisionLevel = function () {
        $scope.criminaljustice.supervisionlevel = '';
    };

    $scope.clearSupervisionLevelEdit = function () {
        $scope.criminaljusticeedit.supervisionlevel = '';
    };

    $scope.addCriminalJusticeHistory = function (form, prntCriJusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.criminaljustice.courtDates = $scope.courtDates;
            $http.post('/' + $scope.participantID + '/participants/criminaljustice', $scope.criminaljustice).then(function (data) {
                $scope.criminaljustice = {};
                $scope.criminaljustice.addstatus = [];
                $scope.criminaljustice.courtDates = [];
                $scope.courtDates = [''];
                toaster.pop({
                    type: 'success',
                    body: 'Participant Criminal Justice History added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.$broadcast('show-errors-reset');
                prntCriJusForm.$setPristine();
                $scope.getParticipantCriminalJustice();
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    // edit Criminal Justice History detials
    $scope.getCriminalJusticeByID = function (id) {
        $scope.criminaljusticeedit={};
        $http.get('/participants/criminaljustice/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.editCjh = true;
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.criminaljustice = response.criminaljusticehistory[0];
                $scope.criminaljustice.offensedate = $filter('date')($scope.criminaljustice.offensedate,"MM-dd-yyyy");
                $scope.criminaljustice.cddate = $filter('date')($scope.criminaljustice.cddate,"MM-dd-yyyy");
                $scope.criminaljustice.incarcerationdate = $filter('date')($scope.criminaljustice.incarcerationdate,"MM-dd-yyyy");
                $scope.criminaljustice.esmtReleaseDate = $filter('date')($scope.criminaljustice.esmtReleaseDate,"MM-dd-yyyy");
                $scope.criminaljustice.probationdate = $filter('date')($scope.criminaljustice.probationdate,"MM-dd-yyyy");
                $scope.criminaljustice.endOfPrbOrPrlDate = $filter('date')($scope.criminaljustice.endOfPrbOrPrlDate,"MM-dd-yyyy");
                if($scope.criminaljustice.probationOfficer && $scope.criminaljustice.probationOfficer.userID && $scope.criminaljustice.probationOfficer.roleID) {
                    $scope.criminaljustice.probationOfficer = {"_id":response._id,"lastName":$scope.criminaljustice.probationOfficer.userID.lastName,"firstName":$scope.criminaljustice.probationOfficer.userID.firstName,"userID":$scope.criminaljustice.probationOfficer.userID._id,"role":$scope.criminaljustice.probationOfficer.roleID.roleName,"roleID":$scope.criminaljustice.probationOfficer.roleID._id};
                }
                var addstatus = $scope.criminaljustice.addstatus;

                if (addstatus) {
                    if(addstatus.indexOf('Habitual') > -1){
                        $scope.criminaljustice.habitual = true;
                    }
                    if(addstatus.indexOf('Juvenile') > -1){
                        $scope.criminaljustice.juvenile = true;
                    }
                    if(addstatus.indexOf('Sex Offender') > -1){
                        $scope.criminaljustice.sexOffender = true;
                    }
                    if(addstatus.indexOf('Drug Offender') > -1){
                        $scope.criminaljustice.drugOffender = true;
                    }
                }
                if(_.isEmpty($scope.criminaljustice.courtDates)){
                    $scope.courtDates = [];
                }else{
                    $scope.courtDates = [];
                    _.forEach($scope.criminaljustice.courtDates, function (courtDate) {
                        courtDate = $filter('date')(courtDate, 'MM-dd-yyyy');
                        $scope.courtDates.push(courtDate);
                    })
                }
            }
        });
    };

    $scope.viewCriminalJusticeHistory = function (id) {
        $http.get('/participants/criminaljustice/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.criminaljusticeview = response.criminaljusticehistory[0];
                $scope.criminaljusticeview.offensedate = $filter('date')($scope.criminaljusticeview.offensedate,"MM-dd-yyyy");
                $scope.criminaljusticeview.cddate = $filter('date')($scope.criminaljusticeview.cddate,"MM-dd-yyyy");
                $scope.criminaljusticeview.incarcerationdate = $filter('date')($scope.criminaljusticeview.incarcerationdate,"MM-dd-yyyy");
                $scope.criminaljusticeview.esmtReleaseDate = $filter('date')($scope.criminaljusticeview.esmtReleaseDate,"MM-dd-yyyy");
                $scope.criminaljusticeview.probationdate = $filter('date')($scope.criminaljusticeview.probationdate,"MM-dd-yyyy");
                $scope.criminaljusticeview.endOfPrbOrPrlDate = $filter('date')($scope.criminaljusticeview.endOfPrbOrPrlDate,"MM-dd-yyyy");
                if(_.isEmpty($scope.criminaljusticeview.courtDates)){
                    $scope.courtDates = [];
                }else{
                    $scope.courtDates = [];
                    _.forEach($scope.criminaljusticeview.courtDates, function (courtDate) {
                        courtDate = $filter('date')(courtDate, 'MM-dd-yyyy');
                        $scope.courtDates.push(courtDate);
                    })
                }
                $scope.viewCjh = true;
                $scope.addCjh = false;
            }
        });
    };

    $scope.updateCriminalJusticeHistory = function (form, prntCriJusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.criminaljustice.courtDates = $scope.courtDates;
            $http.put('/participants/criminaljustice', $scope.criminaljustice).then(function (response) {
                toaster.pop({
                    type: 'success',
                    body: 'Participant Criminal Justice History updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });

                $scope.criminaljustice = {};
                $scope.criminaljustice.addstatus = [];
                $scope.courtDates = [''];
                $scope.editCjh = false;
                prntCriJusForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getParticipantCriminalJustice();
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //cancel criminal justice update
    $scope.cancelUpdate = function(form){
        $scope.criminaljustice = {};
        $scope.editCjh = false;
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    }

    //cancel criminal justice view
    $scope.cancelView = function(){
        $scope.viewCjh = false;
        $scope.editCjh = false;
        $scope.addCjh = true;
    }

    // delete participant's Criminal Justice History
    $scope.deleteCriminalJusticeHistory = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant criminal justice history?", function (data) {
            if(data){
                $http.delete('/participants/criminaljustice/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Criminal Justice History deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getParticipantCriminalJustice();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //upload participant's CJH documents
    $scope.cjhDoc = {};
    $scope.uploadCjhDocument = function (form, prntCriJusForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/criminaljustice',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.cjhDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.cjhDoc = {};
                prntCriJusForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getCjhDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload CJH document
    $scope.showAttachment = false;
    $scope.cancelCjhDocUpload = function(){
        $scope.cjhDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's CJH documents
    $scope.cjhDocs = [];
    $scope.getCjhDocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/criminaljustice').success(function (res) {
            $scope.cjhDocs = res;
        });
    }

    //download participant's CJH document by id
    $scope.downloadCjhDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's CJH document by id
    $scope.deleteCjhDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCjhDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }
}

function participantPreReleaseCtrl($state, $stateParams, $scope, $http, $filter, toaster, ConfirmOnDelete, LookupService, $rootScope,Upload, $controller) {

    $controller('documentCtrl', {$scope: $scope});
    $scope.participantID;
    function init() {
        $scope.participantID = $stateParams.participantID;
        $scope.viewPreRelease = false;
        $scope.editPreRelease = false;
        $scope.addPreRelease = true;
        if (!$scope.participantID) {
            $state.go("participants.view_participants");
        }
    }

    init();


    //Phone numbers
    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phoneNum){
                    if($scope.phoneNumSetting(-1)){
                        $scope.phoneNums.push({phoneNum: '', phoneType: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            alert('Invalid data not allowed');
        }
    };
    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phoneNum: '', phoneType: ''});
        }
    };
    $scope.phoneNumSetting = function (index) {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.phoneType){
                if(phone.phoneType == 'Primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            if(index > -1){
                $scope.phoneNums[index].phoneType = '';
            }
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    $scope.state=[];
    LookupService.getAllStates().then(function (res) {
        $scope.state = res.data;
    });

    //get all pre-release contacts for participant
    $scope.prereleasecontacts = [];
    $scope.getParticipantPreReleaseContacts = function () {
        $http.get('/participants/prereleasecontacts/' + $scope.participantID).then(function (res) {
            $scope.firstname = res.data.firstname;
            $scope.lastname = res.data.lastname;
            $scope.participantName = res.data.firstname + " " + res.data.lastname;
            //$scope.prereleasecontacts = res.data.prereleasecontacts;
            if(res.data.prereleasecontacts){
                $scope.prereleasecontacts = [];
                angular.forEach(res.data.prereleasecontacts, function (rs) {
                    $scope.tempPRObj = {
                        _id: rs._id,
                        contactname: rs.contactname,
                        city: rs.city,
                        state: rs.state,
                        zip: rs.zip,
                        relationship: rs.relationship,
                        releaseDate: rs.releaseDate
                    };
                    $scope.pPhone = -1;
                    $scope.sPhone = -1;
                    angular.forEach(rs.phone, function (rsPhone, $index) {
                        /*$scope.pPhone = -1;
                        $scope.sPhone = -1;*/
                        if(rsPhone.phoneType == 'Primary'){
                            $scope.pPhone = $index;
                        } else if(rsPhone.phoneType == 'Secondary'){
                            if($index == 0){
                                $scope.sPhone = $index;
                            }
                        }
                    });

                    if(rs.phone && rs.phone.length > 0){
                        if($scope.pPhone > -1){
                            $scope.tempPRObj.phone = {
                                phoneNum: rs.phone[$scope.pPhone].phoneNum,
                                phoneType: rs.phone[$scope.pPhone].phoneType
                            };
                        } else if((($scope.sPhone== 0) && (rs.phone.length === 1))||($scope.sPhone!==0)){
                            $scope.tempPRObj.phone = {
                                phoneNum: rs.phone[0].phoneNum,
                                phoneType: rs.phone[0].phoneType
                            };
                        } else {
                            $scope.tempPRObj.phone = {
                                phoneNum: rs.phone[1].phoneNum,
                                phoneType: rs.phone[1].phoneType
                            };
                        }
                    }
                    $scope.prereleasecontacts.push($scope.tempPRObj);
                });
            }
        },function (err){
            $scope.participantID = false;
            $rootScope.participantID = false;
            $state.go("participants.view_participants");
            toaster.pop({
                type: 'error',
                body: 'Something went wrong !',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.prereleasecontactsview=[];
    $scope.viewPrereleaseContacts = function(id){
        $http.get('/participants/prereleasecontacts/'+id).then(function (res){
            $scope.prereleasecontactsview=res.data;
            $scope.viewPreRelease = true;
            $scope.addPreRelease = false;
        });
    }

    //Add a new Prerelease Contact details
    $scope.addPrereleaseContact = function (form, prntPreCntForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.prereleasecontact.phone = $scope.phoneNums;
            $http.post('/' + $scope.participantID + '/participants/prereleasecontact', $scope.prereleasecontact).then(function (data) {
                $scope.prereleasecontact = {};
                $scope.prereleasecontact.phone = [];
                $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                toaster.pop({
                    type: 'success',
                    body: 'Participant Pre-Release Home Plan added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.$broadcast('show-errors-reset');
                prntPreCntForm.$setPristine();
                $scope.getParticipantPreReleaseContacts ();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.resetPrereleaseContactForm = function () {
        $scope.prereleasecontact = {};
    }


    // edit participant's prerelease contact detials
    $scope.getPrereleaseContactByID = function (id) {
        $http.get('/participants/prereleasecontact/' + id).success(function (response) {
            if(response.message != "ID_NOT_FOUND") {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.prereleasecontact = response.prereleasecontacts[0];
                //$scope.prereleasecontact._id=response._id;
                $scope.prereleasecontact.releaseDate = $filter('date')($scope.prereleasecontact.releaseDate, 'MM-dd-yyyy');
                $scope.editPreRelease = true;
                //$scope.phoneNums = $scope.prereleasecontact.phone;
                $scope.phoneNums = ($scope.prereleasecontact.phone.length > 0) ? $scope.prereleasecontact.phone : [{
                    phoneNum: '',
                    phoneType: ''
                }];
            }
        });
    };

    // updata participant's prerelease contact detials
    $scope.updatePrereleaseContact = function (form, prntPreCntForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.prereleasecontact.phone = $scope.phoneNums;
            $http.put('/participants/prereleasecontact', $scope.prereleasecontact)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Pre-Release Home Plan updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.editPreRelease = false;
                    $scope.prereleasecontact = {};
                    $scope.prereleasecontact.phone = [];
                    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                    prntPreCntForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                    $scope.getParticipantPreReleaseContacts ();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //cancel criminal justice update
    $scope.cancelUpdate = function(form){
        $scope.prereleasecontact = {};
        $scope.prereleasecontact.phone = [];
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
        $scope.editPreRelease = false;
        form.$setPristine();
        $scope.$broadcast('show-errors-reset');
    }

    //cancel criminal justice view
    $scope.cancelView = function(){
        $scope.viewPreRelease = false;
        $scope.editPreRelease = false;
        $scope.addPreRelease = true;
    }

    // delete participant's prerelease contact detials
    $scope.deletePrereleaseContact = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant prerelease contact?", function (data) {
            if(data){
                $http.delete('/participants/prereleasecontact/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Pre-Release Home Plan deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getParticipantPreReleaseContacts();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //upload participant's Pre-Release documents
    $scope.prDoc = {};
    $scope.uploadPrDocument = function (form, prntPreCntForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID+'/participants/document/prerelease',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.prDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.prDoc = {};
                prntPreCntForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getPrDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //cancel upload Pre-Release document
    $scope.showAttachment = false;
    $scope.cancelPrDocUpload = function(){
        $scope.prDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's Pre-Release documents
    $scope.prDocs = [];
    $scope.getPrDocs = function () {
        $scope.showAttachment = true;
        $http.get($rootScope.participantID + '/participants/document/prerelease').success(function (res) {
            $scope.prDocs = res;
        });
    }

    //download participant's Pre-Release document by id
    $scope.downloadPrDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Pre-Release document by id
    $scope.deletePrDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getPrDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

}

function participantImportCtrl($state, $stateParams, $scope, $http, $filter, toaster, Upload,$window) {

    //Upload Participants
    $scope.importStep="upload_file";
    $scope.uploadFile=[];
    $scope.headerFields=[];
    $scope.importError=false;
    $scope.participantImportBack=function(step){
        $scope.importStep=step;
    }
    $scope.uploadParticipantFile = function (form) {

        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            Upload.upload({
                url: '/participants/upload',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.uploadFile
            }).then(function (resp) {
                if(resp.data.status=='error'){
                    toaster.pop({
                        type:'error',
                        body:resp.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                }else{
                    if(resp.data.map){
                        $scope.map=resp.data.map;
                    }
                    if(resp.data.header.length>0){
                        $scope.headerFields=resp.data.header;
                        $scope.importStep="map_fields";
                    }

                }

            }, function (resp) {
                toaster.pop({
                    type:'error',
                    body:'Something went wrong!',
                    showCloseButton: true,
                    timeout: 2000
                });
            }, function (evt) {
                var progressPercentage = parseInt(100.0 * evt.loaded / evt.total);
                $scope.progress = progressPercentage;
            });

        }
    }
    //Map Participants
    $scope.map={};
    $scope.tableHeader=[];
    $scope.previewRows=[];
    $scope.mapParticipantFile=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $http.post('/participants/uploadmap',$scope.map).then(function(res){
                $scope.participantsSaveStatus=false;
                $scope.tableHeader=res.data.tableHeaders;
                $scope.previewRows=res.data.rows;
                $scope.numbRows=res.data.numbRows;
                $scope.availParticipants=res.data.availParticipants;
                $scope.numbParticipants=res.data.numbParticipants;
                if($scope.numbRows <= $scope.availParticipants){
                    $scope.participantsSaveStatus=true;
                }
                $scope.importStep="preview";

            },function(err){
                toaster.pop({
                    type:'error',
                    body:err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //Reset Map
    $scope.resetMap=function(){
        $scope.map={}
    }

    //Save particiapnts
    $scope.saveParticipantMap=function(){
        $http.post('/participants/uploadsave',{"map":$scope.map}).then(function(res){
            toaster.pop({
                type:res.data.status,
                body:res.data.message,
                showCloseButton: true,
                timeout: 2000
            });
            $scope.importStep="upload_file";
            if(res.data.status=='error'){
                if(res.data.errorfile){
                    $scope.importError=true;
                }
            }
        },function(err){
            toaster.pop({
                type:'error',
                body:err,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }
    $scope.downloadErrorFile=function(){
        $window.open('participants/upload/errfile', '_blank');
    }
}


function programmingCtrl($rootScope, $state, $stateParams, $scope, $compile, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, $http, $filter, toaster, LookupService, $modal, ConfirmOnDelete,ParticipantService,Upload, $controller) {

    $controller('documentCtrl', {$scope: $scope});
    $scope.initiative = {};
    $scope.initiative.ASAMLevels = [];
    $scope.initiatives = {};
    $scope.initiativeedit = {};
    $scope.initiativeedit.ASAMLevels = [];
    $scope.participants = []; //active participants only
    $scope.allParticipants = [];
    $scope.allprograms = {};
    $scope.programList = [];
    $scope.assignments = [];
    $scope.assignment = {};
    $scope.assignmentedit = {};
    $scope.assignmentstatus = {};
    $scope.assessmentfrequency = {};
    $scope.internalprogramnames = [];
    $scope.initiativeview = false;
    $scope.attendanceInitiatives = [];
    $scope.attendances = [];
    $scope.attendance = {};
    /*$scope.caseNotes=[];*/
    /* $scope.assignment = {
     participantList: []
     };*/
    $scope.assign = {};

    $scope.dtOptionsIP = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/inmateprogramparticipants',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Pre-Admit Programs',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });
    $scope.dtColumnsIP = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('program').withTitle('Pre-Admit Service Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('completedAt').withTitle('Facility Completed At').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Dates of Completion').renderWith(function (data) { return $filter('date')(data.dateCompleted, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            var isActive = (data.isActive===true)?true:false;
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Pre-Admit Program' onclick='angular.element(this).scope().viewInProgramInfo(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-eye-open'></i></button>" +
                "<button type='button' ng-show='"+isActive+"' access='inmate_program.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Pre-Admit Program' onclick='angular.element(this).scope().getInmateProgramByID(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-edit'></i></button>" +
                "<button type='button' access='inmate_program.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Pre-Admit Program' onclick='angular.element(this).scope().deleteInmateProgram(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-remove'></i> </button>";

        })
    ];

    $scope.dtInstanceIP = {};
    $scope.dtInstanceIPCall = function(instance) {
        $scope.dtInstanceIP = instance;
    }

    $scope.dtOptionsRI = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/initiatives',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Reentry Initiatives',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });
    $scope.dtColumnsRI = [
        DTColumnBuilder.newColumn('programname').withTitle('Service Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativename').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('suppliername').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        //DTColumnBuilder.newColumn('phone').withTitle('Service Contact Phone').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Contact Phone').renderWith(function (data, type, full) {
            var phone = '';
            if(!_.isEmpty(data.phone)){
                var pPhone = -1;
                var sPhone = -1;
                _.forEach(data.phone, function (iphoneNum, $index) {
                    if(iphoneNum.phoneType === 'Primary'){
                        pPhone = $index;
                    } else if(iphoneNum.phoneType === 'Secondary'){
                        if($index == 0){
                            sPhone = $index;
                        }
                    }
                });
                if(pPhone > -1){
                    phone =  data.phone[pPhone].phoneNum
                } else if(((sPhone===0) && (data.phone.length === 1))||(sPhone!==0)){
                    phone =  data.phone[0].phoneNum
                } else {
                    phone =  data.phone[1].phoneNum
                }
            }
            return phone;
        }),
        DTColumnBuilder.newColumn('email').withTitle('Service Contact Email Address').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('cost').withTitle('Cost per Participant').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Reentry Initiative' onclick='angular.element(this).scope().initiativeView(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-eye-open'></i></button>" +
                "<button type='button' access='initiatives.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Reentry Initiative' onclick='angular.element(this).scope().editInitiative(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-edit'></i></button>" +
                "<button type='button' access='initiatives.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Reentry Initiative' onclick='angular.element(this).scope().deleteInitiative(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-remove'></i> </button>";

        })
    ];

    $scope.dtInstanceRI = {};
    $scope.dtInstanceRICall = function(instance) {
        $scope.dtInstanceRI = instance;
    };

    $scope.dtOptionsRA = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/assignedinitiatives',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Reentry Assignments',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });
    $scope.dtColumnsRA = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativeName').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplierName').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Track').renderWith(function (data) { return data.track; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function (data) { return $filter('date')(data.enrolldate, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Completion Date').renderWith(function (data) { return $filter('date')(data.enddate, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Disenroll Date').renderWith(function (data) { return $filter('date')(data.disenrolldate , 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Status').renderWith(function (data) { return data.assignmentStatus; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            var isActive = (data.isActive===true)?true:false;
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Reentry Assignment' onclick='angular.element(this).scope().viewAssignmentDetailsById(this.value)' value='"+data.assignmentID+"'><i class='glyphicon glyphicon-eye-open'></i></button>" +
                "<button type='button' ng-show='"+isActive+"' access='assignments.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit View Reentry Assignment' onclick='angular.element(this).scope().editAssignment(this.value)' value='"+data.assignmentID+"'><i class='glyphicon glyphicon-edit'></i></button>" +
                "<button type='button' access='assignments.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete View Reentry Assignment' onclick='angular.element(this).scope().deleteAssignment(this.value)' value='"+data.assignmentID+"'><i class='glyphicon glyphicon-remove'></i> </button>";

        })
    ];

    $scope.dtInstanceRA = {};
    $scope.dtInstanceRACall = function(instance) {
        $scope.dtInstanceRA = instance;
    };

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]);

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    LookupService.getAllProgramNames().then(function(res){
        $scope.allprograms=res.data;
    });

    LookupService.getAllInternalProgramNames().then(function(res){
        $scope.internalprogramnames = res.data;
    });


    /**** Pre-Admit Programming - Start ****/
    $scope.inmateparticipants ={};

    $scope.inmateProgramParticipants = function () {
        $http.get('/inmateprogramparticipants').success(function (res) {
            $scope.inmatePrograms = res;
        });
    }

    $scope.inmateProgram={};
    $scope.inmateProgramv={};

    $scope.regExpLookups = /^[a-zA-Z0-9\s\.\&\-\'\/]+$/;

    $scope.addInmateProgram = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if($scope.inmateProgram.participantID == undefined || $scope.inmateProgram.participantID == ''){
                toaster.pop({
                    type: 'error',
                    body: 'Participant Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            }else {
                $http.post('/' + $scope.inmateProgram.participantID + '/participants/inmateprogram', $scope.inmateProgram).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Pre-Admit Program added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.inmateProgram={};
                    $scope.inmateProgramv.participantID = null;
                    $scope.inmatePrograms = [];
                    $scope.$broadcast('show-errors-reset');
                    $state.go('programming.view_inmate_program');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Pre-Admit Program insertion',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }
        else {
            $scope.inmateProgramv.participantID = null;
            //$scope.inmatePrograms = [];
        }

    }

    $scope.resetInmateProgramForm = function () {
        $scope.inmateProgram = {};
        $scope.inmateDoc = {};
        $scope.inmateDocs = [];

    }

    //update Pre-Admit program of Participant
    $scope.updateInmateProgram = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.put('/participants/inmateprogram', $scope.inmatePrograme)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Pre-Admit Program updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                    $scope.participantidForInmateProgram = response.data;
                    $state.go('programming.view_inmate_program');
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Pre-Admit Program updation',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Pre-Admit program by ID
    $scope.getInmateProgramByID = function (id) {
        $http.get('/participants/inmateprogram/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.inmatePrograme = {};
            }else {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.inmatePrograme = response.inmateprograms[0];
                $scope.inmatePrograme.dateCompleted = $filter('date')($scope.inmatePrograme.dateCompleted,'MM-dd-yyyy');
                $state.go('programming.edit_inmate_program');
            }
        });
    };

    $scope.inmateProgrameview = {};
    $scope.viewInProgramInfo= function (id) {
        $http.get('/participants/inmateprogram/info/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.inmateProgrameview = {};
            }else {
                $scope.participantName=response.firstname+" "+response.lastname;
                $scope.inmateProgrameview = response.inmateprograms[0];
                $scope.inmateProgrameview.dateCompleted = $filter('date')($scope.inmateProgrameview.dateCompleted,'MM-dd-yyyy');
                $state.go('programming.view_inmateprogram_info');
            }
        });
    };

    //Delete Pre-Admit program of Participant
    $scope.deleteInmateProgram = function (id, form) {
        ConfirmOnDelete.confirm("Are you sure want to delete participant Pre-Admit Program?", function (data) {
            if(data){
                $http.delete('/participants/inmateprogram/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Pre-Admit Program deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participantidForInmateProgram = response.data;
                    //$scope.inmateProgramParticipants();
                    $scope.dtInstanceIP.reloadData();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Pre-Admit Program deletion',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    //upload participant's Inmate documents
    $scope.inmateDoc = {};
    $scope.uploadInmateDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.inmateDoc.participantID+'/participants/document/inmateprogram',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.inmateDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getInmateDocs();
                $scope.inmateDoc.fileName = null;
                $scope.inmateDoc.document = null;
                form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's Inmate documents
    $scope.inmateDocs = [];
    $scope.uploadOption = true;
    $scope.getInmateDocs = function () {
        if($scope.inmateDoc.participantID){

            //restrict upload fn for inactive participants
            _.find($scope.allParticipants, function (part) {
                if ($scope.inmateDoc.participantID == part._id) {
                    $scope.uploadOption= part.isActive;
                }
            })

            $http.get($scope.inmateDoc.participantID + '/participants/document/inmateprogram').success(function (res) {
                $scope.inmateDocs = res;
            });
        } else{
            $scope.inmateDocs = [];
        }
    }

    //download participant's Inmate document by id
    $scope.downloadInmateDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Inmate document by id
    $scope.deleteInmateDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getInmateDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }
    /**** Pre-Admit Programming - End ****/
    $scope.gdSources = [];
    $scope.getGDSources = function () {
        LookupService.getGDSources().then(function(res){
            $scope.gdSources = res.data;
        });
    };

    $scope.regions = [];
    $scope.getRegions = function () {
        LookupService.getRegions().then(function(res){
            $scope.regions = res.data;
        });
    };

    $scope.suppliers = [];
    $scope.initiativelookups = [];
    $scope.getInitiativeLookupByProgram = function (id, callback) {

        if(id){
            $scope.initiative.initiativename = '';
            $scope.initiative.supplier = '';
            $http.get('/lookup/initiative/getinitiativelookups/' + id).then(function (res) {
                $scope.initiativelookups = res.data;
                if(callback){
                    callback('success');
                }
            },function (err) {
                if(callback){
                    callback('error');
                }
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting initiative lookups',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
            $http.get('/supplier/supplierByService/' + id).then(function (res) {
                $scope.suppliers = res.data;
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting supplier',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.initiative.initiativename = '';
            $scope.initiative.supplier = '';
            $scope.initiative.track = '';
            $scope.initiativelookups = [];
            $scope.suppliers = [];
        }
    };

    $scope.initiativeStartEndValid = function (form) {
        $scope.iStartDate = $rootScope.stringToDateConversion($scope.initiative.startDate);
        $scope.iEndDate = $rootScope.stringToDateConversion($scope.initiative.endDate);
        form.startDate.$setValidity("initiativeStartDate", true);
        form.endDate.$setValidity("initiativeEndDate", true);
        if($scope.iStartDate && $scope.iEndDate){
            if($scope.iStartDate < $scope.iEndDate ){
                form.startDate.$setValidity("initiativeStartDate", true);
                form.endDate.$setValidity("initiativeEndDate", true);
            }else{
                form.startDate.$setValidity("initiativeStartDate", false);
                form.endDate.$setValidity("initiativeEndDate", false);
            }
        }
    };

    $scope.editInitStartEndValid = function (form) {
        $scope.iStartDate = $rootScope.stringToDateConversion($scope.initiativeedit.startDate);
        $scope.iEndDate = $rootScope.stringToDateConversion($scope.initiativeedit.endDate);
        form.startDate.$setValidity("initiativeStartDate", true);
        form.endDate.$setValidity("initiativeEndDate", true);
        form.startDate.$setValidity("initiativeAStartDate", true);
        form.endDate.$setValidity("initiativeAEndDate", true);
        if($scope.iStartDate && $scope.iEndDate){
            if($scope.iStartDate < $scope.iEndDate ){
                form.startDate.$setValidity("initiativeStartDate", true);
                form.endDate.$setValidity("initiativeEndDate", true);
            }else{
                form.startDate.$setValidity("initiativeStartDate", false);
                form.endDate.$setValidity("initiativeEndDate", false);
            }
        }
        if($scope.iStartDate && $scope.initiativeedit.aStartDate){
            $scope.aStartDate = $rootScope.stringToDateConversion($scope.initiativeedit.aStartDate);
            if(($scope.iStartDate < $scope.aStartDate) || ($scope.iStartDate.getTime() == $scope.aStartDate.getTime())){
                form.startDate.$setValidity("initiativeAStartDate", true);
            }else{
                form.startDate.$setValidity("initiativeAStartDate", false);
            }
        }
        if($scope.iEndDate && $scope.initiativeedit.aEndDate){
            $scope.aEndDate = $rootScope.stringToDateConversion($scope.initiativeedit.aEndDate);
            if(($scope.iEndDate < $scope.aEndDate) || ($scope.iEndDate.getTime() == $scope.aEndDate.getTime())){
                form.endDate.$setValidity("initiativeAEndDate", true);
            }else{
                form.endDate.$setValidity("initiativeAEndDate", false);
            }
        }
    };

    $scope.occurances = [];
    $scope.occurances = [
        {
            day : 'Sunday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        },
        {
            day : 'Monday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        },
        {
            day : 'Tuesday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        },
        {
            day : 'Wednesday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        },
        {
            day : 'Thursday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        },
        {
            day : 'Friday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        },
        {
            day : 'Saturday',
            start :'',
            end : '',
            duration : '',
            isActive : false
        }
    ];

    $scope.occurancesadd = [];
    $scope.occurancesadd = angular.copy($scope.occurances);

    $scope.timeOptionsList = [
        '01:00AM','01:30AM','02:00AM','02:30AM','03:00AM','03:30AM','04:00AM','04:30AM','05:00AM','05:30AM','06:00AM','06:30AM'
        ,'07:00AM','07:30AM','08:00AM','08:30AM','09:00AM','09:30AM','10:00AM','10:30AM','11:00AM','11:30AM','12:00AM','12:30AM',
        '01:00PM','01:30PM','02:00PM','02:30PM','03:00AM','03:30PM','04:00PM','04:30PM','05:00PM','05:30PM','06:00PM','06:30PM'
        ,'07:00PM','07:30PM','08:00PM','08:30PM','09:00PM','09:30PM','10:00PM','10:30PM','11:00PM','11:30PM','12:00PM','12:30PM'
    ];

    $scope.clearInitEndDate = function (form) {
        $scope.initiative.endDate = '';
        form.startDate.$setValidity("initiativeStartDate", true);
        form.endDate.$setValidity("initiativeEndDate", true);

    };
    $scope.clearASAMLevel = function () {
        $scope.initiative.ASAMLevels = [];
        $scope.initiative.ASAMLevel1 = "";
        $scope.initiative.ASAMLevel2 = "";
        $scope.initiative.ASAMLevel3 = "";
        $scope.initiative.ASAMLevel4 = "";
    };

    $scope.addASAMLevel = function(level){
        var pos = $scope.initiative.ASAMLevels.indexOf(level);
        if(pos > -1){
            $scope.initiative.ASAMLevels.splice(pos, 1);
        } else {
            $scope.initiative.ASAMLevels.push(level)
        }
    };

    $scope.clearInitEditEndDate = function (form) {
        $scope.initiativeedit.endDate = '';
        form.startDate.$setValidity("initiativeStartDate", true);
        form.endDate.$setValidity("initiativeEndDate", true);
        //form.startDate.$setValidity("initiativeAStartDate", true);
        form.endDate.$setValidity("initiativeAEndDate", true);
    };

    //Phone numbers
    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phoneNum){
                    if($scope.phoneNumSetting(-1)){
                        $scope.phoneNums.push({phoneNum: '', phoneType: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            alert('Invalid data not allowed');
        }
    };
    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phoneNum: '', phoneType: ''});
        }
    };
    $scope.phoneNumSetting = function (index) {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.phoneType){
                if(phone.phoneType == 'Primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            if(index > -1){
                $scope.phoneNums[index].phoneType = '';
            }
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    $scope.initiative.occurance = [];
    $scope.addInitiative = function (form) {
        /*$scope.initiative.createddate = $filter('date')(new Date(), "MM-dd-yyyy");*/
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.initiative.occurrence = [];
            $scope.initiative.phone = [];
            $scope.initiative.occurrence = $scope.occurancesadd;
            $scope.initiative.phone = $scope.phoneNums;
            $http.post('initiatives', $scope.initiative).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '" Initiative, Supplier " and " Track " already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else{
                    $scope.initiative.occurrence = [];
                    $scope.occurancesadd = [];
                    $scope.occurancesadd = $scope.occurances;
                    $scope.occurancesadd = angular.copy($scope.occurances);
                    $scope.initiative.phone = [];
                    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                    $scope.reset();
                    $state.go("programming.view_initiatives");
                    toaster.pop({
                        type: 'success',
                        body: 'Initiative added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during initiative insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.resetInitiativeForm = function () {
        $scope.initiative = {};
        $scope.initiative.occurrence = [];
        $scope.initiativelookups =[];
        $scope.suppliers = [];

    }

    $scope.viewInitiatives = function () {
        $http.get('initiatives').success(function (res) {
            $scope.initiatives = res;
        });
    }

    $scope.deleteInitiative = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete program?", function (data) {
            if(data){
                $http.delete('initiatives/' + id).then(function (response) {
                    $scope.dtInstanceRI.reloadData();
                    //$scope.viewInitiatives();
                    toaster.pop({
                        type: 'success',
                        body: 'Program deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    $scope.initiativeview = {};
    $scope.initiativeView = function (id) {
        $http.get('initiatives/info/' + id).then(function (response) {
            $scope.initiativeview = response.data;
            $scope.initiativeview.startDate=$filter('date')($scope.initiativeview.startDate,'MM-dd-yyyy');
            $scope.initiativeview.endDate=$filter('date')($scope.initiativeview.endDate,'MM-dd-yyyy');
            $state.go("programming.view_initiative");
        },function(err){
            toaster.pop({
                type: 'error',
                body: 'Error occurred while getting initiative',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.occurancesedit = [];
    $scope.editInitiative = function (id) {
        $http.get('initiatives/' + id).success(function (response) {
            $scope.initiativeedit = response;
            if($scope.initiativeedit.occurrence.length == 0){
                $scope.occurancesedit = angular.copy($scope.occurances);
            } else {
                $scope.occurancesedit = $scope.initiativeedit.occurrence;
            }
            $scope.initiativeedit.startDate=$filter('date')($scope.initiativeedit.startDate,'MM-dd-yyyy');
            $scope.initiativeedit.endDate=$filter('date')($scope.initiativeedit.endDate,'MM-dd-yyyy');
            $scope.initiativeedit.aStartDate=$filter('date')($scope.initiativeedit.aStartDate,'MM-dd-yyyy');
            $scope.initiativeedit.aEndDate=$filter('date')($scope.initiativeedit.aEndDate,'MM-dd-yyyy');
            $scope.phoneNums = $scope.initiativeedit.phone;
            $scope.getInitiativeLookupByProgram($scope.initiativeedit.programname, function (msg) {
                if(msg == 'success'){
                    $state.go("programming.edit_initiative");
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Error occurred during getting initiative',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            });
            $scope.initiativeedit.ASAMLevels.forEach(function(level){
               switch(level){
                   case 'Level 1' :
                       $scope.initiativeedit.ASAMLevel1 = true;
                   break;
                   case 'Level 2' :
                       $scope.initiativeedit.ASAMLevel2 = true;
                   break;
                   case 'Level 3' :
                       $scope.initiativeedit.ASAMLevel3 = true;
                   break;
                   case 'Level 4' :
                       $scope.initiativeedit.ASAMLevel4 = true;
                   break;
               }
            });

        });
    };

    $scope.clearASAMLevelEdit = function () {
        $scope.initiativeedit.ASAMLevels = [];
        $scope.initiativeedit.ASAMLevel1 = "";
        $scope.initiativeedit.ASAMLevel2 = "";
        $scope.initiativeedit.ASAMLevel3 = "";
        $scope.initiativeedit.ASAMLevel4 = "";
    };

    $scope.addASAMLevelEdit = function(level){
        var pos = $scope.initiativeedit.ASAMLevels.indexOf(level);
        if(pos > -1){
            $scope.initiativeedit.ASAMLevels.splice(pos, 1);
        } else {
            $scope.initiativeedit.ASAMLevels.push(level)
        }
    };

    $scope.updateInitiative = function (form) {
        /*$scope.initiativeedit.updateddate = $filter('date')(new Date(), "MM-dd-yyyy");*/
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.initiativeedit.occurance = [];
            $scope.initiativeedit.occurance = $scope.occurancesedit;
            $scope.initiativeedit.phone = [];
            $scope.initiativeedit.phone = $scope.phoneNums;
            $http.put('initiatives', $scope.initiativeedit).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '" Initiative, Supplier " and " Track " already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else{
                    $scope.reset();
                    $scope.initiativelookups = [];
                    $scope.suppliers = [];
                    $scope.occurancesedit = [];
                    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
                    $state.go("programming.view_initiatives");
                    toaster.pop({
                        type: 'success',
                        body: 'Initiative updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                //$scope.initiativelookups = [];
                //$scope.suppliers = [];
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during initiative updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.reset = function () {
        $scope.initiative = {};
        $scope.initiativeedit = {};

    };

    //$scope.viewInitiatives();

    $scope.resetInitAttchmt = function () {
        $scope.initiativeDoc = {};
        $scope.initiativeDocs = [];
        $state.go("programming.add_initiative_attachment");
    };

    //Get initiatives for file uplaod
    $scope.tracksAndInits = [];
    $scope.getTracksAndInits = function () {
        $http.get('/initiatives/tracks/attachment').then(function(res){
            $scope.tracksAndInits = res.data;
        }, function (err) {
            $scope.tracksAndInits = [];
        })
    };

    //Initiative Documents upload
    $scope.initiativeDoc = {};
    $scope.uploadInitiativeDoc = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.initiativeDoc.initiativeID+'/initiatives/document/initiative',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.initiativeDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getInitiativeDocs();
                $scope.initiativeDoc.fileName = null;
                $scope.initiativeDoc.document = null;
                form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //used to get initiative documents
    $scope.initiativeDocs = [];
    $scope.getInitiativeDocs = function () {
        if($scope.initiativeDoc.initiativeID){
            $http.get($scope.initiativeDoc.initiativeID+'/initiatives/document/initiative').then(function (res) {
                $scope.initiativeDocs = res.data;
            }, function (err) {
                $scope.initiativeDocs = [];
            });
        } else{
            $scope.initiativeDocs = [];
        }
    };

    //download initiative document by id
    $scope.downloadInitiativeDoc = function (id) {
        window.open('/initiatives/document/' + id);
    };

    //delete initiative document by id
    $scope.deleteInitiativeDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('/initiatives/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getInitiativeDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.getActiveParticipants = function () {
        ParticipantService.getActiveParticipants().then(function(res){
            $scope.participants = res.data;
        });
    }
    $scope.getActiveParticipants();

    $scope.getParticipants = function () {
        ParticipantService.getParticipants().then(function(res){
            $scope.allParticipants = res.data;
        });
    }
    $scope.getParticipants();

    LookupService.getAllAssignmentStatus().then(function (res) {
        $scope.assignmentstatus = res.data;
    });
    LookupService.getAllAssessmentFrequency().then(function (res) {
        $scope.assessmentfrequency = res.data;
    });

    $scope.assignment_initiatives = [];
    $scope.getInitiativesForAssignments = function () {
        $http.get('/initiativesForAssignments').success(function (res) {
            $scope.assignment_initiatives = res;
        });
    };
    /*$scope.getInitiativesForAssignments();*/

    $scope.assignment_suppliers = [];
    $scope.getSupplierByInitiative = function (id) {
        $scope.assignment.program = '';
        if(id){
            $http.get('/supplierByInitiative/'+$scope.assignment.initiative).success(function (res) {
                $scope.assignment_suppliers = res.supplier;
                $scope.assignment.program = res.service;
            });
        } else {
            $scope.assignment_suppliers = [];
        }
    };

    $scope.tracks = [];

    //Get tracks for assignments by initiative and supplier
    $scope.getTrackByInitSupplier = function (initiativeID, supplierID) {
        $scope.assignment.track = '';
        if(initiativeID && supplierID){
            $http.get('/initiatives/track/'+ initiativeID + '/' + supplierID).then(function (res) {
                $scope.tracks = res.data;
            },function (err) {
                $scope.tracks = [];
            })
        } else {
            $scope.assignment.track = '';
            $scope.tracks = [];
        }
    };

    $scope.program_detail = {};
    $scope.showProgramCostDetail = false;

    $scope.participantsByInitSupplier = [];
    $scope.getParticipantsByInitSupplier = function (initiativeID, supplierID, track) {
        $scope.assignment.participant = [];
        $scope.assignment.enrolldate = '';
        $scope.assignment.enddate = '';
        $scope.assignment.disenrolldate = '';
        if(initiativeID&& supplierID && track){

            $http.get('/programCostBySupplier/'+$scope.assignment.initiative+'/'+$scope.assignment.supplier+'/'+ encodeURIComponent($scope.assignment.track)+
                '/'+$scope.assignment.participant.length).success(function (res) {
                $scope.program_detail = res;
                $scope.assignment.cost = $scope.program_detail.costPerParticipant;
                if(!_.isEmpty(res)){
                    $scope.showProgramCostDetail = true;
                    if(!$scope.program_detail.isAllowed){
                        if(($scope.assignmentStatusText != 'Assigned') && ($scope.assignmentStatusText!= '')){
                            $scope.program_detail.isAllowed = true;
                        }
                    }
                } else {
                    $scope.showProgramCostDetail = false;
                }
                $http.get('/participants/assignments/participantslist/'+ initiativeID + '/' + supplierID + '/' + encodeURIComponent(track) ).then(function (res) {
                    $scope.participantsByInitSupplier = res.data;
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Error occurred during getting participants.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                })
            });
        } else {
            $scope.assignment.participant = '';
            $scope.participantsByInitSupplier = [];
        }
    }

    $scope.getProgramCostDetails = function () {
        if(!_.isEmpty($scope.assignment.supplier) &&  !_.isEmpty($scope.assignment.initiative) && (!_.isEmpty($scope.assignment.participant)) ) {
            $http.get('/programCostBySupplier/'+$scope.assignment.initiative+'/'+$scope.assignment.supplier+'/'+ encodeURIComponent($scope.assignment.track)+
                '/'+$scope.assignment.participant.length).success(function (res) {
                $scope.program_detail = res;
                $scope.assignment.cost = $scope.program_detail.costPerParticipant;
                if(!_.isEmpty(res)){
                    $scope.showProgramCostDetail = true;
                    if(!$scope.program_detail.isAllowed){
                        if(($scope.assignmentStatusText != 'Assigned') && ($scope.assignmentStatusText!= '')){
                            $scope.program_detail.isAllowed = true;
                        }
                    }
                } else {
                    $scope.showProgramCostDetail = false;
                }
            });

        } else {
            $scope.showProgramCostDetail = false;
        }
    };

    $scope.assignPrograms = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.post('/assignments', $scope.assignment).then(function (res) {
                $scope.assignment = {};
                /*$scope.getAssignedInitiatives();*/
                $state.go("programming.view_assignments");
                toaster.pop({
                    type: 'success',
                    body: 'Program Assigned to Participant successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.assign.programID = null;
                $scope.assignments = [];
                $scope.assignment.participant = [];
                $scope.assignment_suppliers = [];
                $scope.participantsByInitSupplier = [];
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during assignment insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
        else {
            $scope.assign.programID = null;
            $scope.assignments = [];
        }
    }

    $scope.resetAssignmentForm = function () {
        $scope.assignment = {};
        $scope.program_detail = {};
        $scope.showProgramCostDetail = false;
        $scope.assignment_suppliers = [];
        $scope.participantsByInitSupplier = [];
        $scope.tracks = [];
        $scope.assignmentStatusText = null;
    };

    $scope.checkEnrollDate = function (form) {
        var startDt = $scope.program_detail.startDate? $filter('date')($scope.program_detail.startDate,'MM-dd-yyyy'): '';
        startDt = startDt? $rootScope.stringToDateConversion(startDt): '';
        var endDt = $scope.program_detail.endDate? new Date($scope.program_detail.endDate): '';
        var enrollDt = $rootScope.stringToDateConversion($scope.assignment.enrolldate);
        form.enrolldate.$setValidity("enrollDateStartEnd", true);
        form.enrolldate.$setValidity("enrollDateStart", true);
        form.enrolldate.$setValidity("enrollDateEnd", true);
        if(startDt && endDt){
            if (((startDt < enrollDt) && (enrollDt < endDt)) || ((startDt.getTime() == enrollDt.getTime()) && (enrollDt < endDt)) || ((startDt < enrollDt) && (endDt.getTime() == enrollDt.getTime()))) {
                form.enrolldate.$setValidity("enrollDateStartEnd", true);
            }else{
                form.enrolldate.$setValidity("enrollDateStartEnd", false);
            }
        } else if(startDt){
            if(startDt > enrollDt){
                form.enrolldate.$setValidity("enrollDateStart", false);
            }else{
                form.enrolldate.$setValidity("enrollDateStart", true);
            }
        } else if(endDt){
            if(endDt < enrollDt){
                form.enrolldate.$setValidity("enrollDateEnd", false);
            }else{
                form.enrolldate.$setValidity("enrollDateEnd", true);
            }
        }
    };

    $scope.checkCompletionDate = function (form) {
        var enrollDt = $rootScope.stringToDateConversion($scope.assignment.enrolldate);
        var compDt= $rootScope.stringToDateConversion($scope.assignment.enddate);
        var endDt = $scope.program_detail.endDate?new Date($scope.program_detail.endDate):'';
        form.enddate.$setValidity("completeDateEnrollEnd", true);
        form.enddate.$setValidity("completeDateEnd", true);
        if(endDt){
            if(compDt < enrollDt || compDt > endDt){
                form.enddate.$setValidity("completeDateEnrollEnd", false);
            }else{
                form.enddate.$setValidity("completeDateEnrollEnd", true);
            }
        } else {
            if(compDt < enrollDt){
                form.enddate.$setValidity("completeDateEnd", false);
            }else{
                form.enddate.$setValidity("completeDateEnd", true);
            }
        }
    };

    $scope.checkDisenrollDate = function (form) {
        var disEnDt = $rootScope.stringToDateConversion($scope.assignment.disenrolldate);
        var enrollDt = $rootScope.stringToDateConversion($scope.assignment.enrolldate);
        var endDt = $scope.program_detail.endDate?new Date($scope.program_detail.endDate):'';
        form.disenrolldate.$setValidity("disenrollDateEnrollEnd", true);
        form.disenrolldate.$setValidity("disenrollDateEnd", true);
        if(endDt){
            if(disEnDt < enrollDt || disEnDt > endDt){
                form.disenrolldate.$setValidity("disenrollDateEnrollEnd", false);
            }else{
                form.disenrolldate.$setValidity("disenrollDateEnrollEnd", true);
            }
        } else {
            if(disEnDt < enrollDt){
                form.disenrolldate.$setValidity("disenrollDateEnd", false);
            }else{
                form.disenrolldate.$setValidity("disenrollDateEnd", true);
            }
        }
    }

    $scope.assignmtStatusChanges = function (form, status) {
        $scope.assignment.enddate='';
        $scope.assignment.disenrolldate='';
        $scope.assignment.disenrollreason='';
        $scope.checkAssigStatus(status);
        form.enddate.$setValidity("completeDateEnrollEnd", true);
        form.enddate.$setValidity("completeDateEnd", true);
        form.disenrolldate.$setValidity("disenrollDateEnrollEnd", true);
        form.disenrolldate.$setValidity("disenrollDateEnd", true);
        if(!status){
            $scope.assignmentStatusText = '';
        } else {
            if(!_.isEmpty($scope.assignment.supplier) &&  !_.isEmpty($scope.assignment.initiative) && (!_.isEmpty($scope.assignment.participant)) ) {
                $http.get('/programCostBySupplier/'+$scope.assignment.initiative+'/'+$scope.assignment.supplier+'/'+ encodeURIComponent($scope.assignment.track)+
                    '/'+$scope.assignment.participant.length).success(function (res) {
                    $scope.program_detail = res;
                    $scope.assignment.cost = $scope.program_detail.costPerParticipant;
                    if(!_.isEmpty(res)){
                        $scope.showProgramCostDetail = true;
                        if(!$scope.program_detail.isAllowed){
                            if(($scope.assignmentStatusText != 'Assigned') && ($scope.assignmentStatusText!= '')){
                                $scope.program_detail.isAllowed = true;
                            }
                        }
                    } else {
                        $scope.showProgramCostDetail = false;
                    }
                });
            }
        }

    };

    $scope.editassignmtStatusChanges = function (form, status) {
        $scope.assignmentedit.assignments.enddate='';
        $scope.assignmentedit.assignments.disenrolldate='';
        $scope.assignmentedit.assignments.disenrollreason='';
        $scope.checkAssigStatus(status);
        form.enddate.$setValidity("completeDateEnrollEnd", true);
        form.enddate.$setValidity("completeDateEnd", true);
        form.disenrolldate.$setValidity("disenrollDateEnrollEnd", true);
        form.disenrolldate.$setValidity("disenrollDateEnd", true);
        if(!status){
            $scope.assignmentStatusText = '';
        }
    }

    $scope.checkAssigStatus=function(aid){
        _.find($scope.assignmentstatus,function (stat) {
            if(stat._id==aid){
                $scope.assignmentStatusText=stat.assignmentstatusDesc;
            }
        })
    }

    $scope.programDates={};
    $scope.editAssignment = function (id) {
        $http.get('/assignments/getAssignment/' + id).success(function (response) {
            $scope.assignmentedit = response;
            $scope.checkAssigStatus($scope.assignmentedit.assignments.status);
            $http.get('/programCost/'+$scope.assignmentedit.assignments.initiativeID+'/'+1).then(function(res) {
                $scope.programDates = res.data;
                if(!_.isEmpty(res)){
                    $scope.showProgramDates = true;
                } else {
                    $scope.showProgramDates = false;
                }
            });
            $scope.assignmentedit.name = $scope.assignmentedit.firstname + ' '+ $scope.assignmentedit.lastname;
            if($scope.assignmentedit.assignments.enrolldate == null){
                $scope.assignmentedit.assignments.enrolldate = '';
            }
            $scope.assignmentedit.assignments.enrolldate = $filter('date')($scope.assignmentedit.assignments.enrolldate,'MM-dd-yyyy');
            $scope.assignmentedit.assignments.enddate = $filter('date')($scope.assignmentedit.assignments.enddate,'MM-dd-yyyy');
            $scope.assignmentedit.assignments.disenrolldate = $filter('date')($scope.assignmentedit.assignments.disenrolldate,'MM-dd-yyyy');

            $state.go("programming.edit_assignment");
        });
    };

    $scope.assignmentview = {};
    $scope.viewAssignmentDetailsById = function (id) {
        $http.get('/assignments/getAssignmentforview/' + id).success(function (response) {
            $scope.assignmentview = response;
            $scope.assignmentview.name = $scope.assignmentview.firstname + ' '+ $scope.assignmentview.lastname;
            $scope.assignmentview.assignments.enrolldate = $filter('date')($scope.assignmentview.assignments.enrolldate,'MM-dd-yyyy');
            $scope.assignmentview.assignments.enddate = $filter('date')($scope.assignmentview.assignments.enddate,'MM-dd-yyyy');
            $scope.assignmentview.assignments.disenrolldate = $filter('date')($scope.assignmentview.assignments.disenrolldate,'MM-dd-yyyy');
            $state.go("programming.view_assignment");
        });
    };

    $scope.editCheckEnrollDate = function (form) {
        var startDt = $scope.programDates.startDate? $filter('date')($scope.programDates.startDate,'MM-dd-yyyy'): '';
        startDt = startDt? $rootScope.stringToDateConversion(startDt): '';
        //var startDt = $scope.programDates.startDate? new Date($scope.programDates.startDate): '';
        var endDt = $scope.programDates.endDate? new Date($scope.programDates.endDate): '';
        var enrollDt = $rootScope.stringToDateConversion($scope.assignmentedit.assignments.enrolldate);
        form.enrolldate.$setValidity("enrollDateStartEnd", true);
        form.enrolldate.$setValidity("enrollDateStart", true);
        form.enrolldate.$setValidity("enrollDateEnd", true);
        if (startDt && endDt) {
            if (((startDt < enrollDt) && (enrollDt < endDt)) || ((startDt.getTime() == enrollDt.getTime()) && (enrollDt < endDt)) || ((startDt < enrollDt) && (endDt.getTime() == enrollDt.getTime()))) {
                form.enrolldate.$setValidity("enrollDateStartEnd", true);
            } else {
                form.enrolldate.$setValidity("enrollDateStartEnd", false);
            }
        } else if (startDt) {
            if (startDt > enrollDt) {
                form.enrolldate.$setValidity("enrollDateStart", false);
            } else {
                form.enrolldate.$setValidity("enrollDateStart", true);
            }
        } else if (endDt) {
            if (endDt < enrollDt) {
                form.enrolldate.$setValidity("enrollDateEnd", false);
            } else {
                form.enrolldate.$setValidity("enrollDateEnd", true);
            }
        }
    };

    $scope.editCheckCompletionDate = function (form) {
        var enrollDt = $rootScope.stringToDateConversion($scope.assignmentedit.assignments.enrolldate);
        var compDt= $rootScope.stringToDateConversion($scope.assignmentedit.assignments.enddate);
        var endDt = $scope.programDates.endDate?new Date($scope.programDates.endDate):'';
        form.enddate.$setValidity("completeDateEnrollEnd", true);
        form.enddate.$setValidity("completeDateEnd", true);
        if(endDt){
            if(compDt < enrollDt || compDt > endDt){
                form.enddate.$setValidity("completeDateEnrollEnd", false);
            }else{
                form.enddate.$setValidity("completeDateEnrollEnd", true);
            }
        } else {
            if(compDt < enrollDt){
                form.enddate.$setValidity("completeDateEnd", false);
            }else{
                form.enddate.$setValidity("completeDateEnd", true);
            }
        }
    };

    $scope.editCheckDisenrollDate = function (form) {
        var disEnDt = $rootScope.stringToDateConversion($scope.assignmentedit.assignments.disenrolldate);
        var enrollDt = $rootScope.stringToDateConversion($scope.assignmentedit.assignments.enrolldate);
        var endDt = $scope.programDates.endDate?new Date($scope.programDates.endDate):'';
        form.disenrolldate.$setValidity("disenrollDateEnrollEnd", true);
        form.disenrolldate.$setValidity("disenrollDateEnd", true);
        if(endDt){
            if(disEnDt < enrollDt || disEnDt > endDt){
                form.disenrolldate.$setValidity("disenrollDateEnrollEnd", false);
            }else{
                form.disenrolldate.$setValidity("disenrollDateEnrollEnd", true);
            }
        } else {
            if(disEnDt < enrollDt){
                form.disenrolldate.$setValidity("disenrollDateEnd", false);
            }else{
                form.disenrolldate.$setValidity("disenrollDateEnd", true);
            }
        }
    };

    $scope.updateAssignment = function (form) {
        $scope.editCheckEnrollDate(form);
        $scope.editCheckCompletionDate(form);
        $scope.editCheckDisenrollDate(form);
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if($scope.assignmentStatusText=='Assigned'){
                $scope.assignmentedit.assignments.enddate='';
                $scope.assignmentedit.assignments.disenrolldate='';
            }else if($scope.assignmentStatusText=='Completed'){
                $scope.assignmentedit.assignments.disenrolldate='';
            }else if($scope.assignmentStatusText=='Dropped'){
                $scope.assignmentedit.assignments.enddate='';
            }
            $http.put('/assignments/updateassignment', $scope.assignmentedit).then(function (response) {
                $scope.assignmentedit = {};
                /*$scope.getAssignedInitiatives();*/
                $state.go("programming.view_assignments");
                toaster.pop({
                    type: 'success',
                    body: 'Reentry Assignment updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during assignment updation.',
                    showCloseButton: true,
                    timeout: 3000
                });
            });
        }
    };

    $scope.deleteAssignment=function(id){

        ConfirmOnDelete.confirm("Are you sure want to delete assignment?", function (data) {
            if(data){
                $http.delete('/assignments/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Assignment deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.dtInstanceRA.reloadData();
                    //$scope.getAssignedInitiatives();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during assignment deletion.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });

    };

    $scope.getAssignedInitiatives = function (form) {
        $http.get('/assignedinitiatives').success(function (response) {
            $scope.assignments = response;
        });
    }
    /*$scope.getAssignedInitiatives();*/

    //Get Case manager for logged user
    $scope.getAllCaseManager=function () {
        $http.get('/users/casemanager').success(function (res) {
            $scope.casemanagers = res;
        });
    }

    $scope.getAllCaseManager();

    $scope.getAssignedInitiativesForAtnce = function () {
        $http.get('/participants/assignments/initiativeforattendance').then(function (res) {
            $scope.attendanceInitiatives = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body: 'Error occurred during getting Initiative details',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.resetAttendanceForm();
        })
    };

    $scope.goAttendance = function () {
        $scope.attendance = {};
        $scope.attendanceInfo = [];
        $scope.attendanceSuppliers = [];
        $state.go("programming.attendance");
    };

    $scope.cancelAttendance = function () {
        $scope.viewAttendances = [];
        $scope.viewallattends = [];
        $scope.viewAttendance = {};
        $scope.viewattendance_range = [];
        $state.go("programming.view_attendances");
    };

    $scope.attendanceSuppliers = [];
    $scope.getSupplierByAssignInit = function (id) {
        if(id) {
            $http.get('/participants/assignments/supplierbyinitiative/' + id).then(function (res) {
                $scope.attendanceSuppliers = res.data;
                $scope.attendance.supplier = '';
                $scope.attendanceTracks = [];
                $scope.attendance.track = '';
                $scope.attendanceInfo = [];
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting supplier details',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.attendanceInfo = [];
            })
        }else {
            $scope.attendanceSuppliers = [];
            $scope.attendanceTracks = [];
            $scope.attendance.supplier = '';
            $scope.attendance.track = '';
            $scope.attendanceInfo = [];
        }
    };

    $scope.attendanceTracks = [];

    //Get tracks for attendance by initiative and supplier
    $scope.getAttendanceTracks = function (initiativeID, supplierID) {
        $scope.attendance.track = '';
        if(initiativeID && supplierID) {
            $http.get('/participants/assignments/attendancetracks/' + initiativeID + '/' + supplierID).then(function (res) {
                $scope.attendanceTracks = res.data;
                $scope.attendanceInfo = [];
            }, function (err) {
                $scope.attendanceInfo = [];
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting supplier details',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }else {
            $scope.attendanceTracks = [];
            $scope.attendanceInfo = [];
        }
    };

    $scope.resetAttendanceForm = function () {
        $scope.attendanceSuppliers = [];
        $scope.attendance.supplier = '';
        $scope.attendance.startDate = '';
        $scope.attendance.endDate = '';
        $scope.attendanceInfo = [];
        $scope.attendances = [];
        /*$scope.attendaceDate = {};*/
        /*$scope.caseNotes=[];*/
    }

    $scope.calculateDateRange = function (form, startdate, enddate) {
        $scope.attendanceInfo = [];
        if (startdate && enddate) {
            var date1 = $rootScope.stringToDateConversion(startdate);
            var date2 = $rootScope.stringToDateConversion(enddate);
            if(date1 <= date2){

                var diffDays = parseInt((date2 - date1) / (1000 * 60 * 60 * 24));
                form.startDate.$setValidity('mismatch', true);
                form.endDate.$setValidity('mismatch', true);
                if(diffDays >= 7){

                    form.endDate.$setValidity('invaliddates', false);
                }else {

                    form.endDate.$setValidity('invaliddates', true);
                }
            } else {

                form.endDate.$setValidity('mismatch', false);
            }
        }
    }

    $scope.attendance_range = [];
    $scope.genAttndnce = [];
    $scope.attendanceInfo = [];
    $scope.generateAttendance = function (form) {
        /*$scope.calculateDateRange(form, $scope.attendance.startDate, $scope.attendance.endDate);*/
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {

            $http.get('/attendance/generate/' + $scope.attendance.startDate + '/' + $scope.attendance.endDate + '/' + $scope.attendance.initiative + '/' + $scope.attendance.supplier + '/' + encodeURIComponent($scope.attendance.track)).then(function (res) {
                $scope.genAttndnce = res.data;
                $scope.attendance_range = [];
                var date1 = $rootScope.stringToDateConversion($scope.attendance.startDate);
                var date2 = $rootScope.stringToDateConversion($scope.attendance.endDate);

                while (date1 <= date2) {
                    $scope.attendance_range.push(new Date(date1));
                    date1.setDate(date1.getDate() + 1);
                }
                $scope.attendanceInfo = [];
                angular.forEach($scope.genAttndnce, function (attndnceDetail) {
                    var obj = {};
                    obj._id = attndnceDetail._id;
                    obj.firstname = attndnceDetail.firstname;
                    obj.lastname = attndnceDetail.lastname;
                    obj.enrolldate = attndnceDetail.enrolldate;
                    obj.enddate = attndnceDetail.enddate;
                    obj.disenrolldate = attndnceDetail.disenrolldate;
                    obj.assignmentID = attndnceDetail.assignmentID;
                    obj.initiativeID = attndnceDetail.initiativeID;
                    obj.caseNotes = '';
                    obj.caseNotesNA = true;
                    obj.log = [];
                    angular.forEach($scope.attendance_range, function (genrtedDate) {
                        var isPushed = false;
                        angular.forEach(attndnceDetail.log, function (attndnceDate) {
                            if (new Date(genrtedDate.getFullYear(),genrtedDate.getMonth(), genrtedDate.getDate()).getTime() === new Date(attndnceDate.date).getTime()) {
                                var logTemp = {};
                                logTemp.date = attndnceDate.date;
                                logTemp.status = attndnceDate.status;
                                logTemp.disabled = true;
                                isPushed = true;
                                obj.log.push(logTemp);
                            }
                        });
                        if (!isPushed) {
                            var logTemp = {};
                            logTemp.date = new Date(genrtedDate);
                            if (obj.enrolldate == null) {
                                obj.enrolldate = "";
                            }
                            if (obj.enddate == null) {
                                obj.enddate = "";
                            }
                            if (obj.disenrolldate == null) {
                                obj.disenrolldate = "";
                            }
                            logTemp.status = $scope.populateAttendance(obj.enrolldate, obj.enddate, obj.disenrolldate, genrtedDate) ? 'NA' : ('NIL', obj.caseNotesNA = false);
                            logTemp.disabled = false;
                            obj.log.push(logTemp);
                        }

                    });
                    $scope.attendanceInfo.push(obj);
                });
            }, function (err) {
                $scope.attendanceInfo = [];
                $scope.attendance_range = [];
                $scope.genAttndnce = [];
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting attendance details',
                    showCloseButton: true,
                    timeout: 2000
                });
            });

            $scope.$broadcast('show-errors-reset');
        } else {
            $scope.attendanceInfo = [];
            $scope.attendance_range = [];
            $scope.genAttndnce = [];
        }
    };

    $scope.populateAttendance = function(enrollDate, comDate, disDate, attDate){
        var enDate = new Date(enrollDate);
        var cDate = new Date(comDate);
        var dDate = new Date(disDate);
        var aDate = new Date(attDate);
        if(enDate>aDate || cDate<aDate || dDate<aDate){
            return true
        }
    };

    $scope.addAttendance = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.attendanceList = {};
            $scope.attendanceList.unEmptyLog = [];
            $scope.attendanceList.attendance = $scope.attendance;
            angular.forEach($scope.attendanceInfo, function (prcntDetail) {
                var tempPart = {};
                tempPart._id = prcntDetail._id;
                tempPart.firstname = prcntDetail.firstname;
                tempPart.lastname = prcntDetail.lastname;
                tempPart.enrolldate = prcntDetail.enrolldate;
                tempPart.enddate = prcntDetail.enddate;
                tempPart.disenrolldate = prcntDetail.disenrolldate;
                tempPart.caseNotes=prcntDetail.caseNotes;
                tempPart.assignmentID=prcntDetail.assignmentID;
                tempPart.initiativeID=prcntDetail.initiativeID;
                tempPart.log = [];
                angular.forEach(prcntDetail.log, function (logDetail) {
                    if((!logDetail.disabled) && (logDetail.status != 'NA') ) {
                        if(tempPart.caseNotes || (!tempPart.caseNotes && (logDetail.status != 'NIL')) ){
                            tempPart.log.push(logDetail);
                        }
                    }
                });
                $scope.attendanceList.unEmptyLog.push(tempPart);
            });
            $http.post('/attendance',$scope.attendanceList).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: 'Attendance added successfully',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.attendanceInfo=[];
                $scope.attendance={};
                /*$scope.attendaceDate={};*/
                $scope.attendanceSuppliers=[];
                $scope.attendanceTracks=[];
                $scope.attendance_range=[];
                $scope.genAttndnce = [];
                $scope.$broadcast('show-errors-reset');
                $scope.viewAttendances = [];
                $scope.viewallattends = [];
                $scope.viewattendance_range = [];
                $scope.viewAttendance = {};
                $state.go("programming.view_attendances");
                /*$scope.getviewAttendanceInitiatives();*/
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during attendance insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        } else {
            $scope.attendanceInfo=[];
            $scope.attendance_range=[];
            $scope.genAttndnce = [];
        }
    };

    $scope.viewAttendance = {};
    $scope.viewAttendanceInitiatives = [];
    $scope.getviewAttendanceInitiatives = function () {
        $scope.viewAttendance = {};
        $scope.viewAttendanceSuppliers = [];
        $scope.viewTracks = [];
        $scope.viewattendance_range = [];
        $scope.viewallattends = [];
        $http.get('/attendance/initiative').then(function (res) {
            $scope.viewAttendanceInitiatives = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body: err.data,
                showCloseButton: true,
                timeout: 2000
            });
        })
    };

    $scope.viewAttendanceSuppliers = [];
    $scope.getviewAttendanceSuppliers = function (id) {
        if(id){
            $http.get('/attendance/supplier/'+ id).then(function (res) {
                $scope.viewAttendanceSuppliers = res.data;

            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.viewAttendances = [];
                $scope.viewallattends = [];
                $scope.viewattendance_range = [];
            })
        } else {
            $scope.viewAttendanceSuppliers = [];
            $scope.viewAttendances = [];
            $scope.viewallattends = [];
            $scope.viewattendance_range = [];
            $scope.viewTracks = [];
            $scope.viewAttendance.track = '';
            $scope.viewAttendance.supplier = '';
        }
    };

    $scope.viewTracks = [];
    $scope.getViewTracks = function (initiativeID, supplierID) {
        if(initiativeID && supplierID){
            $http.get('/attendance/track/'+ initiativeID + '/' + supplierID).then(function (res) {
                $scope.viewTracks = res.data;

            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.viewAttendances = [];
                $scope.viewallattends = [];
                $scope.viewattendance_range = [];
            })
        } else {
            $scope.viewAttendances = [];
            $scope.viewallattends = [];
            $scope.viewattendance_range = [];
            $scope.viewTracks = [];
            $scope.viewAttendance.track  = '';
        }
    };

    $scope.clearViewAttendanceBySupplier = function () {
        $scope.viewAttendances = [];
        $scope.viewallattends = [];
        $scope.viewattendance_range = [];
    };

    $scope.viewAttendances = [];
    $scope.getAllAttendances = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.viewattendance_range = [];
            var date1 = $rootScope.stringToDateConversion($scope.viewAttendance.startDate);
            var date2 = $rootScope.stringToDateConversion($scope.viewAttendance.endDate);

            while (date1 <= date2){
                $scope.viewattendance_range.push(new Date(date1));
                date1.setDate(date1.getDate() + 1);
            }
            $http.get('/attendance/' +$scope.viewAttendance.startDate +'/'+$scope.viewAttendance.endDate+'/'+$scope.viewAttendance.initiative +'/'+$scope.viewAttendance.supplier+'/'+encodeURIComponent($scope.viewAttendance.track)).then(function (res) {
                $scope.viewAttendances = res.data;
                $scope.viewallattends = [];

                _.each($scope.viewAttendances, function (participant) {
                    var tempObj = {};
                    tempObj._id = participant._id;
                    tempObj.firstname = participant.firstname;
                    tempObj.lastname = participant.lastname;
                    tempObj.status = participant.status;
                    /*tempObj.caseNotes= participant.caseNotes;*/
                    tempObj.log = [];
                    _.each($scope.viewattendance_range, function (attenddate) {
                        var pushindex = 0;
                        _.each(participant.log, function (attends) {
                            var rangedate = new Date(attends.date);
                            if(new Date(attenddate.getFullYear(),attenddate.getMonth(),attenddate.getDate()).getTime() == new Date(rangedate.getFullYear(),rangedate.getMonth(),rangedate.getDate()).getTime()){
                                pushindex = 1;
                                var tempAttendObj = {};
                                tempAttendObj.date = attends.date;
                                tempAttendObj.status = attends.status;
                                tempObj.log.push(tempAttendObj);
                            }
                        })
                        if(pushindex != 1){
                            var tempAttendObj = {};
                            tempAttendObj.date = attenddate;
                            tempAttendObj.status = 'NA';
                            tempObj.log.push(tempAttendObj);
                        }
                    })
                    $scope.viewallattends.push(tempObj);
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data,
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }else {
            $scope.viewAttendances = [];
            $scope.viewallattends = [];
            $scope.viewattendance_range = [];
        }
    }

    $scope.editAttendanceData={};
    $scope.getAttendance={};
    $scope.editAttendance=function(id){
        $scope.getAttendance._id=id;
        $scope.getAttendance.startDate=$scope.viewAttendance.startDate;
        $scope.getAttendance.endDate=$scope.viewAttendance.endDate;
        $http.get('/attendance/'+$scope.getAttendance.startDate+'/'+$scope.getAttendance.endDate+'/'+$scope.getAttendance._id).then(function (res) {
            $scope.editAttendanceData = res.data;
            $state.go('programming.edit_attendance');
        },function (err) {
            toaster.pop({
                type: 'error',
                body: err.data,
                showCloseButton: true,
                timeout: 2000
            });
            $scope.editAttendanceData={};
            $scope.getAttendance={};
        })
    }

    $scope.updateAttendance=function(){

        $http.put('/attendance',$scope.editAttendanceData).then(function (res) {
            $scope.editAttendanceData = {};
            toaster.pop({
                type: 'success',
                body: 'Attendance updated successfully!',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.viewallattends = [];
            $scope.viewAttendance = {};
            $scope.viewattendance_range = [];
            $scope.viewAttendanceSuppliers=[];
            $scope.viewTracks=[];
            $state.go('programming.view_attendances');
        },function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Error occurred during attendance updation.',
                showCloseButton: true,
                timeout: 2000
            });
        });
    }
};

function assessmentCtrl($scope, $state, $http, $filter, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, toaster,LookupService, ConfirmOnDelete,ParticipantService,Upload, $rootScope, $window,
                        $controller, AssessmentService, $compile) {

    // (debug log removed)

    $controller('documentCtrl', {$scope: $scope});
    $scope.referral={};
    $scope.referral.participantsObj=[];
    $scope.referral.servicesObj=[];
    $scope.referral.suppliersObj=[];
    $scope.referral.initiativesObj=[];
    $scope.referral.suppliers=[];
    $scope.referral.participants=[];
    $scope.participants=[]; //Only Active Participants
    $scope.allParticipants=[];
    $scope.referrals = [];
    $scope.assessmentquestions = [];
    $scope.selfAssessmentQuestions = [];
    $scope.mentalHealthAssmtQuests = [];
    $scope.socAndFamInfAssmtQuests = [];
    $scope.subsUseAssmtQuests = [];
    $scope.cogAndBehThkingAssmtQuests = [];
    /*$scope.caseAssessmentQuestions = [];*/
    $scope.traumaAssessmentQuestions=[];
    $scope.lifeStabzAssmtQuests = [];
    $scope.assessmentquestionsedit = [];
    $scope.assessments = [];
    $scope.participant = {};
    $scope.selfandcaseQuestEdit = {};
    $scope.assessmentquestionsview = [];
    $scope.selfandcaseQuestView = {};
    $scope.showRnrMsg = true;
    $scope.showRnrMsgEdit = true;

    //Assessments main grid

    $scope.dtOptionsASS = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/participants/assessment/getAllParticipantAssessments',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Assessments List',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsASS = [
        DTColumnBuilder.newColumn('firstname').withTitle('First Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('lastname').withTitle('Last Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Type').renderWith(function (data) {
            switch (data.assessments.type) {
                case 'selfassessment' :
                    return "Participant Self Assessment";
                    break;
                case 'mentalhealth' :
                    return "Mental Health Assessment";
                    break;
                case 'socialandfamilialInf' :
                    return "Social and Familial Influences Assessment";
                    break;
                case 'substanceuse' :
                    return "Substance Use Assessment";
                    break;
                case 'directtraumaassessment' :
                    return "Direct Trauma Assessment";
                    break;
                case 'lifestabilizers' :
                    return "Life Stabilizers";
                    break;
                case 'cogandbehvlthinking' :
                    return "Cognitive and Behavioral Thinking";
                    break;
                case 'fatherhoodPreAssessment' :
                    return "Fatherhood Pre-Assessment";
                    break;
                case 'fatherhoodPostAssessment' :
                    return "Fatherhood Post-Assessment";
                    break;
                case 'motherhoodPreAssessment' :
                    return "Motherhood Pre-Assessment";
                    break;
                case 'motherhoodPostAssessment' :
                    return "Motherhood Post-Assessment";
                    break;
                case 'uricaAssessment' :
                    return "URICA Assessment";
                    break;

            }
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assessments.status').withTitle('Status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Created Date').renderWith(function (data) { return $filter('date')(data.assessments.created, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated Date').renderWith(function (data) { return $filter('date')(data.assessments.updated, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            var isDisabled = (data.assessments.status == 'Completed')?true:false;
            var isUrica = ((data.assessments.type == 'uricaAssessment')&& (data.assessments.status == 'Completed'))?true:false;
            var showUrica = ((data.assessments.type == 'uricaAssessment')&& (data.isActive))? true: false;
            var ngShow = (data.isActive)?true:false;
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Assessment" onclick="angular.element(this).scope().viewAssessmentByID(this.value)" value="'+data.assessments._id+'"><i class="glyphicon glyphicon-eye-open"></i> </button>' +
                '<button type="button" ng-show="'+ngShow+'" access="assessments.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Edit Assessment" onclick="angular.element(this).scope().getAssessmentByID(this.value)" value="'+data.assessments._id+'" ng-disabled="'+isDisabled+'"><i class="glyphicon glyphicon-edit"> </i></button>' +
                '<button type="button" access="assessments.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Assessment" onclick="angular.element(this).scope().deleteAssessment(this.value)" value="'+data.assessments._id+'"><i class="glyphicon glyphicon-remove"></i> </button>'+
                '<button type="button" ng-if="'+showUrica+'" access="uricaAssessment.write" class="btn btn-info btn-circle" tooltip-placement="top" tooltip="View URICA Results" onclick="angular.element(this).scope().getUricaScore(this.value)" value="'+data.assessments._id+'" ng-hide="'+!isUrica+'"><i class="glyphicon glyphicon-play"> </i></button> ';
        })
    ];

    $scope.dtInstanceASS = {};
    $scope.dtInstanceASSCall = function(instance) {
        $scope.dtInstanceASS = instance;
    };

    //get active participants for picklists
    ParticipantService.getActiveParticipants().then(function(res){
        $scope.participants = res.data;
    },function(err){
        toaster.pop({
            type: err.data.status || 'error',
            body: err.data.message || 'Something went wrong while loading participant list!',
            showCloseButton: true,
            timeout: 5000
        });
    });

    //get all participants for picklists
    ParticipantService.getParticipants().then(function(res){
        $scope.allParticipants = res.data;
    },function(err){
        toaster.pop({
            type: err.data.status || 'error',
            body: err.data.message || 'Something went wrong while loading participant list!',
            showCloseButton: true,
            timeout: 5000
        });
    });


    $scope.getSelfAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'selfassessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["selfassessment"]) {
                $scope.selfAssessmentQuestions = $scope.assessmentquestions["selfassessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };

    $scope.getMentalHealthAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'mentalhealth').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["mentalhealth"]) {
                $scope.mentalHealthAssmtQuests = $scope.assessmentquestions["mentalhealth"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getSocAndFamInfAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'socialandfamilialInf').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["socialandfamilialInf"]) {
                $scope.socAndFamInfAssmtQuests = $scope.assessmentquestions["socialandfamilialInf"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getSubsUseAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'substanceuse').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["substanceuse"]) {
                $scope.subsUseAssmtQuests = $scope.assessmentquestions["substanceuse"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getDirTraumaAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'directtraumaassessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["directtraumaassessment"]) {
                $scope.traumaAssessmentQuestions =  $scope.assessmentquestions["directtraumaassessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getLifeStabzAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'lifestabilizers').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["lifestabilizers"]) {
                $scope.lifeStabzAssmtQuests =  $scope.assessmentquestions["lifestabilizers"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.getCogAndBehThkingAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'cogandbehvlthinking').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["cogandbehvlthinking"]) {
                $scope.cogAndBehThkingAssmtQuests =  $scope.assessmentquestions["cogandbehvlthinking"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.fhPreAssmtQuests = [];
    $scope.getFHPreAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'fatherhoodPreAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["fatherhoodPreAssessment"]) {
                $scope.fhPreAssmtQuests =  $scope.assessmentquestions["fatherhoodPreAssessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.fhPostAssmtQuests = [];
    $scope.getFHPostAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'fatherhoodPostAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["fatherhoodPostAssessment"]) {
                $scope.fhPostAssmtQuests =  $scope.assessmentquestions["fatherhoodPostAssessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.mhPreAssmtQuests = [];
    $scope.getMHPreAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'motherhoodPreAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["motherhoodPreAssessment"]) {
                $scope.mhPreAssmtQuests =  $scope.assessmentquestions["motherhoodPreAssessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.mhPostAssmtQuests = [];
    $scope.getMHPostAssmtQuest = function () {
        $scope.showRnrMsg=true;
        $http.get('/assessmentquestions/getassessmentquestions/'+'motherhoodPostAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["motherhoodPostAssessment"]) {
                $scope.mhPostAssmtQuests =  $scope.assessmentquestions["motherhoodPostAssessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.uricaAssmtQuests = [];
    $scope.getUricaAssmtQuest = function () {
        $scope.showRnrMsg=false;
        $http.get('/assessmentquestions/getassessmentquestions/'+'uricaAssessment').then(function (res) {
            $scope.assessmentquestions = res.data;
            if($scope.assessmentquestions["uricaAssessment"]) {
                $scope.uricaAssmtQuests =  $scope.assessmentquestions["uricaAssessment"];
            }
        },function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while getting assessment questions',
                showCloseButton: true,
                timeout: 5000
            });
        })
    };
    $scope.currentPage = 0;
    $scope.subsUseCurrentPage=0;
    $scope.fhPreCurrentPage=0;
    $scope.fhPostCurrentPage=0;
    $scope.mhPreCurrentPage=0;
    $scope.mhPostCurrentPage=0;

    $scope.pageSize = 1;

    $scope.numberOfPages = function(questions){
        return Math.ceil(questions.length/$scope.pageSize);
    };


    $scope.updateSelfAssessAnswerValue = function(answer,id) {

        $scope.selfAssessmentQuestions.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateMenHealthAssmtAnsValue = function(answer,id) {

        $scope.mentalHealthAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateSocAndFamInfAssmtAnsValue = function(answer,id) {

        $scope.socAndFamInfAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateSubsUseAssmtAnsValue = function(answer,id) {

        $scope.subsUseAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateTraumaAssessAnswerValue = function(answer,id) {

        $scope.traumaAssessmentQuestions.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateLifeStabzAssmtAnsValue = function(answer,id) {

        $scope.lifeStabzAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateCogAndBehThkingAssmtAnsValue = function(answer,id) {

        $scope.cogAndBehThkingAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateFHPreAssmtAnsValue = function(answer,id) {

        $scope.fhPreAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateFHPostAssmtAnsValue = function(answer,id) {

        $scope.fhPostAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateMHPreAssmtAnsValue = function(answer,id) {

        $scope.mhPreAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateMHPostAssmtAnsValue = function(answer,id) {

        $scope.mhPostAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.updateUricaAssmtAnsVal = function(answer,id) {

        $scope.uricaAssmtQuests.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };


    $scope.updateEditAnswerValue = function(answer,id) {

        $scope.assessmentquestionsedit.category.forEach(function(b){
            b.questions.forEach(function (c) {
                if(c._id === id){
                    c.answer.forEach(function(d){
                        d.answered = answer === d;
                    })
                }
            })
        });
    };

    $scope.isValidAssessment = function (assessment, callback) {
        $scope.entry = 'enter';
        angular.forEach(assessment, function (assess) {
            angular.forEach(assess.questions, function (answer) {
                $scope.isAnswered = false;
                angular.forEach(answer.answer, function (isReq) {
                    if(isReq.answered){
                        $scope.isAnswered = true;
                    }
                });
                if(!$scope.isAnswered){
                    $scope.entry = 'exit';
                    return false;
                }
            });
            if($scope.entry == 'exit'){
                return false;
            }
        });
        callback($scope.entry);
    };

    $scope.addSelfAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.selfAssessmentQuestions, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Self Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.selfAssessmentQuestions,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.selfAssessmentQuestions, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Self Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.mentalHealthCond = {};
    //$scope.mentalHealthType.isReq = true;
    $scope.addMentalHealthAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.mentalHealthAssmtQuests, status, $scope.mentalHealthCond.hasPrevCurrentMH).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Mental Health Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $scope.mentalHealthCond = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                    if($scope.mentalHealthCond.hasPrevCurrentMH === true) {
                        $scope.isValidAssessment($scope.mentalHealthAssmtQuests,function (isValid) {
                            if(isValid === 'enter'){
                                AssessmentService.addAssessment($scope.participant.participantID, $scope.mentalHealthAssmtQuests, status, $scope.mentalHealthCond.hasPrevCurrentMH).then(function (res) {
                                    toaster.pop({
                                        type: 'success',
                                        body: 'Mental Health Assessment added successfully.',
                                        showCloseButton: true,
                                        timeout: 2000
                                    });
                                    $scope.participant = {};
                                    $scope.mentalHealthCond = {};
                                    $state.go("assessments.view_assessments");
                                }, function (err) {
                                    toaster.pop({
                                        type: 'error',
                                        body: err.data.message || 'Something went wrong.',
                                        showCloseButton: true,
                                        timeout: 2000
                                    });
                                });
                            } else {
                                toaster.pop({
                                    type: 'error',
                                    body: 'Please select an answer to all questions.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            }
                        });
                    } else if($scope.mentalHealthCond.hasPrevCurrentMH === false) {
                            AssessmentService.addAssessment($scope.participant.participantID, $scope.mentalHealthAssmtQuests, status, $scope.mentalHealthCond.hasPrevCurrentMH).then(function (res) {
                                toaster.pop({
                                    type: 'success',
                                    body: 'Mental Health Assessment added successfully.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                $scope.participant = {};
                                $scope.mentalHealthCond = {};
                                $state.go("assessments.view_assessments");
                            }, function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: err.data.message || 'Something went wrong.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addSocAndFamInfAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.socAndFamInfAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Social And Familial Influences Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.socAndFamInfAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.socAndFamInfAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Social And Familial Influences Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };
    $scope.substanceUseCond = {};
    //$scope.substanceUseType.isReq = true;
    $scope.addSubsUseAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.subsUseAssmtQuests, status, $scope.substanceUseCond.hasPrevCurrentSU).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Substance Use Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $scope.substanceUseCond = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                if($scope.substanceUseCond.hasPrevCurrentSU === true ){
                    $scope.isValidAssessment($scope.subsUseAssmtQuests,function (isValid) {
                        if(isValid === 'enter'){
                            AssessmentService.addAssessment($scope.participant.participantID, $scope.subsUseAssmtQuests, status, $scope.substanceUseCond.hasPrevCurrentSU).then(function (res) {
                                toaster.pop({
                                    type: 'success',
                                    body: 'Substance Use Assessment added successfully.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                $scope.participant = {};
                                $scope.substanceUseCond = {};
                                $state.go("assessments.view_assessments");
                            }, function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: err.data.message || 'Something went wrong.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            });
                        } else {
                            toaster.pop({
                                type: 'error',
                                body: 'Please select an answer to all questions.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    });
                } else if($scope.substanceUseCond.hasPrevCurrentSU === false ) {
                    AssessmentService.addAssessment($scope.participant.participantID, $scope.subsUseAssmtQuests, status, $scope.substanceUseCond.hasPrevCurrentSU).then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Substance Use Assessment added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.participant = {};
                        $scope.substanceUseCond = {};
                        $state.go("assessments.view_assessments");
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addTraumaAssessment = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.traumaAssessmentQuestions, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Direct Trauma Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.traumaAssessmentQuestions,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.traumaAssessmentQuestions, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Direct Trauma Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addLifeStabzAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.lifeStabzAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Life Stabilizers Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.lifeStabzAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.lifeStabzAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Life Stabilizers Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addCogAndBehThkingAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.cogAndBehThkingAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Cognitive and Behavioral Thinking Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.cogAndBehThkingAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.cogAndBehThkingAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Cognitive and Behavioral Thinking Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addFHPreAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPreAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Fatherhood Pre-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.fhPreAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPreAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Fatherhood Pre-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addFHPostAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPostAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Fatherhood Post-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.fhPostAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.fhPostAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Fatherhood Post-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addMHPreAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPreAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Motherhood Pre-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.mhPreAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPreAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Motherhood Pre-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.addMHPostAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPostAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Motherhood Post-Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.mhPostAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.mhPostAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'Motherhood Post-Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $state.go("assessments.view_assessments");
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.uricaAvgCalc = function (uricaData, callback) {
        $scope.uricaReadForChg = {
            cCont: 0,
            cAct: 0,
            cMaint: 0,
            cPreCont: 0,
            cWithoutPC: 0,
            uricaAvg: 0
        };
        $scope.precontemplationObj = {};
        $scope.precontemplationObj.analysis = [];

        $scope.contemplationObj = {};
        $scope.contemplationObj.analysis = [];

        $scope.actionObj = {};
        $scope.actionObj.analysis = [];

        $scope.maintenanceObj = {};
        $scope.maintenanceObj.analysis = [];
        if(!_.isEmpty(uricaData)){
            angular.forEach(uricaData, function(urica){
                if(urica.category == 'Pre-Contemplation'){
                    $scope.uricaReadForChg.cPreCont = Math.round(urica.categoryPer * 100)/100;
                    $scope.precontemplationObj = urica;
                } else{
                    $scope.uricaReadForChg.cWithoutPC += Math.round(urica.categoryPer * 100)/100;
                    switch (urica.category){
                        case 'Contemplation':
                            $scope.uricaReadForChg.cCont = Math.round(urica.categoryPer * 100)/100;
                            $scope.contemplationObj = urica;
                            break;
                        case 'Action':
                            $scope.uricaReadForChg.cAct = Math.round(urica.categoryPer * 100)/100;
                            $scope.actionObj = urica;
                            break;
                        case 'Maintenance':
                            $scope.uricaReadForChg.cMaint = Math.round(urica.categoryPer * 100)/100;
                            $scope.maintenanceObj = urica;
                            break;
                    }
                }
            });
            $scope.uricaReadForChg.uricaAvg = Math.round(($scope.uricaReadForChg.cWithoutPC - $scope.uricaReadForChg.cPreCont) * 100) / 100;
        }
        callback('success');
    };

    $scope.addUricaAssmt = function (status) {
        if ($scope.participant.participantID) {
            if (status === 'Pending') {
                AssessmentService.addAssessment($scope.participant.participantID, $scope.uricaAssmtQuests, status, true).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: ' Self-Sufficiency Assessment added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.participant = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                $scope.isValidAssessment($scope.uricaAssmtQuests,function (isValid) {
                    if(isValid === 'enter'){
                        AssessmentService.addAssessment($scope.participant.participantID, $scope.uricaAssmtQuests, status, true).then(function (res) {
                            toaster.pop({
                                type: 'success',
                                body: 'URICA Assessment added successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.participant = {};
                            $scope.urica = {};
                            $scope.urica.uricaQuestAns = [];
                            if(status === 'Completed'){
                                $scope.urica = res.data;
                                $scope.urica.uricaQuestAns = $scope.uricaAssmtQuests;
                                $scope.uricaAvgCalc($scope.urica.uricaAnalysis,function(uricaAvg){
                                    if(uricaAvg){
                                        $state.go("assessments.participant_uricascore");
                                    }
                                });
                            } else {
                                $state.go("assessments.view_assessments");
                            }
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Something went wrong.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Please select an answer to all questions.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Participant Not Selected',
                showCloseButton: true,
                timeout: 3000
            });
        }
    };

    $scope.cancelAssessment = function () {
        $scope.assessmentquestions = [];
        $scope.assessmentquestionsedit = [];
        $scope.selfandcaseQuest = {};
        $scope.selfandcaseQuestEdit = {};
        $scope.assessmentquestionsview = [];
        $scope.selfandcaseQuestView = {};
        $state.go("assessments.view_assessments");
    };

    $scope.getAllParticipantAssessments = function () {
        $http.get('/participants/assessment/getAllParticipantAssessments').then(function (res) {
            $scope.assessments = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body: 'Someting went wrong',
                showCloseButton: true,
                timeout: 3000
            });
        });
    };

    $scope.getAssessmentByID = function (id) {
        $http.get('/participants/assessment/' +id).then(function (res) {
            $scope.assessmentquestionsedit = res.data;
            $scope.selfandcaseQuestEdit.status = res.data.status;
            $scope.selfandcaseQuestEdit.type = res.data.type;
            if($scope.selfandcaseQuestEdit.type === 'mentalhealth' || $scope.selfandcaseQuestEdit.type === 'substanceuse'){
                $scope.selfandcaseQuestEdit.hasPrevCurrent = res.data.hasPrevCurrent;
            } else {
                //Set true for all others since other category doesn't have this question. Note: Update function is common for all.
                $scope.selfandcaseQuestEdit.hasPrevCurrent = true;
            }
            if($scope.selfandcaseQuestEdit.type === 'uricaAssessment'){
                $scope.showRnrMsgEdit = false;
            } else {
                $scope.showRnrMsgEdit = true;
            }
            $scope.selfandcaseQuestEdit.participantname = res.data.firstname+' '+ res.data.lastname;
            $state.go("assessments.participant_editassessment");
        },function (err) {
            toaster.pop({
                type: 'error',
                body: 'Someting went wrong',
                showCloseButton: true,
                timeout: 3000
            });
        })
    };

    $scope.viewAssessmentByID = function (id) {
        $http.get('/participants/assessment/' +id).then(function (res) {
            $scope.assessmentquestionsview = res.data;
            $scope.selfandcaseQuestView.status = res.data.status;
            $scope.selfandcaseQuestView.type = res.data.type;
            if($scope.selfandcaseQuestView.type === 'mentalhealth' || $scope.selfandcaseQuestView.type === 'substanceuse'){
                $scope.selfandcaseQuestView.hasPrevCurrent = res.data.hasPrevCurrent;
            } else {
                //Set true for all others since other category doesn't have this question.
                $scope.selfandcaseQuestView.hasPrevCurrent = true;
            }
            $scope.selfandcaseQuestView.participantname = res.data.firstname+' '+ res.data.lastname;
            $state.go("assessments.participant_viewassessment");
        },function (err) {
            toaster.pop({
                type: 'error',
                body: 'Someting went wrong',
                showCloseButton: true,
                timeout: 3000
            });
        })
    };

    $scope.updateAssessment = function (status) {
        if($scope.assessmentquestionsedit.category !== []){
            if (status === 'Pending') {
                $http.put('/participants/assessment/' + $scope.assessmentquestionsedit._id, {questions: $scope.assessmentquestionsedit,
                    status:status, hasPrevCurrent: $scope.selfandcaseQuestEdit.hasPrevCurrent}).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Assessment updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.assessmentquestionsedit = [];
                    $scope.selfandcaseQuestEdit = {};
                    $state.go("assessments.view_assessments");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            } else {
                if($scope.selfandcaseQuestEdit.hasPrevCurrent === true){
                    $scope.isValidAssessment($scope.assessmentquestionsedit.category,function (isValid) {
                        if(isValid === 'enter'){
                            $http.put('/participants/assessment/' + $scope.assessmentquestionsedit._id, {questions: $scope.assessmentquestionsedit,
                                status:status, hasPrevCurrent: $scope.selfandcaseQuestEdit.hasPrevCurrent}).then(function (res) {
                                toaster.pop({
                                    type: 'success',
                                    body: 'Assessment updated successfully.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                $scope.urica = {};
                                $scope.urica.uricaQuestAns = [];
                                if(($scope.selfandcaseQuestEdit.type == 'uricaAssessment')&& (status == 'Completed')){
                                    $scope.urica = res.data;
                                    $scope.urica.uricaQuestAns = $scope.assessmentquestionsedit?$scope.assessmentquestionsedit.category: [];
                                    $scope.uricaAvgCalc($scope.urica.uricaAnalysis,function(uricaAvg){
                                        if(uricaAvg){
                                            $state.go("assessments.participant_uricascore");
                                        }
                                    });
                                } else {
                                    $state.go("assessments.view_assessments");
                                }
                            }, function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: err.data.message || 'Something went wrong.',
                                    showCloseButton: true,
                                    timeout: 3000
                                });
                            });
                        } else {
                            toaster.pop({
                                type: 'error',
                                body: 'Please select an answer to all questions.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    });
                } else if($scope.selfandcaseQuestEdit.hasPrevCurrent === false) {
                    $http.put('/participants/assessment/' + $scope.assessmentquestionsedit._id, {questions: $scope.assessmentquestionsedit,
                        status:status, hasPrevCurrent: $scope.selfandcaseQuestEdit.hasPrevCurrent}).then(function (data) {
                        toaster.pop({
                            type: 'success',
                            body: 'Assessment updated successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.assessmentquestionsedit = [];
                        $scope.selfandcaseQuestEdit = {};
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select an answer to all questions.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        }
    };

    //Function used to delete Assessment by id
    $scope.deleteAssessment=function(id){
        ConfirmOnDelete.confirm("Are you sure want to delete assessment?", function (data) {
            if(data){
                $http.delete('/participants/assessment/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Assessment deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.dtInstanceASS.reloadData();
                    //$scope.getAllParticipantAssessments();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                });
            }
        });
    };

    //Function for RCCC calculation
    $scope.getUricaScore = function (id) {
        if(id){
            $http.get('/participants/assessment/urica/' +id).then(function (res) {
                $scope.urica = {};
                $scope.urica =res.data;
                $scope.uricaAvgCalc($scope.urica.uricaAnalysis,function(uricaAvg){
                    if(uricaAvg){
                        $state.go("assessments.participant_uricascore");
                    }
                });
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong',
                    showCloseButton: true,
                    timeout: 3000
                });
            })
        }
    };

    $scope.getUricaScorePdf = function (id) {
        if(id){
            $http.get('/participants/assessment/uricapdf/'+ id).success(function (res) {
                if(res.message == 'created'){
                    var popup_window = $window.open('/reports/downloadpdf/urica-analysis');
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
                    body: err.message || 'Unable to print PDF',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //upload participant's self assessment documents
    $scope.resetSelfAsmtDocForm = function () {
        $scope.selfAsmtDoc = {};
        $scope.selfAsmtDocs = [];
    };

    $scope.selfAsmtDoc = {};
    $scope.uploadSelfAsmtDoc = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.selfAsmtDoc.participantID+'/participants/document/selfassessment',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.selfAsmtDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getSelfAsmtDocs();
                $scope.selfAsmtDoc.fileName = null;
                $scope.selfAsmtDoc.document = null;
                form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //used to get participant's self assessment documents
    $scope.selfAsmtDocs = [];
    $scope.writeOption = true;
    $scope.getSelfAsmtDocs = function () {

        if($scope.selfAsmtDoc.participantID){

            //used to restrict write option for inactive participant in self assessment documents
            _.find($scope.allParticipants, function (part) {
                if ($scope.selfAsmtDoc.participantID == part._id) {
                    $scope.writeOption = part.isActive;
                }
            })

            $http.get($scope.selfAsmtDoc.participantID + '/participants/document/selfassessment').success(function (res) {
                $scope.selfAsmtDocs = res;
            });
        } else{
            $scope.selfAsmtDocs = [];
        }
    };

    //download participant's self assessment document by id
    $scope.downloadSelfAsmtDoc = function (id) {
        window.open('/participants/document/' + id);
    };

    //delete participant's self assessment document by id
    $scope.deleteSelfAsmtDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getSelfAsmtDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.downloadSelfAsmtTmplte = function () {
        var popup_window = $window.open('views/assessment/reentry_self_asmt.pdf');
        if (popup_window == null || typeof(popup_window)=='undefined') {
            toaster.pop({
                type: 'error',
                body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                showCloseButton: true,
                timeout: 5000
            });
        }
    };
    /*Assessment End*/

    //Referrals main grid
    $scope.dtOptionsRF = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/referral',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Referrals List',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsRF = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return $filter('partnameList')(data.participants); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Supplier').renderWith(function (data) { return $filter('supplierNameList')(data.suppliers); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Referral Date').renderWith(function (data) { return $filter('date')(data.date, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Referral" onclick="angular.element(this).scope().viewReferral(this.value)" value="'+data._id+'"><i class="glyphicon glyphicon-eye-open"></i></button>'+
                '<button type="button" access="referral.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Edit Referral" onclick="angular.element(this).scope().editReferral(this.value)" value="'+data._id+'"><i class="glyphicon glyphicon-edit"></i></button>'+
                '<button type="button" access="referral.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Referral" onclick="angular.element(this).scope().deleteReferral(this.value)" value="'+data._id+'"><i class="glyphicon glyphicon-remove"></i> </button>';
        })
    ];

    $scope.dtInstanceRF = {};
    $scope.dtInstanceRFCall = function(instance) {
        $scope.dtInstanceRF = instance;
    };

    $scope.suppliers=[];
    $http.get('/supplier').then(function (resp) {
        $scope.suppliers=resp.data;
    },function(err){
        toaster.pop({
            type: err.data.status || 'error',
            body: err.data.message || 'Something went wrong while loading supplier list!',
            showCloseButton: true,
            timeout: 5000
        });
    });

    $scope.getServices=function(){
        var supplierIDs=[];
        if($scope.referral.suppliersObj){
            $scope.referral.suppliersObj.map(function(supObj){
                supplierIDs.push(supObj._id);
            });
            $http.post('/supplier/services/filter',{sid:supplierIDs}).then(function (resp) {
                $scope.services=resp.data;
            },function(err){
                toaster.pop({
                    type: err.data.status || 'error',
                    body: err.data.message || 'Something went wrong while loading services list!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }else{
            $scope.services=[];
        }

    }

    $scope.getInitiatives=function(){
        var serviceIDs=[];
        var supplierIDs=[];
        if($scope.referral.servicesObj && $scope.referral.suppliersObj){
            $scope.referral.servicesObj.map(function(servObj){
                serviceIDs.push(servObj._id);
            });
            $scope.referral.suppliersObj.map(function(supObj){
                supplierIDs.push(supObj._id);
            });
            if(serviceIDs.length > 0 && supplierIDs.length > 0 ) {
                $http.post('/supplier/services/initiatives',{sid : serviceIDs, sup : supplierIDs}).then(function (resp) {
                    $scope.initiatives=resp.data;
                },function(err){
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message || 'Something went wrong while loading initiatives list!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            } else {
                $scope.initiatives=[];
            }
        } else {
            $scope.initiatives=[];
        }
    }

    //To check Referral date upto current date
    $scope.checkReferralDate = function (form, referralDate) {
        $scope.rflDate = $rootScope.stringToDateConversion(referralDate);
        $scope.rflTodayDate = new Date();
        $scope.rflTodayDate.setHours(0,0,0,0);
        if($scope.rflDate.getTime() === $scope.rflTodayDate.getTime() || $scope.rflDate < $scope.rflTodayDate ){
            form.date.$setValidity("invalidRflDate", true);
        }else{
            form.date.$setValidity("invalidRflDate", false);
        }
    }

    $scope.sendReferral=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.referral.participantsObj.forEach(function(obj){
                $scope.referral.participants.push(obj._id);
            });
            $scope.referral.suppliersObj.forEach(function(obj){
                $scope.referral.suppliers.push(obj._id);
            });

            Upload.upload({
                url: 'referral/',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.referral
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body:  resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.referral={};
                $scope.referral.participantsObj=[];
                $scope.referral.servicesObj=[];
                $scope.referral.suppliersObj=[];
                $scope.referral.initiativesObj=[];
                $scope.services=[];
                $scope.initiatives=[];
                $scope.referral.participants = [];
                $scope.referral.suppliers=[];
                $state.go("assessments.view_referrals");
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type:'error',
                    body: err.data.message || 'Something went wrong, please try again!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });

            /*$http.post('/referral/',$scope.referral).then(function(resp){
                toaster.pop({
                    type: 'success',
                    body:  resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.referral={};
                $scope.referral.participantsObj=[];
                $scope.referral.servicesObj=[];
                $scope.referral.suppliersObj=[];
                $scope.referral.initiativesObj=[];
                $scope.services=[];
                $scope.initiatives=[];
                $scope.referral.participants = [];
                $scope.referral.suppliers=[];
                $state.go("assessments.view_referrals");
                $scope.$broadcast('show-errors-reset');
            },function(err){
                toaster.pop({
                    type:'error',
                    body: err.data.message || 'Something went wrong while sending referral mail!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });*/
        }
    }

    $scope.listReferrals = function () {
        $http.get('/referral').then(function (res) {
            $scope.referrals = res.data;
        },function (err) {
            toaster.pop({
                type:'error',
                body: 'Error occurred during view referrals',
                showCloseButton: true,
                timeout: 5000
            });
        })
    }

    $scope.referralInfo={};
    $scope.viewReferral=function(id){
        $http.get('/referral/info/'+id).then(function (res) {
            $scope.referralInfo = res.data;
            $scope.referralInfo.date = $filter('date')($scope.referralInfo.date, 'MM-dd-yyyy');
            $scope.referralInfo.created = $filter('date')($scope.referralInfo.created, 'MM-dd-yyyy');
            $scope.referralInfo.updated = $filter('date')($scope.referralInfo.updated, 'MM-dd-yyyy');
            $state.go('assessments.view_referral');
        },function (err) {
            toaster.pop({
                type:'error',
                body: 'Something went wrong. Not able to get referral details!',
                showCloseButton: true,
                timeout: 5000
            });
        })
    }

    $scope.referraledit={};
    $scope.services=[];
    $scope.initiatives=[];

    $scope.editReferral=function(id){
        $http.get('/referral/'+id).then(function (res) {
            $scope.referraledit = res.data;
            $scope.referraledit.date = $filter('date')($scope.referraledit.date, 'MM-dd-yyyy');
            $scope.referraledit.participantsObj=$scope.referraledit.participants;
            $scope.referraledit.servicesObj=$scope.referraledit.services;
            $scope.referraledit.suppliersObj=$scope.referraledit.suppliers;
            $scope.referraledit.initiativesObj=$scope.referraledit.initiatives;
            $scope.referraledit.participants=[];
            $scope.referraledit.suppliers=[];
            $scope.referraledit.initiatives=[];
            $scope.referraledit.services=[];
            $scope.getServicesEdit();
            $scope.getInitiativesEdit();
            $state.go('assessments.edit_referral');
        },function (err) {
            toaster.pop({
                type:'error',
                body: 'Something went wrong. Not able to get referral details!',
                showCloseButton: true,
                timeout: 5000
            });
        })
    }
    $scope.getServicesEdit=function(){
        var supplierIDs=[];
        if($scope.referraledit.suppliersObj){
            $scope.referraledit.suppliersObj.map(function(supObj){
                supplierIDs.push(supObj._id);
            });
            $http.post('/supplier/services/filter',{sid:supplierIDs}).then(function (resp) {
                $scope.services=resp.data;
            },function(err){
                toaster.pop({
                    type: err.data.status || 'error',
                    body: err.data.message || 'Something went wrong while loading services list!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }else{
            $scope.services=[];
        }

    }

    $scope.getInitiativesEdit=function(){
        var serviceIDs = [];
        var supplierIDs = [];
        if($scope.referraledit.servicesObj && $scope.referraledit.suppliersObj){
            $scope.referraledit.servicesObj.map(function(servObj){
                serviceIDs.push(servObj._id);
            });
            $scope.referraledit.suppliersObj.map(function(supObj){
                supplierIDs.push(supObj._id);
            });
            if(serviceIDs.length > 0 && supplierIDs.length > 0 ) {
                $http.post('/supplier/services/initiatives', {sid: serviceIDs, sup:supplierIDs}).then(function (resp) {
                    $scope.initiatives = resp.data;
                }, function (err) {
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message || 'Something went wrong while loading initiatives list!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }
        }else{
            $scope.initiatives=[];
        }

    }

    $scope.referraledit.participants = [];
    $scope.referraledit.suppliers=[];

    $scope.updateReferral=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.referraledit.participantsObj.forEach(function(obj){
                $scope.referraledit.participants.push(obj._id);
            });
            $scope.referraledit.suppliersObj.forEach(function(obj){
                $scope.referraledit.suppliers.push(obj._id);
            });

            Upload.upload({
                url: 'referral/',
                method: 'PUT',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.referraledit
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body:  resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.referraledit={};
                $scope.referraledit.participantsObj=[];
                $scope.referraledit.servicesObj=[];
                $scope.referraledit.suppliersObj=[];
                $scope.referraledit.initiativesObj=[];
                $scope.services=[];
                $scope.initiatives=[];
                $scope.referraledit.participants = [];
                $scope.referraledit.suppliers=[];
                $state.go("assessments.view_referrals");
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type:'error',
                    body: err.data.message || 'Something went wrong, please try again!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    }

    $scope.deleteReferral=function(id){
        ConfirmOnDelete.confirm("Are you sure want to delete referral?", function (confirm) {
            if (confirm) {
                $http.delete('/referral/' + id).then(function (resp) {
                    $scope.dtInstanceRF.reloadData();
                    //$scope.listReferrals();
                    toaster.pop({
                        type: 'success',
                        body: resp.data.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong while deleting referral!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }
        });
    }

    //To download referral document
    $scope.downloadReferralDoc = function (id) {
        window.open('/referral/document/' +id)
    };

    $scope.assignedprograms = [];

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]);

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    //Contacts & Reviews main grid
    $scope.dtOptionsCR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reviews/getallreviews',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Contacts and Reviews List',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('category').withTitle('Category').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            return '<button type="button" class="btn btn-sm btn-warning" tooltip-placement="top" tooltip="Go to Reviews" onclick="angular.element(this).scope().getAllReviewsByView(this.value)" value="'+data._id+','+data.category+'">Go</button> ';
        })
    ];

    //Custody Review
    $scope.dtOptionsCustyReviw = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]);


    $scope.dtColumnDefsCustyReviw = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    //Program Review
    $scope.dtOptionsPgmReviw = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]);

    $scope.dtColumnDefsPgmReviw = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    //Case Management Review
    $scope.dtOptionsCaseMgmtReviw = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]);
        /*]).withOption('responsive', true);*/

    $scope.dtColumnDefsCaseMgmtReviw = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];


    /*
     LookupService.getAllAssessmentFrequency().then(function(res){
     $scope.assessmentfrequency =res.data;
     });

     $scope.getAssignedPrograms = function (participantID) {
     $http.get('/assessments/programs/'+ participantID).success(function (res) {
     $scope.assignedprograms = res;
     });
     }

     $scope.getAssignedParticipants = function () {
     $http.get('/assignedparticipants').success(function (res) {
     $scope.assignments = res;
     });
     }

     $scope.getAllAssessments = function () {
     $http.get('/assessments').success(function (res) {
     $scope.assessments = res;
     });
     }*/

    /* Time Spent With Client */

    $scope.times=["15 Minutes","30 Minutes","45 Minutes","1 Hour","1.25 Hours","1.5 Hours","1.75 Hours","2 Hours","2.25 Hours","2.5 Hours","2.75 Hours","3 Hours"];

    /* ---------------- Participatn Custody Review - Start  ----------------------*/
    $scope.common={};
    $scope.reviewParticipants=[];
    //Get participants who have review records
    $scope.getAllParticipantsReviews=function () {
        $http.get('/reviews/getallreviews').success(function (res){
            $scope.reviewList = res;
        });
    }

    $rootScope.activeTab = [];

    $rootScope.activeTab[0] = true;

    $scope.activateTab = function(index) {
        $rootScope.activeTab = [];
        $rootScope.activeTab[index] = true;
    }

    $scope.enableReadOnlyFlag=function () {
        $rootScope.activeTab = [];
        $rootScope.activeTab[0] = true;
        $scope.goFlag=false;
        $scope.readOnlyFlag=false;
        $scope.common.participantID = '';
        $scope.resetAllGrids();
        $scope.cancelReviewUpdate();
        $state.go("assessments.participant_reviews");
        $scope.partiStatus = true;
    }

    $scope.resetFlags=function(){
        if($scope.goFlag){
            $scope.readOnlyFlag=true;
        }else{
            $scope.readOnlyFlag=false;
        }
    }
    $scope.resetAllGrids = function () {
        $scope.custodyreviews = [];
        $scope.programreviews = [];
        $scope.casemgntreviews = [];
    }

    //$scope.getAllParticipantsReviews();
    $scope.goFlag=false;
    $scope.hideCReviewForm = false;
    $scope.cancelFormAction = function(){
        if($scope.goFlag == true){
            $scope.hideCReviewForm = true;
            $scope.hidePUpdateForm = true;
            $scope.hideCContactForm = true;
        }
    };
    $scope.$watch('goFlag',function(){
        $scope.hideCReviewForm = $scope.goFlag;
        $scope.hidePUpdateForm = $scope.goFlag;
        $scope.hideCContactForm = $scope.goFlag;
    });
    $scope.showAddForm = function(review){
        switch(review){
            case 'custody':
                $scope.hideCReviewForm = false;
                break;
            case 'program':
                $scope.hidePUpdateForm = false;
                break;
            case 'client':
                $scope.hideCContactForm = false;
                break;
        }
    };
    $scope.getAllReviewsByView=function (id) {
        $scope.common.participantID = id.split(',')[0];
        var category = id.split(',')[1];
        var tabPos = (category == 'Custody Review' ? 0 : category == 'Program Update' ? 1 : category == 'Client Contact' ? 2 : 0);
        $scope.activateTab(tabPos);
        $scope.readOnlyFlag = true;
        $scope.cancelReviewUpdate();
        $scope.getAllParticipantCustodyReview();
        $scope.getAllParticipantProgramReview();
        $scope.getAllCaseMgntReview();
        $scope.getRivwDocByTab();
        $scope.getAssignedInitByPart($scope.common.participantID, function (msg) {
            if(msg == 'success'){
                $scope.goFlag=true;
                $scope.hideCReviewForm = true;
                $scope.$broadcast('show-errors-reset');
                $state.go("assessments.participant_reviews");
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting initiative',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        })
    }
    $scope.cancelReviewUpdate = function () {
        $scope.cancelFormAction();
        $scope.custodyReviewedit = false;
        $scope.custodyReview= {};
        $scope.programReviewedit = false;
        $scope.programReview= {};
        $scope.viewCustodyReviewDetails = false;
        $scope.viewProgramReviewDetails = false;
        $scope.viewCaseMgntReviewDetails = false;
        $scope.caseMgntReviewEdit = false;
        $scope.caseMgntReview = {};
        $scope.assignedSupplierByInitPart = [];
        $scope.trackDetails = [];
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
    };

    $scope.getAllReviews=function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.getAllParticipantCustodyReview();
            $scope.getAllParticipantProgramReview();
            $scope.getAllCaseMgntReview();
            $scope.cancelReviewUpdate();
            $scope.goFlag=false;
            $scope.getRivwDocByTab();
            $scope.$broadcast('show-errors-reset');
        }
        else {
            $scope.custodyreviews = [];
            $scope.programreviews = [];
            $scope.casemgntreviews = [];
            $scope.cReviewDocs = [];
            $scope.pReviewDocs = [];
            $scope.cmReviewDocs = [];
            $scope.cReviewDoc = {};
            $scope.pReviewDoc = {};
            $scope.cmReviewDoc = {};
        }
    };

    $scope.getRivwDocByTab = function () {
        if($rootScope.activeTab.length > 0){
            switch ($rootScope.activeTab.indexOf(true)) {
                case 0:
                    $scope.getCRDocs();
                    break;
                case 1:
                    $scope.getPRDocs();
                    break;
                case 2:
                    $scope.getCMRDocs();
                    break;
                default:
            }
        }
    };

    $scope.custodyReview={};

    $scope.clearCusRevArrest=function(){
        $scope.custodyReview.newArrestInfo = '';
    }

    $scope.assignedInitByPart = [];

    //Get assigned initiative by participants
    $scope.getAssignedInitByPart = function (participantID, callback) {
        if(participantID){
            $http.get('/participants/assignments/initiative/' +participantID).then(function (res) {
                $scope.assignedInitByPart = res.data;
                if(callback){
                    callback('success');
                }
            },function (err) {
                if(callback){
                    callback('error');
                }
                $scope.assignedInitByPart = [];
                $scope.assignedSupplierByInitPart = [];
                $scope.trackDetails = [];
            })
        } else {
            $scope.assignedInitByPart = [];
            $scope.assignedSupplierByInitPart = [];
            $scope.trackDetails = [];
        }
    };

    $scope.assignedSupplierByInitPart = [];
    $scope.getSupplierByAssigendInitPart = function (participantID, initiativeID, callback) {
        if(participantID && initiativeID){
            $http.get('/participants/assignments/' +participantID+ '/'+initiativeID).then(function (res) {
                $scope.assignedSupplierByInitPart = res.data;
                if(callback){
                    callback('success');
                }
            },function (err) {
                if(callback){
                    callback('error');
                }
                $scope.assignedSupplierByInitPart = [];
                $scope.trackDetails = [];
            })
        } else {
            $scope.assignedSupplierByInitPart = [];
            $scope.trackDetails = [];
        }
    };

    $scope.trackDetails = [];
    $scope.getPgmReviewTracks = function (participantID, initiativeID, supplierID, callback) {
        if(participantID && initiativeID && supplierID){
            $http.get('/participants/assignments/track/' +participantID+ '/'+initiativeID+'/'+supplierID).then(function (res) {
                $scope.trackDetails = res.data;
                if(callback){
                    callback('success');
                }
            },function (err) {
                if(callback){
                    callback('error');
                }
                $scope.trackDetails = [];
            })
        } else {
            $scope.trackDetails = [];
        }
    };

    $scope.addCustodyReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if($scope.custodyReview.newArrest == 'No') {
                $scope.custodyReview.newArrestInfo = '';
            }
            if($scope.common.participantID == undefined || $scope.common.participantID == ''){
                toaster.pop({
                    type: 'error',
                    body: 'Participant Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            }else {
                $http.post('/' + $scope.common.participantID + '/participants/custodyreview', $scope.custodyReview).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant custody review added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.custodyReview = {};
                    $scope.custodyReviewedit = false;
                    $scope.getAllParticipantCustodyReview(form);
                    $scope.getAllParticipantsReviews();
                    $scope.getCstyRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Custody review insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    $scope.resetReviewForm = function () {
        /*$scope.common = {};*/
        $scope.custodyReview = {};
        $scope.programReview = {};
        $scope.caseMgntReview = {};
        $scope.cReviewDoc = {};
        $scope.pReviewDoc = {};
        $scope.cmReviewDoc = {};
        $scope.cancelReviewUpdate();
        $scope.$broadcast('show-errors-reset');
    }

    //update custody review of Participant
    $scope.updateCustodyReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if($scope.custodyReview.newArrest == 'No') {
                $scope.custodyReview.arrestInfo = '';
            }
            $http.put('/participants/custodyreview', $scope.custodyReview)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant custody review updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.custodyReviewedit = false;
                    $scope.custodyReview = {};
                    $scope.resetFlags();
                    $scope.getAllParticipantCustodyReview(form);
                    $scope.getCstyRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Custody review updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Custody Review by ID
    $scope.getCustodyReviewByID = function (id) {
        $scope.viewCustodyReviewDetails = false;
        $http.get('/participants/custodyreview/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.custodyReview = {};
                $scope.custodyReviewedit = false;
            }else {

                $scope.custodyReview = response;
                $scope.custodyReview.date = $filter('date')($scope.custodyReview.date, 'MM-dd-yyyy');
                $scope.readOnlyFlag = true;
                $scope.custodyReviewedit = true;
                $scope.hideCReviewForm = false;
            }
        });
    };

    $scope.viewCustodyReviewDetails = false;
    $scope.viewCustodyReviewByID = function (id) {
        $scope.viewCustodyReviewDetails = true;
        $http.get('/participants/custodyreview/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.custodyReview = {};
                $scope.custodyReviewedit = false;
            }else {

                $scope.custodyReview = response;
                $scope.custodyReview.date = $filter('date')($scope.custodyReview.date, 'MM-dd-yyyy');
                $scope.readOnlyFlag = true;
                $scope.custodyReviewedit = false;
                $scope.viewCustodyReviewDetails = true;
                $scope.hideCReviewForm = false;
            }
        });
    };

    $scope.setCustodyReview = function () {
        $scope.cancelFormAction();
        $scope.viewCustodyReviewDetails = false;
        $scope.custodyReview = {};
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
    }

    //Delete custody review of Participant
    $scope.deleteCustodyReview = function (id) {
        $scope.viewCustodyReviewDetails = false;
        $scope.custodyReviewedit = false;
        $scope.custodyReview = {};
        ConfirmOnDelete.confirm("Are you sure want to delete participant custody review?", function (data) {
            if(data){
                $http.delete('/participants/custodyreview/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant custody review deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });

                    $scope.getAllParticipantCustodyReview();
                    $scope.getCstyRivwAtchmtSuprtIds();
                    /*$scope.getAllParticipantsReviews();*/
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Custody review deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    $scope.partiStatus = true;
    //get all custody reviews of a participant
    $scope.getAllParticipantCustodyReview = function () {
        $http.get('/participants/getAllParticipantCustodyReview/' + $scope.common.participantID).success(function (response) {
            $scope.custodyreviews = response.custodyreviews;
            $scope.partiStatus = response.isActive;
            $scope.partiName = response.firstname+', '+response.lastname;

        });
    };

    //To get all custody reviews ID
    $scope.cstyRivwAtchmtSuprtIds = [];
    $scope.getCstyRivwAtchmtSuprtIds = function(){
        $http.get('/participants/cstyRivwAtchmtSuprtIds/' + $scope.common.participantID).then(function(res){
            $scope.cstyRivwAtchmtSuprtIds = res.data.reviewID;
        }, function (err) {
            $scope.cstyRivwAtchmtSuprtIds = [];
        });
    };

    //cancel upload Custody Review document
    $scope.cancelCRDocUpload = function(){
        $scope.cReviewDoc = {};
        $scope.$broadcast('show-errors-reset');
    }

    //upload participant's custody documents
    $scope.cReviewDoc = {};
    $scope.uploadCRDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.common.participantID+'/participants/document/custodyreview',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.cReviewDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getCRDocs();
                $scope.cReviewDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's custody documents
    $scope.cReviewDocs = [];
    $scope.getCRDocs = function () {
        if ($scope.common.participantID) {
            $http.get($scope.common.participantID + '/participants/document/custodyreview').success(function (res) {
                $scope.cReviewDocs = res;
                $scope.getCstyRivwAtchmtSuprtIds();
            });
        } else {
            $scope.cReviewDocs = [];
        }
    }

    //download participant's custody document by id
    $scope.downloadCRDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's custody document by id
    $scope.deleteCRDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCRDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    //To check Custody review date range upto current date
    $scope.checkCRDate = function (form) {
        $scope.crDate = $rootScope.stringToDateConversion($scope.custodyReview.date);
        $scope.crTodayDate = new Date();
        $scope.crTodayDate.setHours(0,0,0,0);
        if($scope.crDate.getTime() === $scope.crTodayDate.getTime() || $scope.crDate < $scope.crTodayDate ){
            form.date.$setValidity("invalidCRDate", true);
        }else{
            form.date.$setValidity("invalidCRDate", false);
        }
    };

    /* ---------------- Participatn Custody Review - End  ----------------------*/

    /* ---------------- Participant Program Review - Start  ----------------------*/

    $scope.programReview={};

    $scope.addProgramReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if($scope.common.participantID == undefined || $scope.common.participantID == ''){
                toaster.pop({
                    type: 'error',
                    body: 'Participant Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            }else {
                $http.post('/' + $scope.common.participantID + '/participants/programreview', $scope.programReview).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Program Update added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.programReview = {};
                    $scope.programReviewedit = false;
                    $scope.assignedSupplierByInitPart = [];
                    $scope.trackDetails = [];
                    $scope.getAllParticipantProgramReview(form);
                    $scope.getAllParticipantsReviews();
                    $scope.getPgmRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Program Update insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    //update program review of Participant
    $scope.updateProgramReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.put('/participants/programreview', $scope.programReview)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Program Update updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.programReviewedit = false;
                    $scope.programReview = {};
                    $scope.assignedSupplierByInitPart = [];
                    $scope.trackDetails = [];
                    $scope.resetFlags();
                    $scope.getAllParticipantProgramReview(form);
                    $scope.getPgmRivwAtchmtSuprtIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Program Update updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Program Review by ID
    $scope.getProgramReviewByID = function (id) {
        $scope.viewProgramReviewDetails = false;
        $http.get('/participants/programreview/' + id).then(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.programReview = {};
                $scope.programReviewedit = false;
            }else {
                $scope.programReview = response.data;
                $scope.programReview.date = $filter('date')($scope.programReview.date, 'MM-dd-yyyy');
                $scope.getAssignedInitByPart($scope.common.participantID, function (msg) {
                    if(msg == 'success'){
                        $scope.getSupplierByAssigendInitPart($scope.common.participantID,$scope.programReview.initiative, function (msg) {
                            if(msg == 'success'){
                                $scope.getPgmReviewTracks($scope.common.participantID,$scope.programReview.initiative,$scope.programReview.supplier, function (msg) {
                                    if(msg == 'success'){
                                        $scope.readOnlyFlag = true;
                                        $scope.programReviewedit = true;
                                        $scope.hidePUpdateForm = false;
                                    } else {
                                        toaster.pop({
                                            type: 'error',
                                            body: 'Something went wrong',
                                            showCloseButton: true,
                                            timeout: 2000
                                        });
                                    }
                                });
                            } else {
                                toaster.pop({
                                    type: 'error',
                                    body: 'Something went wrong',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            }
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Something went wrong',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });

            }
        }, function (err) {
            $scope.programReview = {};
            $scope.readOnlyFlag = false;
            $scope.programReviewedit = false;
            toaster.pop({
                type: 'error',
                body: 'Something went wrong',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.viewProgramReviewDetails = false;
    $scope.viewProgramReviewDetailsByID = function (id) {
        $scope.viewProgramReviewDetails = true;
        $http.get('/participants/programreview/' + id).then(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.programReview = {};
                $scope.programReviewedit = false;
                $scope.viewProgramReviewDetails = false;
            }else {
                $scope.programReview = response.data;
                $scope.programReview.date = $filter('date')($scope.programReview.date, 'MM-dd-yyyy');
                $scope.getAssignedInitByPart($scope.common.participantID, function (msg) {
                    if(msg == 'success'){
                        $scope.getSupplierByAssigendInitPart($scope.common.participantID,$scope.programReview.initiative, function (msg) {
                            if(msg == 'success'){
                                $scope.getPgmReviewTracks($scope.common.participantID,$scope.programReview.initiative,$scope.programReview.supplier, function (msg) {
                                    if(msg == 'success'){
                                        $scope.readOnlyFlag = true;
                                        $scope.programReviewedit = false;
                                        $scope.viewProgramReviewDetails = true;
                                        $scope.hidePUpdateForm = false;
                                    } else {
                                        toaster.pop({
                                            type: 'error',
                                            body: 'Something went wrong',
                                            showCloseButton: true,
                                            timeout: 2000
                                        });
                                    }
                                });
                            } else {
                                toaster.pop({
                                    type: 'error',
                                    body: 'Something went wrong',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                            }
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: 'Something went wrong',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                });

            }
        }, function (err) {
            $scope.programReview = {};
            $scope.readOnlyFlag = false;
            $scope.programReviewedit = false;
            $scope.viewProgramReviewDetails = false;
            toaster.pop({
                type: 'error',
                body: 'Something went wrong',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.setProgramReview = function () {
        $scope.assignedSupplierByInitPart = [];
        $scope.trackDetails = [];
        $scope.viewProgramReviewDetails = false;
        $scope.programReview = {};
        $scope.resetFlags();
        $scope.cancelFormAction();
        $scope.$broadcast('show-errors-reset');
    }


    //Delete custody review of Participant
    $scope.deleteProgramReview = function (id) {
        $scope.programReviewedit = false;
        $scope.viewProgramReviewDetails = false;
        $scope.programReview = {};
        ConfirmOnDelete.confirm("Are you sure want to delete participant Program Update?", function (data) {
            if(data){
                $http.delete('/participants/programreview/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Program Update deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantProgramReview();
                    $scope.getAllParticipantsReviews();
                    $scope.getPgmRivwAtchmtSuprtIds();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Program Update deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //get all custody reviews of a participant
    $scope.getAllParticipantProgramReview = function () {
        $http.get('/participants/getAllParticipantProgramReview/' + $scope.common.participantID).success(function (response) {
            $scope.programreviews = response.programreviews;
            $scope.partiStatus = response.isActive;
        });
    };

    //To get all program reviews support ID for attachments
    $scope.pgmRivwAtchmtSuprtIds = [];
    $scope.getPgmRivwAtchmtSuprtIds = function(){
        $http.get('/participants/pgmRivwAtchmtSuprtIds/' + $scope.common.participantID).then(function(res){
            $scope.pgmRivwAtchmtSuprtIds = res.data.reviewID;
        }, function (err) {
            $scope.pgmRivwAtchmtSuprtIds = [];
        });
    };

    //cancel upload Program Review document
    $scope.cancelPRDocUpload = function(){
        $scope.pReviewDoc = {};
        $scope.$broadcast('show-errors-reset');
    }

    //upload participant's Program documents
    $scope.pReviewDoc = {};
    $scope.uploadPRDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.common.participantID+'/participants/document/programreview',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.pReviewDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getPRDocs();
                $scope.pReviewDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's Program documents
    $scope.pReviewDocs = [];
    $scope.getPRDocs = function () {
        if ($scope.common.participantID) {
            $http.get($scope.common.participantID + '/participants/document/programreview').success(function (res) {
                $scope.pReviewDocs = res;
                $scope.getPgmRivwAtchmtSuprtIds();
            });
        } else {
            $scope.pReviewDocs = [];
        }
    }

    //download participant's Program document by id
    $scope.downloadPRDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Program document by id
    $scope.deletePRDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getPRDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //To check Program review date range upto current date
    $scope.checkPgmRDate = function (form) {
        $scope.pgmRDate = $rootScope.stringToDateConversion($scope.programReview.date);
        $scope.pgmRTodayDate = new Date();
        $scope.pgmRTodayDate.setHours(0,0,0,0);
        if($scope.pgmRDate.getTime() === $scope.pgmRTodayDate.getTime() || $scope.pgmRDate < $scope.pgmRTodayDate ){
            form.sdate.$setValidity("invalidPgmRDate", true);
        }else{
            form.sdate.$setValidity("invalidPgmRDate", false);
        }
    };

    /* ---------------- Participatn Program Review - End  ----------------------*/

    /* ---------------- Participant Case Mgnt Review - End  ----------------------*/

    $scope.users = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/user').success(function (res) {
            $scope.users = res;
        });
    }
    $scope.getAllUsers();

    $scope.caseMgntReview={};

    $scope.clearCost = function(){
        $scope.caseMgntReview.need = '';
        $scope.caseMgntReview.additionalCost = '';
        $scope.caseMgntReview.gdSource = '';
    };

    //To get lookup grant and donations source
    $scope.gdSources = [];
    $scope.getGDSources = function () {
        LookupService.getGDSources().then(function(res){
            $scope.gdSources = res.data;
        });
    };

    $scope.addCaseMgntReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if($scope.common.participantID == undefined || $scope.common.participantID == ''){
                toaster.pop({
                    type: 'error',
                    body: 'Participant Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            }else {
                $http.post('/' + $scope.common.participantID + '/participants/casemgntreview', $scope.caseMgntReview).then(function (data) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Client Contact added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.caseMgntReview = {};
                    $scope.caseMgntReviewEdit = false;
                    $scope.getAllCaseMgntReview(form);
                    $scope.getReviewIds();
                    $scope.getAllParticipantsReviews();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Client Contact insertion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }

    }

    //update program review of Participant
    $scope.updateCaseMgntReview = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.put('/participants/casemgntreview', $scope.caseMgntReview)
                .then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Client Contact updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.caseMgntReviewEdit = false;
                    $scope.caseMgntReview = {};
                    $scope.resetFlags();
                    $scope.getAllCaseMgntReview(form);
                    $scope.getReviewIds();
                    form.$setPristine();
                    form.$$parentForm.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Client Contact updation.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //get Program Review by ID
    $scope.getCaseMgntReviewByID = function (id) {
        $scope.viewCaseMgntReviewDetails = false;
        $http.get('/participants/casemgntreview/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.caseMgntReview = {};
                $scope.caseMgntReviewEdit = false;
            }else {
                $scope.caseMgntReview = response;
                $scope.caseMgntReview.date = $filter('date')($scope.caseMgntReview.date, 'MM-dd-yyyy');
                $scope.caseMgntReview.followUp = $filter('date')($scope.caseMgntReview.followUp, 'MM-dd-yyyy');
                $scope.readOnlyFlag = true;
                $scope.caseMgntReviewEdit = true;
                $scope.hideCContactForm = false;
            }
        });
    };

    $scope.viewCaseMgntReviewDetails = false;
    $scope.viewCaseMgntDetailsByID = function (id) {
        $scope.viewCaseMgntReviewDetails = true;
        $http.get('/participants/casemgntreview/' + id).success(function (response) {
            if(response.message == "ID_NOT_FOUND"){
                $scope.caseMgntReview = {};
                $scope.caseMgntReviewEdit = false;
            }else {

                $scope.caseMgntReview = response;
                $scope.caseMgntReview.date = $filter('date')($scope.caseMgntReview.date, 'MM-dd-yyyy');
                $scope.caseMgntReview.followUp = $filter('date')($scope.caseMgntReview.followUp, 'MM-dd-yyyy');
                $scope.readOnlyFlag = true;
                $scope.caseMgntReviewEdit = false;
                $scope.viewCaseMgntReviewDetails = true;
                $scope.hideCContactForm = false;
            }
        });
    };

    $scope.setCaseMgntReview = function () {
        $scope.cancelFormAction();
        $scope.viewCaseMgntReviewDetails = false;
        $scope.caseMgntReview = {};
        $scope.resetFlags();
        $scope.$broadcast('show-errors-reset');
    }


    //Delete custody review of Participant
    $scope.deleteCaseMgntReview = function (id) {
        $scope.caseMgntReviewEdit = false;
        $scope.viewCaseMgntReviewDetails = false;
        $scope.caseMgntReview = {};
        ConfirmOnDelete.confirm("Are you sure want to delete participant Client Contact?", function (data) {
            if(data){
                $http.delete('/participants/casemgntreview/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Participant Client Contact deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllParticipantProgramReview();
                    $scope.getAllParticipantsReviews();
                    $scope.getAllCaseMgntReview();
                    $scope.getReviewIds();
                    $scope.$broadcast('show-errors-reset');
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during Client Contact deletion.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    //get all custody reviews of a participant
    $scope.getAllCaseMgntReview = function () {
        $http.get('/participants/getAllCaseMgntReview/' + $scope.common.participantID).success(function (response) {
            $scope.casemgntreviews = response.caseMgntReviews;
            $scope.partiStatus = response.isActive;
        });
    };


    //cancel upload Case Mgmt Review document
    $scope.cancelCMRDocUpload = function(){
        $scope.cmReviewDoc = {};
        $scope.$broadcast('show-errors-reset');
    }

    //upload participant's Case Mgmt Review documents
    $scope.cmReviewDoc = {};
    $scope.uploadCMRDocument = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $scope.common.participantID+'/participants/document/casemgntreview',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.cmReviewDoc
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.cmReviewDoc = {};
                form.$setPristine();
                form.$$parentForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
                $scope.getCMRDocs();
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //used to get participant's Case Mgnt Review documents
    $scope.cmReviewDocs = [];
    $scope.getCMRDocs = function () {
        if($scope.common.participantID){
            $http.get($scope.common.participantID + '/participants/document/casemgntreview').success(function (res) {
                $scope.cmReviewDocs = res;
            });
            $scope.getReviewIds();
        } else {
            $scope.cmReviewDocs = [];
        }
    }
    $scope.cmReviewIds = [];
    $scope.getReviewIds = function(){
        $http.get('/participants/getAllCaseMgntReviewID/' + $scope.common.participantID).then(function(res){
            $scope.cmReviewIds = res.data.reviewID;
        }, function (err) {
            $scope.cmReviewIds = [];
        });
    };

    //download participant's Case Mgnt Review document by id
    $scope.downloadCMRDoc = function (id) {
        window.open('/participants/document/' + id);
    }

    //delete participant's Case Mgnt Review document by id
    $scope.deleteCMRDoc = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('participants/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getCMRDocs();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    function cmrDate_StrToDateConv(dateStr, callback) {
        if(dateStr){
            callback(new Date(dateStr.substring(6, 10),dateStr.substring(0, 2)-1,dateStr.substring(3, 5)));
        } else {
            callback('');
        }
    }
    
    //To check Client Contact date range upto current date
    $scope.checkCMRDate = function (form) {
        cmrDate_StrToDateConv($scope.caseMgntReview.date, function (dateSource) {
            if(dateSource){
                $scope.cmrDate = dateSource;
                $scope.cmrTodayDate = new Date();
                $scope.cmrTodayDate.setHours(0,0,0,0);
                if($scope.cmrDate.getTime() === $scope.cmrTodayDate.getTime() || $scope.cmrDate < $scope.cmrTodayDate ){
                    form.caseMgntDate.$setValidity("invalidCMRDate", true);
                }else{
                    form.caseMgntDate.$setValidity("invalidCMRDate", false);
                }
            } else {
                form.caseMgntDate.$setValidity("invalidCMRDate", true);
            }
        })
    };

    $scope.checkCMRFollowUp = function (form) {
        $scope.cmrfollowUp = $rootScope.stringToDateConversion($scope.caseMgntReview.followUp);
        $scope.aftercmrDate = $rootScope.stringToDateConversion($scope.caseMgntReview.date);
        if($scope.aftercmrDate){
            $scope.aftercmrDate.setDate($scope.aftercmrDate.getDate()+1);
        }
        if($scope.cmrfollowUp < $scope.aftercmrDate){
            form.followUp.$setValidity("invalidCMRFollowup", false);
        }else{
            form.followUp.$setValidity("invalidCMRFollowup", true);
        }
    };
    /* ---------------- Participant Case Mgnt Review - End  ----------------------*/

    //upload Forms and Templates documents
    $scope.formTmpt = {};
    $scope.uploadFormTmpt = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: '/clients/document/formstemplates',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.formTmpt
            }).then(function (resp) {
                toaster.pop({
                    type: 'success',
                    body: 'Document added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.getFormTmpts();
                $scope.formTmpt = {};
                form.$setPristine();
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Document upload failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    //To get Forms and Templates documents
    $scope.formTmpts = [];
    $scope.getFormTmpts = function () {
        $scope.formTmpt = {};
        if($rootScope.user.client.clientID){
            $http.get('/clients/document/formstemplates').success(function (res) {
                $scope.formTmpts = res;
            });
        } else{
            $scope.formTmpts = [];
        }
    }

    //download Forms and Templates document by id
    $scope.downloadFormTmpt = function (id) {
        window.open('/clients/document/download/' + id);
    }

    //delete Forms and Templates document by id
    $scope.deleteFormTmpt = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove the document?", function (data) {
            if (data) {
                $http.delete('/clients/document/' + id).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Document deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getFormTmpts();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Unable to  delete the document.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    };

    // Risk Analysis implementation
    $scope.genders = [];
    $scope.races = [];
    $scope.getPrcntGedrAndRce = function () {
        LookupService.getAllGender().then(function (res) {
            $scope.genders = res.data;
        });
        /*LookupService.getAllRaces().then(function (res) {
            $scope.races = res.data;
        });*/
    };

    $scope.riskAssmt = {};
    $scope.splPop = [];
    $scope.riskAssmt.specialPopulation = [];
    $scope.riskAssmt.violentOffense = {};
    $scope.riskAssmt.propertyOffense = {};
    $scope.riskAssmt.drugOffense = {};
    $scope.riskAssmt.publicOffense = {};
    $scope.prcntInfoForRnr = {};
    $scope.participantInfoCopy = {};

    $scope.scrollOnTop = function () {
        window.scrollTo(0, 0);
    };

    $scope.getPrcntInfoForRnr = function (analysis) {
        if(analysis === 'riskAnalysis'){
            if($scope.riskAssmt.participantID){
                $http.get('/participants/infoforRnr/'+$scope.riskAssmt.participantID).then(function (res) {
                    $scope.prcntInfoForRnr = res.data;
                    $scope.assignPrcntDetails(analysis);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || "Can't retrieve participant data.",
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        } else {
            if($scope.rnrAssmt.participantID._id){
                $http.get('/participants/infoforRnr/'+$scope.rnrAssmt.participantID._id).then(function (res) {
                    $scope.prcntInfoForRnr = res.data;
                    $scope.assignPrcntDetails(analysis);
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || "Can't retrieve participant data.",
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        }
    };
    var ones=['','one','two','three','four','five','six'];
    //var races=['White','Black','Other'];
    $scope.assignPrcntDetails = function (analysis) {
        if(!_.isEmpty($scope.prcntInfoForRnr)){
            if(analysis === 'riskAnalysis'){
                $scope.riskAssmt.gender = $scope.prcntInfoForRnr.gender;
                $scope.participantInfoCopy.gender = $scope.prcntInfoForRnr.gender;
                $scope.riskAssmt.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian') ? 'White' : ($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american') ? 'Black' : 'Other';
                $scope.participantInfoCopy.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian') ? 'White' : ($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american') ? 'Black' : 'Other';
                $scope.riskAssmt.dob = $filter('date')($scope.prcntInfoForRnr.birthdate, 'MM-dd-yyyy');
                $scope.participantInfoCopy.birthdate = $filter('date')($scope.prcntInfoForRnr.birthdate, 'MM-dd-yyyy');

                if($scope.prcntInfoForRnr.priorArrstsCount <= 6){
                    $scope.riskAssmt.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                    $scope.participantInfoCopy.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                } else if($scope.prcntInfoForRnr.priorArrstsCount <= 10){
                    $scope.riskAssmt.priorArrests = "ten";
                    $scope.participantInfoCopy.priorArrests = "ten";
                } else if($scope.prcntInfoForRnr.priorArrstsCount <= 15){
                    $scope.riskAssmt.priorArrests = "fifteen";
                    $scope.participantInfoCopy.priorArrests = "fifteen";
                } else if(($scope.prcntInfoForRnr.priorArrstsCount >= 16)) {
                    $scope.riskAssmt.priorArrests = "sixteen";
                    $scope.participantInfoCopy.priorArrests = "sixteen";
                }
            } else {
                $scope.rnrAssmt.gender = $scope.prcntInfoForRnr.gender;
                $scope.participantInfoCopy.gender = $scope.prcntInfoForRnr.gender;
                $scope.rnrAssmt.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian')?'White':($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american')?'Black':'Other';
                $scope.participantInfoCopy.race = ($scope.prcntInfoForRnr.race.toLowerCase() === 'white' || $scope.prcntInfoForRnr.race.toLowerCase() === 'caucasian')?'White':($scope.prcntInfoForRnr.race.toLowerCase() === 'black' || $scope.prcntInfoForRnr.race.toLowerCase() === 'african american')?'Black':'Other';
                $scope.rnrAssmt.dob = $filter('date')($scope.prcntInfoForRnr.birthdate, 'MM-dd-yyyy');
                $scope.participantInfoCopy.birthdate = $filter('date')($scope.prcntInfoForRnr.birthdate, 'MM-dd-yyyy');

                if($scope.prcntInfoForRnr.priorArrstsCount <= 6){
                    $scope.rnrAssmt.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                    $scope.participantInfoCopy.priorArrests = ones[$scope.prcntInfoForRnr.priorArrstsCount];
                } else if($scope.prcntInfoForRnr.priorArrstsCount <= 10){
                    $scope.rnrAssmt.priorArrests = "ten";
                    $scope.participantInfoCopy.priorArrests = "ten";
                } else if($scope.prcntInfoForRnr.priorArrstsCount <= 15){
                    $scope.rnrAssmt.priorArrests = "fifteen";
                    $scope.participantInfoCopy.priorArrests = "fifteen";
                } else if(($scope.prcntInfoForRnr.priorArrstsCount >= 16)) {
                    $scope.rnrAssmt.priorArrests = "sixteen";
                    $scope.participantInfoCopy.priorArrests = "sixteen";
                }
            }
        }
    };

    $scope.resetRiskValues = function(analysis, stat){
        if(analysis === 'riskAnalysis'){
            $scope.riskAssmt.type = '';
            $scope.riskAssmt.dob = '';
            $scope.riskAssmt.gender = '';
            $scope.riskAssmt.race = '';
            $scope.riskAssmt.ethnicity = '';
            $scope.riskAssmt.specialPopulation = [];
            $scope.splPop = [];
            $scope.riskAssmt.offense = '';
            $scope.riskAssmt.violentOffense = {};
            $scope.riskAssmt.propertyOffense = {};
            $scope.riskAssmt.drugOffense = {};
            $scope.riskAssmt.publicOffense = {};
            $scope.riskAssmt.priorArrests = '';
            $scope.riskAssmt.CHPoints = '';
            $scope.riskAssmt.CHCategory = '';
            $scope.riskAssmt.sentenceType = '';
            $scope.riskAssmt.sentenceLength = '';
            $scope.riskAssmt.supervisedRelease = '';
        } else {
            $scope.rnrAssmt.type = '';
            $scope.rnrAssmt.dob = '';
            $scope.rnrAssmt.gender = '';
            $scope.rnrAssmt.race = '';
            $scope.rnrAssmt.ethnicity = '';
            $scope.rnrAssmt.specialPopulation = [];
            $scope.splPop = [];
            $scope.rnrAssmt.offense = '';
            $scope.rnrAssmt.violentOffense = {};
            $scope.rnrAssmt.propertyOffense = {};
            $scope.rnrAssmt.drugOffense = {};
            $scope.rnrAssmt.publicOffense = {};
            $scope.rnrAssmt.priorArrests = '';
            $scope.rnrAssmt.CHPoints = '';
            $scope.rnrAssmt.CHCategory = '';
            $scope.rnrAssmt.sentenceType = '';
            $scope.rnrAssmt.sentenceLength = '';
            $scope.rnrAssmt.supervisedRelease = '';
        }
        $scope.assignPrcntDetails(analysis);
    };
    $scope.resetRiskForm = function(){
        $scope.riskAssmt = {};
        $scope.prcntInfoForRnr = {};
        $scope.participantInfoCopy = {};
        $scope.riskAssmt.resultRisk = [];
        $scope.splPop = [];
        $scope.riskAssmt.specialPopulation = [];
        $scope.riskAssmt.violentOffense = {};
        $scope.riskAssmt.propertyOffense = {};
        $scope.riskAssmt.drugOffense = {};
        $scope.riskAssmt.publicOffense = {};
    };

    $scope.assignPrcntInfoForRnr = function () {
        $scope.assignPrcntDetails();
    };
    $scope.rnrAssmt = {};
    $scope.rnrAssmt.specialPopulation = [];

    $scope.toggleSplPopulation = function(analysis, type){
        if(analysis === 'riskAnalysis'){
            var idx = $scope.riskAssmt.specialPopulation.indexOf(type);
            if (idx > -1) {
                $scope.riskAssmt.specialPopulation.splice(idx, 1);
            } else {
                $scope.riskAssmt.specialPopulation.push(type);
            }
        } else {
            var idx = $scope.rnrAssmt.specialPopulation.indexOf(type);
            if (idx > -1) {
                $scope.rnrAssmt.specialPopulation.splice(idx, 1);
            } else {
                $scope.rnrAssmt.specialPopulation.push(type);
            }
        }
    };
    $scope.addRiskAssessment = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if (($scope.riskAssmt.setting == 'federalFacility') || ($scope.riskAssmt.participantID &&  $scope.prcntInfoForRnr.priorArrstsCount && $scope.riskAssmt.priorArrests !='none')) {
                $http.post('/riskanalysis', $scope.riskAssmt).then(function (res) {
                    $scope.resetRiskForm();
                    toaster.pop({
                        type: 'success',
                        body: res.data.message || 'Risk Analysed Successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                    $scope.getRiskAssessmentByID(res.data.id+','+"Risk Analysis");
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                })
            } else{
                toaster.pop({
                    type: 'error',
                    body: 'No criminal justice history data available',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please answer all mandatory questions.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.riskAssessments = [];
    $scope.getRiskAssessments = function () {
        $http.get('/riskanalysis').then(function (res) {
            $scope.riskAssessments = res.data;
        }, function (err) {
            $scope.riskAssessments = [];
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
        })
    };

    $scope.riskAssessmentDet = {};
    $scope.riskResultSave = 'no';
    $scope.getRiskAssessmentByID = function (analysis) {

        $scope.analysisParams = analysis.split(',');
        $http.get('/prioranalyses/'+ $scope.analysisParams[0]+'/'+encodeURIComponent($scope.analysisParams[1])).then(function (res) {

            $scope.resetAssessmentsRnrDates();
            $scope.resetAssessmentsDates();
            switch ($scope.analysisParams[1]){
                case 'Risk Analysis':
                    $scope.riskAssessmentDet = res.data;
                    $scope.riskAssessmentDet.period = $scope.riskAssessmentDet.recPeriod.split("_")[1] + "-year " + $scope.riskAssessmentDet.recPeriod.split("_")[0];
                    $state.go("assessments.view_participant_riskanalysis");
                    break;
                case 'Need Analysis':
                    $scope.needAnalysisSubFunc(res, function (result) {
                        $scope.priorAnalysis = res.data.participant;
                        if(res.data.specialPie && res.data.specialPie.length > 0){
                            $scope.needSpecialPie = [];
                            $scope.subValuesSP = [];
                            $scope.needSpecialPie = res.data.specialPie;
                            $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                            $scope.redrawChartSP({
                                id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                                percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                            });
                        }
                        if(result){
                            $state.go('assessments.participant_needanalysis_report');
                        }
                    });
                    break;
                case 'Rnr Analysis':
                    $scope.rnrAnalysisSubFunc(res, function (result) {
                        $scope.priorAnalysis = res.data.participant;
                        if(res.data.needAnalysis.specialPie && res.data.needAnalysis.specialPie.length > 0){
                            $scope.needSpecialPie = [];
                            $scope.subValuesSP = [];
                            $scope.needSpecialPie = res.data.needAnalysis.specialPie;
                            $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                            $scope.redrawChartSP({
                                id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                                percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                            });
                        }
                        if(result){
                            $state.go('assessments.participant_rnranalysis_report');
                        }
                    });
                    break;
                default:

            }

        }, function (err) {
            $scope.riskAssessmentDet = {};
            toaster.pop({
                type: 'error',
                body: err.data.message || 'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
        })
    };

    $scope.saveAnalysis = function(id){
        if(id){
            $http.put('/riskanalysis', {"aid":id}).then(function(res){
                toaster.pop({
                    type: 'success',
                    body: res.data.message || 'Risk Analysis saved Successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.riskAssessmentDet.saved = true;
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.deleteAnalysis = function(analysis){
        if(analysis){
            ConfirmOnDelete.confirm("Are you sure want to delete analysis?",function(data){
                if(data){
                    $scope.analysisParams = analysis.split(',');
                    $http.delete('/prioranalyses/'+ $scope.analysisParams[0]+'/'+encodeURIComponent($scope.analysisParams[1])).then(function (res) {
                        $scope.getRiskAssessments();
                        toaster.pop({
                            type: 'success',
                            body: $scope.analysisParams[1]+ ' deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }, function (err) {
                        toaster.pop({
                            type: err.data.status || 'error',
                            body: err.data.message || 'Something went wrong!',
                            showCloseButton: true,
                            timeout: 5000
                        });
                    });
                };
            });
        }
    };

    //Need Anaylsis:
    $scope.dtOptionsNeedAnalysis = DTOptionsBuilder.newOptions()
        .withOption('order', [])
        /*.withDisplayLength(16)*/
        /*.withOption('bFilter', false)*/
        .withOption('paging', false)
        .withOption('searching', false)
        .withOption('responsive', true);

    $scope.dtColumnDefsNeed = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap')
        /*DTColumnDefBuilder.newColumnDef(-1).notSortable()*/
    ];

    $scope.needAnalysis = {};
    $scope.assessmentDates = [];

    $scope.resetNeedForm = function(){
        $scope.needAnalysis = {};
        $scope.needAnalysis.need = {};
    };

    $scope.resetAssessmentsDates = function () {
        $scope.needAnalysis.need = {
            cognitiveAndBeh: '',
            directTraumaAssmnt: '',
            lifeStabilizer: '',
            mentalHealth: '',
            selfAssessment: '',
            socialAndFamilialInf: '',
            substanceUse: '',
            vffiAssessmentType: '',
            vffiAssessmentDate: ''
        };
        $scope.selfAssessmentDates = [];
        $scope.mentalHealthDates = [];
        $scope.socialAndFamilialInfDates = [];
        $scope.substanceUseDates = [];
        $scope.directTraumaAssmntDates = [];
        $scope.lifeStabilizerDates = [];
        $scope.cognitiveAndBehDates = [];
        $scope.vffiAssessmentDates = [];
        $scope.riskFactorsMsg = [];
        $scope.needAnalysisBarChartConfig.xAxis.categories = [];
        $scope.needAnalysisBarChartConfig.series[0].data = [];
        $scope.strengthMsgs = [];
        $scope.needAnalysisRiskFactors = [];
        $scope.targetNeeds = [];
        //$scope.needAnalysisPieChartConfig.options.drilldown.series = [];
        $scope.needAnalysisPieChartConfig.series[0].data = [];
        $scope.subValues = [];
        $scope.needAnalysisSPieChartConfig.series[0].data = [];
        $scope.needAnalysisSPieDrillConfig.subtitle.text = '';
        $scope.needAnalysisSPieDrillConfig.series = [];
        $scope.subValuesSP = [];
        $scope.needSpecialPie = [];
    };

    $scope.resetAssessmentsRnrDates = function () {
        $scope.rnrAssmt.need = {
            cognitiveAndBeh: '',
            directTraumaAssmnt: '',
            lifeStabilizer: '',
            mentalHealth: '',
            selfAssessment: '',
            socialAndFamilialInf: '',
            substanceUse: '',
            vffiAssessmentType: '',
            vffiAssessmentDate: ''
        };
        $scope.selfAssessmentDates = [];
        $scope.mentalHealthDates = [];
        $scope.socialAndFamilialInfDates = [];
        $scope.substanceUseDates = [];
        $scope.directTraumaAssmntDates = [];
        $scope.lifeStabilizerDates = [];
        $scope.cognitiveAndBehDates = [];
        $scope.vffiAssessmentDates = [];
        $scope.riskFactorsMsg = [];
        $scope.needAnalysisBarChartConfig.xAxis.categories = [];
        $scope.needAnalysisBarChartConfig.series[0].data = [];
        $scope.strengthMsgs = [];
        $scope.needAnalysisRiskFactors = [];
        $scope.targetNeeds = [];
        $scope.needAnalysisPieChartConfig.series[0].data = [];
        $scope.subValues = [];
        $scope.needAnalysisSPieChartConfig.series[0].data = [];
        $scope.needAnalysisSPieDrillConfig.subtitle.text = '';
        $scope.needAnalysisSPieDrillConfig.series = [];
        $scope.subValuesSP = [];
        $scope.needSpecialPie = [];
    };

    $scope.getAssessmentDates = function (rnrAnalysis) {
        if(rnrAnalysis === 'needAnalysis'){
            $scope.resetAssessmentsDates();
            $http.get('/participants/assessment/dates/'+ $scope.needAnalysis.participantID._id+'/'+'All').then( function (res) {
                $scope.assessmentDates = res.data;
                angular.forEach($scope.assessmentDates, function (date) {
                    switch (date._id.category){
                        case "cogandbehvlthinking":
                            $scope.cognitiveAndBehDates = date.dates;
                            $scope.needAnalysis.need.cognitiveAndBeh = $scope.cognitiveAndBehDates !== [] ? $scope.cognitiveAndBehDates[0]: [];
                            break;
                        case "directtraumaassessment":
                            $scope.directTraumaAssmntDates = date.dates;
                            $scope.needAnalysis.need.directTraumaAssmnt = $scope.directTraumaAssmntDates !== [] ? $scope.directTraumaAssmntDates[0]: [];
                            break;
                        case "lifestabilizers":
                            $scope.lifeStabilizerDates = date.dates;
                            $scope.needAnalysis.need.lifeStabilizer = $scope.lifeStabilizerDates !== [] ? $scope.lifeStabilizerDates[0]: [];
                            break;
                        case "mentalhealth":
                            $scope.mentalHealthDates = date.dates;
                            $scope.needAnalysis.need.mentalHealth = $scope.mentalHealthDates !== [] ? $scope.mentalHealthDates[0]: [];
                            break;
                        case "selfassessment":
                            $scope.selfAssessmentDates = date.dates;
                            $scope.needAnalysis.need.selfAssessment = $scope.selfAssessmentDates !== [] ? $scope.selfAssessmentDates[0]: [];
                            break;
                        case "socialandfamilialInf":
                            $scope.socialAndFamilialInfDates = date.dates;
                            $scope.needAnalysis.need.socialAndFamilialInf = $scope.socialAndFamilialInfDates !== [] ? $scope.socialAndFamilialInfDates[0]: [];
                            break;
                        case "substanceuse":
                            $scope.substanceUseDates = date.dates;
                            $scope.needAnalysis.need.substanceUse = $scope.substanceUseDates !== [] ? $scope.substanceUseDates[0]: [];
                            break;
                        default:
                            $scope.resetAssessmentsDates();
                    }
                });
            }, function (err) {
                $scope.resetAssessmentsDates();
            })
        } else {
            $scope.resetAssessmentsRnrDates();
            $http.get('/participants/assessment/dates/'+ $scope.rnrAssmt.participantID._id+'/'+'All').then( function (res) {
                $scope.assessmentDates = res.data;
                angular.forEach($scope.assessmentDates, function (date) {
                    switch (date._id.category){
                        case "cogandbehvlthinking":
                            $scope.cognitiveAndBehDates = date.dates;
                            $scope.rnrAssmt.need.cognitiveAndBeh = $scope.cognitiveAndBehDates !== [] ? $scope.cognitiveAndBehDates[0]: [];
                            break;
                        case "directtraumaassessment":
                            $scope.directTraumaAssmntDates = date.dates;
                            $scope.rnrAssmt.need.directTraumaAssmnt = $scope.directTraumaAssmntDates !== [] ? $scope.directTraumaAssmntDates[0]: [];
                            break;
                        case "lifestabilizers":
                            $scope.lifeStabilizerDates = date.dates;
                            $scope.rnrAssmt.need.lifeStabilizer = $scope.lifeStabilizerDates !== [] ? $scope.lifeStabilizerDates[0]: [];
                            break;
                        case "mentalhealth":
                            $scope.mentalHealthDates = date.dates;
                            $scope.rnrAssmt.need.mentalHealth = $scope.mentalHealthDates !== [] ? $scope.mentalHealthDates[0]: [];
                            break;
                        case "selfassessment":
                            $scope.selfAssessmentDates = date.dates;
                            $scope.rnrAssmt.need.selfAssessment = $scope.selfAssessmentDates !== [] ? $scope.selfAssessmentDates[0]: [];
                            break;
                        case "socialandfamilialInf":
                            $scope.socialAndFamilialInfDates = date.dates;
                            $scope.rnrAssmt.need.socialAndFamilialInf = $scope.socialAndFamilialInfDates !== [] ? $scope.socialAndFamilialInfDates[0]: [];
                            break;
                        case "substanceuse":
                            $scope.substanceUseDates = date.dates;
                            $scope.rnrAssmt.need.substanceUse = $scope.substanceUseDates !== [] ? $scope.substanceUseDates[0]: [];
                            break;
                        default:
                            $scope.resetAssessmentsRnrDates();
                    }
                });
            }, function (err) {
                $scope.resetAssessmentsRnrDates();
            })
        }
    };

    $scope.vffiAssessmentDates = [];
    $scope.getVFFIAssessmentDates = function (analysisType, type) {
        if(type){
            if(analysisType === 'needAnalysis'){
                if($scope.needAnalysis.participantID._id){
                    $http.get('/participants/assessment/dates/'+ $scope.needAnalysis.participantID._id+'/'+type).then( function (res) {
                        $scope.vffiAssessmentDates = res.data.length > 0 ? res.data[0].dates : [];
                        $scope.needAnalysis.need.vffiAssessmentDate = [];
                        $scope.needAnalysis.need.vffiAssessmentDate = $scope.vffiAssessmentDates.length > 0 ? $scope.vffiAssessmentDates[0] : [];
                    }, function (err) {
                        $scope.vffiAssessmentDates = [];
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select participant',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            } else {
                if($scope.rnrAssmt.participantID._id){
                    $http.get('/participants/assessment/dates/'+ $scope.rnrAssmt.participantID._id+'/'+type).then( function (res) {
                        $scope.vffiAssessmentDates = res.data.length > 0 ? res.data[0].dates : [];
                        $scope.rnrAssmt.need.vffiAssessmentDate = [];
                        $scope.rnrAssmt.need.vffiAssessmentDate = $scope.vffiAssessmentDates.length > 0 ? $scope.vffiAssessmentDates[0] : [];
                    }, function (err) {
                        $scope.vffiAssessmentDates = [];
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select participant',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        } else {
            $scope.vffiAssessmentDates = [];
            $scope.needAnalysis.need.vffiAssessmentDate = [];
            $scope.rnrAssmt.need.vffiAssessmentDate = [];
        }
    };

    //Pie chart
    $scope.NAPChartDrillConfig =  {
        title: {
            text: 'Needs Result by Assessment Category'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: ''
        },
        plotOptions: {
            series: {
                dataLabels: {
                    enabled: true,
                    format: '{point.name}{point.name}'
                }
            }
        },
        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            /*pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'*/
        },
        options: {
            chart: {
                type: 'pie'
            },
            legend: {
                align: 'right',
                x: -70,
                verticalAlign: 'top',
                y: 20,
                floating: true,
                backgroundColor: (Highcharts.theme && Highcharts.theme.background2) || 'white',
                borderColor: '#CCC',
                borderWidth: 1,
                shadow: false
            },
             tooltip: {
                 headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                 pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
             },
            plotOptions: {
                column: {
                    stacking: 'normal',
                    dataLabels: {
                        enabled: true,
                        format: '{point.name} {point.name}',
                        color: (Highcharts.theme && Highcharts.theme.dataLabelsColor) || 'white',
                        style: {
                            textShadow: '0 0 3px black, 0 0 3px black'
                        }
                    }
                }
            }
        },
        series: []
    };

    $scope.needAnalysisPieChartConfig =  {
        title: {
            text: 'Needs Result by Assessment'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: 'Participant Need Analysis'
        },
        plotOptions: {
            series: {
                dataLabels: {
                    enabled: true,
                    format: '{point.name}{point.name}'
                }
            }
        },
        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            /*pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'*/
        },
        options: {
            chart: {
                type: 'pie'
            },
            legend: {
                align: 'right',
                x: -70,
                verticalAlign: 'top',
                y: 20,
                floating: true,
                backgroundColor: (Highcharts.theme && Highcharts.theme.background2) || 'white',
                borderColor: '#CCC',
                borderWidth: 1,
                shadow: false
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                column: {
                    stacking: 'normal',
                    dataLabels: {
                        enabled: true,
                        format: '{point.name} {point.name}',
                        color: (Highcharts.theme && Highcharts.theme.dataLabelsColor) || 'white',
                        style: {
                            textShadow: '0 0 3px black, 0 0 3px black'
                        }
                    }
                },
                series: {
                    cursor: 'pointer',
                    point: {
                        events: {
                            click: function () {
                                $scope.redrawChart(this);
                            }
                        }
                    }
                }
            }
        },
        series: [{
            name: 'Assessments',
            colorByPoint: true,
            data: []
        }]
    };

    /*Start ---------------- Sample Pie chart for VFFI client assessments*/
    $scope.needAnalysisSPieChartConfig =  {
        title: {
            text: 'Needs Results by VFFI Sections'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: 'Participant Need Analysis'
        },
        plotOptions: {
            series: {
                dataLabels: {
                    enabled: true,
                    allowOverlap: true,
                    format: '{point.name}{point.name}'
                }
            }
        },
        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            /*pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'*/
        },
        options: {
            chart: {
                type: 'pie'
            },
            legend: {
                align: 'right',
                x: -70,
                verticalAlign: 'top',
                y: 20,
                floating: true,
                backgroundColor: (Highcharts.theme && Highcharts.theme.background2) || 'Black',
                borderColor: '#CCC',
                borderWidth: 1,
                shadow: false
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                column: {
                    stacking: 'normal',
                    dataLabels: {
                        enabled: true,
                        allowOverlap: true,
                        format: '{point.name} {point.name}',
                        color: (Highcharts.theme && Highcharts.theme.dataLabelsColor) || 'Black',
                        style: {
                            textShadow: '0 0 3px black, 0 0 3px black'
                        }
                    }
                },
                series: {
                    cursor: 'pointer',
                    allowOverlap: true,
                    point: {
                        events: {
                            click: function () {
                                $scope.redrawChartSP(this);
                            }
                        }
                    }
                }
            }
        },
        series: [{
            name: 'VFFI Assessments',
            colorByPoint: true,
            data: []
        }]
    };

    //Drilldown
    $scope.needAnalysisSPieDrillConfig =  {
        title: {
            text: 'Needs Results by VFFI Subsections'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: ''
        },
        plotOptions: {
            series: {
                dataLabels: {
                    enabled: true,
                    format: '{point.name}{point.name}'
                }
            }
        },
        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            /*pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y:.2f}%</b> of total<br/>'*/
        },
        options: {
            chart: {
                type: 'pie'
            },
            legend: {
                align: 'right',
                x: -70,
                verticalAlign: 'top',
                y: 20,
                floating: true,
                backgroundColor: (Highcharts.theme && Highcharts.theme.background2) || 'white',
                borderColor: '#CCC',
                borderWidth: 1,
                shadow: false
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> of total<br/>'
            },
            plotOptions: {
                column: {
                    stacking: 'normal',
                    dataLabels: {
                        enabled: true,
                        format: '{point.name} {point.name}',
                        color: (Highcharts.theme && Highcharts.theme.dataLabelsColor) || 'white',
                        style: {
                            textShadow: '0 0 3px black, 0 0 3px black'
                        }
                    }
                }
            }
        },
        series: []
    };
    /*End ------------------ Sample Pie chart for VFFI client assessments*/

    $scope.redrawChart = function(category, apply){
        if(category.percentage > 0){
            $scope.showSubChart = true;
            $scope.NAPChartDrillConfig.subtitle.text = category.id;
            var data = [];
            angular.forEach($scope.subValues, function(value){
                if(value.id == category.id) {
                    data = value.data;
                }
            });
            $scope.NAPChartDrillConfig.series = [{name:category.id,data:data}];

        } else {
            $scope.showSubChart = false;
        }
        if(!$scope.$$phase) {
            $scope.$apply();
        }
    };

    $scope.redrawChartSP = function(category, apply){
        if(category.percentage > 0){
            $scope.showSubChartSP = true;
            $scope.needAnalysisSPieDrillConfig.subtitle.text = category.id;
            var dataTemp = [];
            angular.forEach($scope.subValuesSP, function(value){
                if(value.id == category.id) {
                    dataTemp = value.data;
                }
            });
            $scope.needAnalysisSPieDrillConfig.series = [{name:category.id,data:dataTemp}];
        } else {
            $scope.showSubChartSP = false;
        }
        if(!$scope.$$phase) {
            $scope.$apply();
        }
    };

    $scope.needAnalysisBarChartConfig = {
        loading: true,
        options: {
            chart: {
                type: 'column'
            }
        },
        title: {
            text: 'Target Needs'
        },
        xAxis: {
            /*title: {
                text: 'Target Need'
            },*/
            categories: []
        },
        yAxis: {
            min: 0,
            max: 25,
            title: {
                text: 'Weighted Percentage of Need'
            }
        },
        plotOptions: {
            column: {
                stacking: 'normal',
                dataLabels: {
                    enabled: true
                }
            }
        },
        series: [{
            name: "Target Need",
            colorByPoint: true,
            data: []

        }]
    };

    $scope.generateNeedAnalysisGrid = function (result, callback) {
        $scope.needAnalysisSubCategory = [];
        $scope.needAnalysisType = [];
        $scope.totOfTypePer = 0;
        $scope.needAnalysisStrengths = [];
        $scope.needAnalysisRiskFactors = [];

        angular.forEach(result, function (type){
            $scope.typeObj = {
                type: '',
                typePer: 0,
                noofCategory: 0,
                totOfSubCategoryPer: 0
            };
            angular.forEach(type.needAnalysis, function (subCategory){
                $scope.tempObj = {
                    category: '',
                    categoryPer: 0,
                    type: '',
                    categoryPerTooltip: 0
                };
                $scope.tempObj.category = subCategory.category;
                if(subCategory.categoryPercentage < 0){
                    $scope.tempObj.categoryPer = 0;
                    $scope.assignStrengths(subCategory, function(strength){
                        if(strength){
                            $scope.needAnalysisStrengths.push({category: subCategory.category, type: subCategory.type, strengthMsg: strength});
                        }
                    });
                    $scope.tempObj.categoryPerTooltip = 'Strength';
                } else {
                    $scope.tempObj.categoryPer = Math.round(subCategory.categoryPercentage * 100)/100;
                    $scope.tempObj.categoryPerTooltip = subCategory.categoryPercentage;
                }
                $scope.typeObj.totOfSubCategoryPer = $scope.typeObj.totOfSubCategoryPer + $scope.tempObj.categoryPer;
                $scope.tempObj.type = type.mainType;
                $scope.typeObj.noofCategory += 1;
                $scope.needAnalysisSubCategory.push($scope.tempObj);
            });
            $scope.typeObj.type = type.mainType;
            $scope.typeObj.typePer = Math.round(($scope.typeObj.totOfSubCategoryPer / $scope.typeObj.noofCategory)*100)/100;
            $scope.needAnalysisType.push($scope.typeObj);
            $scope.totOfTypePer = $scope.totOfTypePer + $scope.typeObj.typePer;
        });
        $scope.needAnalysisSubCategory = $filter('orderBy')($scope.needAnalysisSubCategory, '-categoryPer');
        $scope.needAnalysisType = $filter('orderBy')($scope.needAnalysisType, '-typePer');

        callback({subCategory: $scope.needAnalysisSubCategory,
            category: $scope.needAnalysisType,
            totOfTypePer: $scope.totOfTypePer
        });
    };

    $scope.subValues = [];

    $scope.generateNeedAnalysisPie = function (gridData, callback) {
        $scope.needAnalysisPieChartConfig.series[0].data = [];
        $scope.subValues = [];
        $scope.mainPiePer = 0;
        $scope.mainPiePer = (gridData.totOfTypePer> 0)? Math.round((100/gridData.totOfTypePer)*100)/100: 0;
        angular.forEach(gridData.category, function (type){
            $scope.tempPiePer = type.type+':'+Math.round((type.typePer * $scope.mainPiePer) * 100)/ 100+"%";
            $scope.tempPiePerID = type.type+'('+Math.round((type.typePer * $scope.mainPiePer) * 100)/ 100+"%)";
            $scope.tempObj = {
                id : $scope.tempPiePerID,
                name: $scope.tempPiePer,
                visible: true,
                y: Math.round((type.typePer * $scope.mainPiePer) * 100)/ 100
            };
            $scope.needAnalysisPieChartConfig.series[0].data.push($scope.tempObj);
            var subObj = {
                id :$scope.tempPiePerID,
                name: $scope.tempPiePer,
                data: []
            };
            $scope.subCategoryPiePer = 0;
            $scope.subCategoryPiePer = ($scope.tempObj.y/type.totOfSubCategoryPer)*100/100;
            /*$scope.subCategoryPiePer = Math.round(($scope.tempObj.y/type.totOfSubCategoryPer)*100)/100;*/
            angular.forEach(gridData.subCategory, function (subtype){
                if ((type.type === subtype.type)&&(type.typePer > 0)) {
                    var subCategoryPiePer = (subtype.categoryPer * $scope.subCategoryPiePer) * 100/ 100;
                    /*var subCategoryPiePer = Math.round((subtype.categoryPer * $scope.subCategoryPiePer) * 100)/ 100;*/
                    subCategoryPiePer = (subCategoryPiePer > 0)?subCategoryPiePer.toFixed(2) : 0;
                    subObj.data.push({name:subtype.category+":"+subCategoryPiePer+"%", y:parseFloat(subCategoryPiePer)});
                }
            });
            $scope.subValues.push(subObj);
        });
        callback('success');
    };

    $scope.generateNeedAnalysisSP = function (typeData, callback) {
        $scope.needAnalysisSPieChartConfig.series[0].data = [];
        $scope.needAnalysisSP = [];
        $scope.subValuesSP = [];
        $scope.needAnalysisSPTot = 0;
        $scope.needAnalysisSPlength = 0;
        angular.forEach(typeData, function (type){
            $scope.typeObj = {};
            $scope.typeObj.subType = [];
            $scope.typeObj.totPercentage = 0;
            angular.forEach(type.needAnalysis, function (subType){
                $scope.subTypeObj = {
                    type: type.mainType,
                    category: subType.category,
                    categoryPercentage: subType.categoryPercentage
                };
                $scope.typeObj.subType.push($scope.subTypeObj);
                $scope.typeObj.totPercentage =  $scope.typeObj.totPercentage + subType.categoryPercentage;
            });
            $scope.typeObj.mainType =  type.mainType;
            $scope.typeObj.totPercentageRaw =  $scope.typeObj.totPercentage;
            $scope.typeObj.totPercentage =  Math.round($scope.typeObj.totPercentage/($scope.typeObj.subType.length));
            $scope.needAnalysisSPTot +=  $scope.typeObj.totPercentage;
            $scope.needAnalysisSPlength += 1;

            $scope.needAnalysisSP.push($scope.typeObj);
        });

        //convert maintype percentage into 100%
        $scope.mainTypeCP = (100/$scope.needAnalysisSPTot);

        angular.forEach($scope.needAnalysisSP, function (type){
            $scope.tempSPiePer = type.mainType+':'+Math.round((type.totPercentage * $scope.mainTypeCP) * 100)/ 100+"%";
            $scope.tempSPiePerID = type.mainType+'('+Math.round((type.totPercentage * $scope.mainTypeCP) * 100)/ 100+"%)";
            $scope.tempObj = {
                id : $scope.tempSPiePerID,
                name: $scope.tempSPiePer,
                visible: true,
                y: Math.round((type.totPercentage * $scope.mainTypeCP) * 100)/ 100
            };
            $scope.needAnalysisSPieChartConfig.series[0].data.push($scope.tempObj);
            var subObj = {
                id :$scope.tempSPiePerID,
                name: $scope.tempSPiePer,
                data: []
            };
            $scope.subCategoryPiePer = 0;
            $scope.subCategoryPiePer = ($scope.tempObj.y/type.totPercentageRaw)*100/100;
            /*$scope.subCategoryPiePer = Math.round((type.totPercentageRaw/type.totPercentage)*100)/100;*/
            angular.forEach(type.subType, function (subtype){
                if ((type.mainType === subtype.type) && (type.totPercentageRaw > 0)) {
                    var subCategoryPiePer = (subtype.categoryPercentage * $scope.subCategoryPiePer) * 100/ 100;
                    /*var subCategoryPiePer = Math.round((subtype.categoryPercentage / $scope.subCategoryPiePer) * 100)/ 100;*/
                    subCategoryPiePer = (subCategoryPiePer > 0)?subCategoryPiePer.toFixed(2) : 0;
                    subObj.data.push({name:subtype.category+":"+subCategoryPiePer+"%", y:parseFloat(subCategoryPiePer)});
                }
            });
            $scope.subValuesSP.push(subObj);
        });
    };

    $scope.assignSpecialMsgs = function (category, callback) {
        $scope.tempObj = {};
        $scope.tempObj = category;

        switch ($scope.tempObj.category){
            case "Mental Health":
                $scope.tempObj.targetNeedText = "Mental Health";
                $scope.tempObj.specialMsg = "The presence of a mental health condition or co-occurring condition can often impact other criminogenic" +
                    " needs and risk areas, and those individuals often respond differentially to treatments for general offender populations";
                callback($scope.tempObj);
                break;

            case "Antisocial/pro-criminal peers/family":
                $scope.tempObj.targetNeedText = "Antisocial peers/family";
                $scope.tempObj.riskFactor = "Close association with pro-criminal others";
                callback($scope.tempObj);
                break;

            case "Antisocial personality pattern":
                $scope.tempObj.targetNeedText = "Antisocial personality pattern";
                $scope.tempObj.riskFactor = "Aggressive/Hedonistic Behavior";
                callback($scope.tempObj);
                break;

            case "Antisocial cognitions":
                $scope.tempObj.targetNeedText = "Antisocial/ criminal thinking pattern";
                $scope.tempObj.riskFactor = "Pro-criminal cognition/attitudes";
                callback($scope.tempObj);
                break;

            case "Substance Use":
                $scope.tempObj.targetNeedText = "Substance Use";
                callback($scope.tempObj);
                break;

            case "Marital/relationship":
                $scope.tempObj.targetNeedText = "Relationship with partner";
                var ansCMsg = "Unstable intimate relationship/partner with anti-social influence";
                var msg = "Unstable intimate relationship";
                _.forEach($scope.needAnalysisAnswers,function(ans){
                    if(ans.name === 'Partner with anti-social history' && ans.answered === true){
                        msg = ansCMsg;
                        return false;
                    }
                });
                $scope.tempObj.riskFactor = msg;
                callback($scope.tempObj);
                break;

            case "Dependents":
                $scope.tempObj.targetNeedText = "Relationship with children";
                callback($scope.tempObj);
                break;

            case "Family/social support":
                $scope.tempObj.targetNeedText = "Relationship with Family";
                $scope.tempObj.riskFactor = "Weak Family/Social Support";
                callback($scope.tempObj);
                break;

            case "Leisure and/or recreation":
                $scope.tempObj.targetNeedText = "Leisure and/or recreation";
                $scope.tempObj.riskFactor = "Lack of recreational/leisure activities";
                callback($scope.tempObj);
                break;

            case "Employment":
                $scope.tempObj.targetNeedText = "Employment/ job readiness skills";
                callback($scope.tempObj);
                break;

            case "Housing":
                $scope.tempObj.targetNeedText = "Housing";
                callback($scope.tempObj);
                break;

            case "Finances":
                $scope.tempObj.targetNeedText = "Ability to manage finances";
                callback($scope.tempObj);
                break;

            case "Education":
                $scope.tempObj.targetNeedText = "Lack of education";
                callback($scope.tempObj);
                break;

            default:
                callback($scope.tempObj = {});
        }
    };

    $scope.assignStrengths = function (category, callback) {
        switch (category.category){
            case "Mental Health":
                callback("No mental health issues identified");
                break;

            case "Antisocial/pro-criminal peers/family":
                callback("Pro-social peers/family");
                break;

            case "Antisocial personality pattern":
                callback("Lifestyle conducive to pro-social behavior");
                break;

            case "Antisocial cognitions":
                callback("Attitudes conducive to pro-social behavior");
                break;

            case "Substance Use":
                callback("No alcohol or substance dependence identified");
                break;

            case "Marital/relationship":
                var ansDMsg = "Strong/pro-social intimate relationship.";
                var msg = "Strong intimate relationship";
                _.forEach($scope.needAnalysisAnswers,function(ans){
                   if(ans.name === 'Partner has pro-social influence' && ans.answered === true){
                       msg = ansDMsg;
                       return false;
                   }
                });
                callback(msg);
                break;

            case "Dependents":
                callback("Relationship with children");
                break;

            case "Family/social support":
                callback("Strong family/social support");
                break;

            case "Leisure and/or recreation":
                callback("Involvement in pro-social activities");
                break;

            case "Employment":
                callback("Employed/Job Ready");
                break;

            case "Housing":
                callback("Stable housing");
                break;

            case "Finances":
                callback("Financial stability");
                break;

            case "Education":
                callback("Education");
                break;
            default:
                callback('');
        }
    };

    $scope.generateNeedAnalysisBar = function (gridData, callback) {
        $scope.targetNeeds = [];
        angular.forEach(gridData.subCategory,function(subtype){
            $scope.targetNeedObj = {};
            $scope.targetNeedObj = subtype;
            if(subtype.categoryPer < 0){
                $scope.targetNeedObj.targetNeedPer = 0;
                $scope.targetNeeds.push($scope.targetNeedObj);
            } else {
                switch (subtype.type) {
                    case "Mental Health":
                        $scope.targetNeedObj.targetNeedPer = 25 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Direct Trauma":
                        $scope.targetNeedObj.targetNeedPer = 20 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Substance Use":
                        $scope.targetNeedObj.targetNeedPer = 15 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Life Stabilizers":
                        $scope.targetNeedObj.targetNeedPer = 15 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Social and Familial Influences":
                        $scope.targetNeedObj.targetNeedPer = 15 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                    case "Cognitive and Behavioral Thinking":
                        $scope.targetNeedObj.targetNeedPer = 10 / (100 / subtype.categoryPer);
                        $scope.targetNeeds.push($scope.targetNeedObj);
                        break;
                }
            }
        });
        $scope.targetNeeds = $filter('orderBy')($scope.targetNeeds, '-targetNeedPer');

        $scope.targetNeedIndex = 0;
        $scope.riskFactorsMsg = [];
        $scope.tempCategoryPer = 0;
        $scope.mentalSubstanceIndicator = 0;

        //To find Top 6 categories
        angular.forEach($scope.targetNeeds,function(target){
            if(target.categoryPerTooltip !== 'Strength'){
                if($scope.targetNeedIndex < 6){
                    if((target.category !== 'Direct Trauma') && (target.category !== 'History of antisocial/violent behavior')){
                        if((target.category === 'Mental Health') || (target.category === 'Substance Use')){
                            $scope.mentalSubstanceIndicator += 1;
                        }
                        $scope.targetNeedIndex += 1;
                        $scope.targetNeedObj = {};
                        $scope.targetNeedObj = target;
                        $scope.tempCategoryPer = target.categoryPer;
                        $scope.assignSpecialMsgs($scope.targetNeedObj, function (targetNeed) {
                            if(targetNeed){
                                $scope.needAnalysisRiskFactors.push(targetNeed);
                            }
                        })
                    } else {
                        if(target.category === 'Direct Trauma'){
                            $scope.riskFactorObj = {};
                            $scope.riskFactorObj.riskFactor = "History of trauma";
                            $scope.riskFactorsMsg.push($scope.riskFactorObj);
                        } else {
                            $scope.riskFactorObj = {};
                            $scope.riskFactorObj.riskFactor = "Early onset of antisocial/aggressive behavior";
                            $scope.riskFactorsMsg.push($scope.riskFactorObj);
                        }
                    }
                } else {
                    if ($scope.tempCategoryPer === target.categoryPer) {
                        if((target.category !== 'Direct Trauma') && (target.category !== 'History of antisocial/violent behavior')){
                            if((target.category === 'Mental Health') || (target.category === 'Substance Use')){
                                $scope.mentalSubstanceIndicator += 1;
                            }
                            $scope.targetNeedObj = {};
                            $scope.targetNeedObj = target;
                            $scope.tempCategoryPer = target.categoryPer;
                            $scope.assignSpecialMsgs($scope.targetNeedObj, function (targetNeed) {
                                if(targetNeed){
                                    $scope.needAnalysisRiskFactors.push(targetNeed);
                                }
                            })
                        } else {
                            if(target.category === 'Direct Trauma'){
                                $scope.riskFactorObj = {};
                                $scope.riskFactorObj.riskFactor = "History of trauma";
                                $scope.riskFactorsMsg.push($scope.riskFactorObj);
                            } else {
                                $scope.riskFactorObj = {};
                                $scope.riskFactorObj.riskFactor = "Early onset of antisocial/aggressive behavior";
                                $scope.riskFactorsMsg.push($scope.riskFactorObj);
                            }
                        }
                    } else {
                        return false;
                    }
                }
            }
        });
        if($scope.mentalSubstanceIndicator === 2){
            $scope.riskFactorObj = {};
            $scope.riskFactorObj.riskFactor = "Co-occurring substance use and mental health issues";
            $scope.riskFactorsMsg.push($scope.riskFactorObj);
        } else {
            $scope.mentalSubstanceIndicator = 0;
        }

        $scope.needAnalysisBarChartConfig.loading = false;
        angular.forEach($scope.needAnalysisRiskFactors,function(riskFactor){
            $scope.needAnalysisBarChartConfig.xAxis.categories.push(riskFactor.targetNeedText);
            var tper = riskFactor.targetNeedPer.toFixed(2);
            $scope.needAnalysisBarChartConfig.series[0].data.push({name: riskFactor.targetNeedText, y: parseFloat(tper)});
        });
        callback('success');
    };

    $scope.needAnalysisResult = [];
    $scope.runNeedAnalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.get('/needanalysis/'+ JSON.stringify($scope.needAnalysis)).then(function (res) {
                $scope.needAnalysisSubFunc(res, function (result) {
                    $scope.priorAnalysis = $scope.needAnalysis.participantID;
                    if(res.data.specialPie && res.data.specialPie.length > 0){
                        $scope.needSpecialPie = [];
                        $scope.subValuesSP = [];
                        $scope.needSpecialPie = res.data.specialPie;
                        $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                        $scope.redrawChartSP({
                            id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                            percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                        });
                    }
                    if(result){
                        $state.go('assessments.participant_needanalysis_report');
                    }
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to load data.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };
    $scope.priorAnalysis = {};
    $scope.needAnalysisSubFunc = function (result, callback) {
        $scope.needAnalysisResult = result.data.need;
        $scope.needAnalysisAnswers = (result.data.answers)?result.data.answers:[];
        $scope.needAnalysisSubCategory = [];
        $scope.needAnalysisType = [];
        $scope.targetNeeds = [];
        $scope.generateNeedAnalysisGrid($scope.needAnalysisResult, function (gridData) {
            $scope.generateNeedAnalysisPie(gridData, function (pieData) {
                $scope.redrawChart({
                    id: $scope.needAnalysisPieChartConfig.series[0].data[0].id,
                    percentage: $scope.needAnalysisPieChartConfig.series[0].data[0].y
                });
                $scope.generateNeedAnalysisBar(gridData, function (barData){
                    //Program recommended
                    $scope.pgmRec = [];
                    if ($scope.needAnalysisRiskFactors != []) {
                        angular.forEach($scope.needAnalysisRiskFactors, function (targetNeed) {
                            $scope.assignPgmRec(targetNeed, function (pgms) {
                                if(pgms !== []){
                                    $scope.pgmRec = $scope.pgmRec.concat(pgms);
                                }
                            })
                        });
                    }
                    $scope.pgmRec  = _.uniq($scope.pgmRec, 'title');
                    if(!(gridData && pieData && barData)){
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to load data.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                    callback('success');
                });
            });
        });
        /*$state.go('assessments.participant_needanalysis_report');*/
    };

    $scope.saveNeedAnalysisReport = function (save) {
        if (save && $scope.needAnalysisResult) {
            $http.post('/needanalysis', {
                need: $scope.needAnalysisResult,
                answers: $scope.needAnalysisAnswers,
                specialPie: $scope.needSpecialPie,
                participant: $scope.needAnalysis.participantID._id
            }).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: 'Need Analysis saved successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to save Need Analysis',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };
    //Need analysis End

    //RNR Analysis Start
    $scope.rnrAssmt = {};
    $scope.rnrAssmt.rnrAssmtSteps = 'rnrAnalysisStepOne';
    $scope.resetRnrForm = function () {
        $scope.rnrAssmt = {};
        $scope.rnrAssmt.rnrAssmtSteps = 'rnrAnalysisStepOne';
        $scope.rnrAnalysisReport = {};
        $scope.rnrAnalysisInfo = {};
        $scope.rnrAssmt.specialPopulation = [];
        $scope.splPop = [];
        $scope.resetAssessmentsRnrDates();
    };

    $scope.nextRnrAnalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            if (($scope.rnrAssmt.setting == 'federalFacility') || ($scope.rnrAssmt.participantID._id &&  $scope.prcntInfoForRnr.priorArrstsCount && $scope.rnrAssmt.priorArrests !='none')) {
                $scope.rnrAssmt.rnrAssmtSteps = 'rnranalysisStepTwo';
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'No criminal justice history data available',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please answer all mandatory questions.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };
    $scope.rnrAnalysisReport = {};
    $scope.rnrAnalysisInfo = {};
    $scope.runRnrAnalysis = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            if ($scope.rnrAssmt.participantID._id &&  $scope.rnrAssmt.priorArrests !='none') {
            //if ($scope.rnrAssmt.participantID._id &&  $scope.prcntInfoForRnr.priorArrests && $scope.rnrAssmt.priorArrests !='none') {
                $http.get('/rnranalysis/'+JSON.stringify($scope.rnrAssmt)).then(function (res) {
                    $scope.priorAnalysis = $scope.rnrAssmt.participantID;
                    $scope.rnrAnalysisSubFunc(res, function (result) {
                        if(res.data.needAnalysis.specialPie && res.data.needAnalysis.specialPie.length > 0){
                            $scope.needSpecialPie = [];
                            $scope.subValuesSP = [];
                            $scope.needSpecialPie = res.data.needAnalysis.specialPie;
                            $scope.generateNeedAnalysisSP($scope.needSpecialPie);
                            $scope.redrawChartSP({
                                id: $scope.needAnalysisSPieChartConfig.series[0].data[0].id,
                                percentage: $scope.needAnalysisSPieChartConfig.series[0].data[0].y
                            });
                        }
                        if(result){
                            $state.go('assessments.participant_rnranalysis_report');
                        }
                    })
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                })
            }
        }
    };

    $scope.assignPgmRec = function (target, callback) {
        $scope.pgms = [];
        if (target.category) {
            if ((target.category === 'Employment') || (target.category === 'Education')
                || (target.category === 'Finances')) {
                $scope.pgmObj = {
                    title: "Life Skills Development",
                    pgmRecommends: {
                        summary: "This group of programming focuses on assistance with skills such as financial " +
                        "management, educational and/or Vocational training, and job readiness. Example programs include:",
                        levels: [
                            "Job Readiness services", "GED program/educational advancement", "vocational training", "Financial management"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
                if ((target.category === 'Employment') || (target.category === 'Finances')) {
                    $scope.pgmObj = {
                        title: "Situational Assistance",
                        pgmRecommends: {
                            summary: "This program group addresses types of immediate assistance in areas such as housing, finances, " +
                            "and employment. Example programs include:",
                            levels: [
                                "Housing assistance", "Income assistance", "Job placement services", "Support for obtaining entitlement services"
                            ]
                        }
                    };
                    $scope.pgms.push($scope.pgmObj);
                }
            } else if (target.category === 'Housing') {
                $scope.pgmObj = {
                    title: "Situational Assistance",
                    pgmRecommends: {
                        summary: "This program group addresses types of immediate assistance in areas such as housing, finances, " +
                        "and employment. Example programs include:",
                        levels: [
                            "Housing assistance", "Income assistance", "Job placement services", "Support for obtaining entitlement services"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if((target.category === 'Antisocial personality pattern') || (target.category === 'Antisocial cognitions')){
                $scope.pgmObj = {
                    title: "Antisocial/Criminal Thinking Interventions",
                    pgmRecommends: {
                        summary: "This program group targets behaviors associated with antisocial cognitions and personality patterns. " +
                        "Some of these programs may use an evidence-based curriculum to improve an individual’s social skills, " +
                        "means-ends problem solving, critical and moral reasoning, cognitive style, self-control, impulse management, and self-efficacy. " +
                        "Example programs include:",
                        levels: [
                            "Aggression management", "Group or individual counseling", "Interpersonal skills development, e.g. conflict resolution, reasoning, enhanced thinking, problem solving, empathy building",
                            "Cognitive behavioral therapy", "Restorative programs", "Multiple coordinated services"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if((target.category === 'Marital/relationship') || (target.category === 'Dependents') || (target.category === 'Family/social support')
                || (target.category === 'Antisocial/pro-criminal peers/family')){
                $scope.pgmObj = {
                    title: "Interpersonal Relationships and Family Assistance",
                    pgmRecommends: {
                        summary: "This program group addresses needs in areas such as marital and/or relationship problems, " +
                        "relationship with dependents and parenting skill deficits, as well as lack of family and/or social support. " +
                        "Example programs include:",
                        levels: [
                            "Family reunification services", "Individual and/or family counseling", "Marital counseling",
                            "Domestic violence support", "Mediation/custody services", "Parenting classes"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
                if((target.category === 'Family/social support') || (target.category === 'Antisocial/pro-criminal peers/family')){
                    $scope.pgmObj = {
                        title: "Pro-Social Community Interventions",
                        pgmRecommends: {
                            summary: "This group of interventions includes those that encourage pro-social community involvement and a pro-social interpersonal environment. " +
                            "Example programs include:",
                            levels: [
                                "Leisure/recreational activities, e.g. clubs", "Religious/church support", "Peer mentoring program, e.g. Big Brother/Sister"
                            ]
                        }
                    };
                }
                $scope.pgms.push($scope.pgmObj);
            } else if(target.category === 'Leisure and/or recreation'){
                $scope.pgmObj = {
                    title: "Pro-Social Community Interventions",
                    pgmRecommends: {
                        summary: "This group of interventions includes those that encourage pro-social community involvement and a pro-social interpersonal environment. " +
                        "Example programs include:",
                        levels: [
                            "Leisure/recreational activities, e.g. clubs", "Religious/church support", "Peer mentoring program, e.g. Big Brother/Sister"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if(target.category === 'Substance Use'){
                $scope.pgmObj = {
                    title: "Substance Use Interventions",
                    pgmRecommends: {
                        summary: "This group of programs recommends interventions based on criteria from the American Society of Addiction Medicine. " +
                        "With levels of care ranging from .5 – 4, these services include both inpatient and outpatient treatment under a continuum of care and intensity based on the severity of dependence. " +
                        "Review ASAM Placement Criteria for accurate treatment placement and evidence-based intervention. Example programs include:",
                        levels: [
                            "Level 1 Outpatient Services", "Level 2.5 Partial Hospitalization Services", "Level 3.5 Clinically Managed High-Intensity Residential Services",
                            "Level 4 Medically Managed Intensive Inpatient Services"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else if(target.category === 'Mental Health'){
                $scope.pgmObj = {
                    title: "Mental Health Treatments",
                    pgmRecommends: {
                        summary: "This program group recommends treatment interventions using evidence-based guidelines established by the American Psychiatric Association. " +
                        "Specific treatment levels range from outpatient to inpatient under a continuum of care and intensities based on the specific clinical diagnosis for the individual’s mental health. " +
                        "Review APA and SAMHSA guidelines for appropriate treatment intervention with an evidence-based approach. Example programs include:",
                        levels: [
                            "Level 1 Outpatient Services", "Level 2 Intensive Outpatient Services", "Level 3 Partial Hospitalization/Full-Day Outpatient Care",
                            "Level 4 Placement in Residential Treatment Center", "Level 5 Inpatient Hospitalization"
                        ]
                    }
                };
                $scope.pgms.push($scope.pgmObj);
            } else {
                $scope.pgms = [];
            }
        }
        callback($scope.pgms);
    };

    $scope.rnrAnalysisSubFunc = function (result, callback) {
        $scope.rnrAnalysisReport = result.data;
        $scope.needAnalysisAnswers = (result.data.needAnalysis.answers) ? result.data.needAnalysis.answers : [];
        $scope.rnrAnalysisInfo.recRate = $scope.rnrAnalysisReport.riskAnalysis.recRate;
        $scope.rnrAnalysisInfo.period = $scope.rnrAnalysisReport.riskAnalysis.period.split("_")[1] + "-year " + $scope.rnrAnalysisReport.riskAnalysis.period.split("_")[0];
        //To get grid of need analysis (subcategories)
        $scope.generateNeedAnalysisGrid($scope.rnrAnalysisReport.needAnalysis.need, function (gridData) {
            $scope.generateNeedAnalysisPie(gridData, function (pieData) {
                $scope.redrawChart({
                    id: $scope.needAnalysisPieChartConfig.series[0].data[0].id,
                    percentage: $scope.needAnalysisPieChartConfig.series[0].data[0].y
                });
                $scope.generateNeedAnalysisBar(gridData, function (barData) {
                    if(!(gridData && pieData && barData)){
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to load data.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                    //Program recommended
                    $scope.pgmRec = [];
                    if ($scope.needAnalysisRiskFactors != []) {
                        angular.forEach($scope.needAnalysisRiskFactors, function (targetNeed) {
                            $scope.assignPgmRec(targetNeed, function (pgms) {
                                if (pgms !== []) {
                                    $scope.pgmRec = $scope.pgmRec.concat(pgms);
                                }
                            })
                        });
                    }
                    $scope.pgmRec = _.uniq($scope.pgmRec, 'title');
                });
            });
            callback('success');
        });
    };

    $scope.saveRnrAnalysisReport = function (save) {
        if(save && $scope.rnrAnalysisReport){
            $scope.rnrAnalysisReport.participant = $scope.rnrAssmt.participantID._id;
            $http.post('/rnranalysis', $scope.rnrAnalysisReport).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: 'Need Analysis saved successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to save Rnr Analysis',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };

    /*$scope.viewRnrAnalysis = function (id) {
        if(id){
            $http.get('/rnranalysis/saved/'+id).then(function (res) {
                $scope.rnrAnalysisSubFunc(res, function (result) {
                    if(result){
                        $state.go('assessments.participant_rnranalysis_report');
                    }
                })
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Unable to save Rnr Analysis',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };*/
    //RNR Analysis End

    //Participant Profile Changes starts here

    //Participant summary page
    $scope.dtOptionsPrcntSmry = null;

    $scope.dtOptionsPrcntSmry = DTOptionsBuilder.newOptions()
        .withOption('order', [])
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentryParticipantProfile'}
        ]);

    $scope.resetPrcntSmryForm = function () {
        $scope.prcntSmry = {};
        $scope.prcntSmry.errMgmt = false;
        $scope.prcntSmryInfo = {};
        $scope.isClntinvstmnt = false;
    };

    $scope.prcntSmry = {};
    $scope.prcntSmry.errMgmt = false;
    $scope.prcntSmryInfo = {};
    $scope.getPrcntProfileInfo = function () {
        $scope.printPageName = 'participant';
        if($scope.prcntSmry.participantID){
            $scope.isClntinvstmnt = false;
            $http.get('/profile/participantInfo/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntSmryInfo = res.data;
                if (!_.isEmpty($scope.prcntSmryInfo.phone)) {
                    var pPhone = -1;
                    var sPhone = -1;
                    _.forEach($scope.prcntSmryInfo.phone, function (sphoneNum, $index) {
                        if(sphoneNum.phoneNum){
                            if(sphoneNum.phoneType === 'Primary'){
                                pPhone = $index;
                            } else if(sphoneNum.phoneType === 'Secondary'){
                                if($index == 0){
                                    sPhone = $index;
                                }
                            }
                        }
                    });
                    if(pPhone > -1){
                        $scope.prcntSmryInfo.phoneNum =  $scope.prcntSmryInfo.phone[pPhone].phoneNum
                    } else if(((sPhone===0) && ($scope.prcntSmryInfo.phone.length === 1))||(sPhone!==0)){
                        $scope.prcntSmryInfo.phoneNum =  $scope.prcntSmryInfo.phone[0].phoneNum
                    } else {
                        $scope.prcntSmryInfo.phoneNum =  $scope.prcntSmryInfo.phone[1].phoneNum
                    }
                }
                if($scope.prcntSmryInfo.photo){
                    $http.get('/participants/photo/' + $scope.prcntSmryInfo.photo).then(function (resp) {
                        $scope.prcntSmryInfo.photo = resp.data.photo;
                    }, function (err) {
                        $scope.prcntSmryInfo.photo = null;
                    });
                } else {
                    $http.get('/participants/photo/' + 'rtveDefalutImg').then(function (resp) {
                        $scope.prcntSmryInfo.photo = resp.data.photo;
                    }, function (err) {
                        $scope.prcntSmryInfo.photo = null;
                    });

                }
                $scope.getPrcntProfileSmry();
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
        $scope.prcntDemogpcSmry = {};
    };

    $scope.prcntDemogpcSmry = {};
    $scope.getPrcntProfileSmry = function () {
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participantSmry/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntDemogpcSmry = res.data;
                $scope.prcntDemogpcSmry.errMgmt = true;
            },function(err){
                $scope.prcntDemogpcSmry = {};
                $scope.prcntSmry.errMgmt = false;
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    //TO get participant program details for assignment
    $scope.prcntPgmSmry = [];
    $scope.getPrcntPgmSmry = function () {
        $scope.printPageName = 'program';
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participantPgmSmry/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntPgmSmry = res.data;
            }, function (err) {
                $scope.prcntPgmSmry = {};
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.prcntPgmSmry = {};
        }
    };

    //To get Referral history of Participant
    $scope.prcntRefrlHstry = [];
    $scope.getPrcntRefrlHstry = function () {
        $scope.printPageName = 'referral';
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participantRflHstry/'+$scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntRefrlHstry = res.data;
            }, function (err) {
                $scope.prcntRefrlHstry = [];
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.prcntRefrlHstry = [];
        }
    };

    //To get Case notes details of Participant
    $scope.prcntCaseNotesLog = [];
    $scope.getPrcntCaseNotesLog = function () {
        $scope.printPageName = 'casenotes';
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participantCaseNts/'+$scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntCaseNotesLog = res.data;
            }, function (err) {
                $scope.prcntCaseNotesLog = [];
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.prcntCaseNotesLog = [];
        }
    };

    $scope.prcntSmryCaseNotesInfo = [];
    $scope.getcaseNotesByPrcntSmry = function (caseNotesID) {
        if(caseNotesID){
            $http.get('/attendance/casenotesbyprcnt/' + caseNotesID).then(function (res) {
                $scope.prcntSmryCaseNotesInfo = res.data;
                $state.go('assessments.view_prcntsmry_casenotes');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body:  err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.prcntSmryCaseNotesInfo = [];
            })
        } else {
            $scope.prcntSmryCaseNotesInfo = [];
        }
    };

    //To get Contact & Review details of Participant
    $scope.prcntCntctAndRvwLog = [];
    $scope.getPrcntCntctAndRvwLog = function () {
        $scope.printPageName = 'reviews';
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participantCntctRivws/'+$scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntCntctAndRvwLog = res.data;
            }, function (err) {
                $scope.prcntCntctAndRvwLog = [];
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.prcntCntctAndRvwLog = [];
        }
    };

    //To get client investment details for participant
    $scope.prcntClntInvstmnt = {};
    $scope.getPrcntClntInvstmnt = function () {
        $scope.printPageName = 'clientinvesment';
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participantClntIvsmt/'+ $scope.prcntSmry.participantID).then(function (res) {
                $scope.prcntClntInvstmnt = res.data;
            }, function (err) {
                $scope.prcntClntInvstmnt = {};
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.prcntClntInvstmnt = {};
        }
    };

    $scope.asgmtsInvsmnts = [];
    $scope.isClntinvstmnt = false;
    $scope.getAsgmtsForClntInvstmt = function () {
        $scope.invesmentBy = 'assignment';
        $scope.isClntinvstmnt = true;
        $http.get('/profile/participantClntIvsmt/assignmentCosts/'+ $scope.prcntSmry.participantID).then(function (res) {
            $scope.asgmtsInvsmnts = res.data;
        }, function (err) {
            $scope.asgmtsInvsmnts = [];
        })
    };

    $scope.clntContacts = [];
    $scope.getClntCntctsForClntInvstmt = function () {
        $scope.invesmentBy = 'clientcontact';
        if($scope.prcntSmry.participantID){
            $http.get('/participants/getAllCaseMgntReview/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.clntContacts = res.data.caseMgntReviews;
            }, function (err) {
                $scope.clntContacts = [];
            });
        } else {
            $scope.clntContacts = [];
        }
    };

    //To get the details of participant documents which are uploaded in many places
    $scope.participantDocs = [];
    $scope.getDocumentsLib = function () {
        $scope.printPageName = 'clientDocumentLibContent';
        if($scope.prcntSmry.participantID){
            $http.get('/profile/participants/documents/' + $scope.prcntSmry.participantID).then(function (res) {
                $scope.participantDocs = res.data;
            }, function (err) {
                $scope.participantDocs = [];
            });
        } else {
            $scope.participantDocs = [];
        }
    };

    $scope.downloadDocumentLib = function (id) {
        window.open('/participants/document/' + id);
    };

    //Participant profile page print function
    $scope.printPage = function () {
        if($scope.prcntSmry.participantID){
            var profileHeading = document.getElementById("profileHeading").innerHTML;
            var profileContent = '';
            var pageName = $scope.printPageName;
            if(pageName == 'participant'){
                var partiContent = document.getElementById("partiContent").innerHTML;
                var profileContent = '<div class="ibox-content"><h3>Participant Summary</h3><div class="row">' + partiContent + '</div></div>';
            }

            if(pageName == 'program'){
                var progContent = document.getElementById("progContent").innerHTML;
                var profileContent = '<div class="ibox-content"><h3>Programming</h3><div class="row">'+ progContent +'</div></div>';
            }

            if(pageName == 'referral'){
                var table = '<table class="table table-striped table-bordered">'+document.getElementById("referralContent").innerHTML+'</table>';
                var referralContent = document.getElementById("referralContent").innerHTML = table;
                var profileContent = '<div class="ibox-content"><h3>Referral History</h3><div class="row">'+ referralContent +'</div></div>';
            }

            if(pageName == 'casenotes'){
                var table = '<table class="table table-striped table-bordered">'+document.getElementById("casenotesContent").innerHTML+'</table>';
                var casenotesContent = document.getElementById("casenotesContent").innerHTML = table;
                var profileContent = '<div class="ibox-content"><h3>Case Notes Log</h3><div class="row">'+ casenotesContent +'</div></div>';
            }

            if(pageName == 'reviews'){
                var table = '<table class="table table-striped table-bordered">'+document.getElementById("reviewsContent").innerHTML+'</table>';
                var reviewsContent = document.getElementById("reviewsContent").innerHTML = table;
                var profileContent = '<div class="ibox-content"><h3>Contacts and Reviews Log</h3><div class="row">'+ reviewsContent +'</div></div>';
            }

            if(pageName == 'clientDocumentLibContent'){
                var table = '<table class="table table-striped table-bordered">'+document.getElementById("clientDocumentLib").innerHTML+'</table>';
                var reviewsContent = document.getElementById("clientDocumentLib").innerHTML = table;
                var profileContent = '<div class="ibox-content"><h3>Client Document Library</h3><div class="row">'+ reviewsContent +'</div></div>';
            }

            if(pageName == 'clientinvesment'){
                var clientInvesmentContent = '';
                var tableID = '';
                var subtitle = '';
                if($scope.invesmentBy == 'assignment'){
                    tableID = 'assignmentContent';
                    subtitle = 'Invesment By Assignments';
                }
                if($scope.invesmentBy == 'clientcontact'){
                    tableID = 'clientContactContent';
                    subtitle = 'Invesment By Client Contacts';
                }
                var table = '';
                if(tableID){
                    table = '<h3>'+subtitle+'</h3><table class="table table-striped table-bordered">'+document.getElementById(tableID).innerHTML+'</table>';
                }
                document.getElementById("viewInvesBtn").innerHTML = '';
                document.getElementById("invesmentTab").innerHTML = table;
                clientInvesmentContent = document.getElementById('clientInvesmentContent').innerHTML;
                var profileContent = '<div class="ibox-content"><h3>Client Invesment</h3><div class="row">'+ clientInvesmentContent +'</div></div>';
            }

            document.getElementsByClassName('footer')[0].innerHTML = '';
            document.getElementById("printPage").innerHTML = profileHeading+profileContent;
            window.print();
            //location.reload();
            $state.go($state.current, {}, {reload: true});
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please select participant to print',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    //Case Plan starts here

    //CasePlan main grid
    $scope.dtOptionsCP = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/caseplan',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'CasePlan List',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCP = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.participantID.firstname+" "+data.participantID.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('participantID.state_federal').withTitle('State Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Creation Date').renderWith(function (data) { return $filter('date')(data.creationDate, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated Date').renderWith(function (data) { return $filter('date')(data.updated, 'MM-dd-yyyy'); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            var ngShow = (data.participantID.isActive)?true:false;
            var edit = 'edit';
            var view = 'view';
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Case Plan" onclick="angular.element(this).scope().getCaseplanByID(this.value, \'view\')" value="'+data._id+'"><i class="glyphicon glyphicon-eye-open"></i></button>'+
                '<button type="button" access="case_plan.write" class="btn btn-warning btn-circle" ng-show="'+ngShow+'" tooltip-placement="top" tooltip="Edit Case Plan" onclick="angular.element(this).scope().getCaseplanByID(this.value, \'edit\')" value="'+data._id+'" ><i class="glyphicon glyphicon-edit"></i></button>'+
                '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Download Case Plan" onclick="angular.element(this).scope().downloadCaseplan(this.value)" value="'+data._id+'"><i class="glyphicon glyphicon-download-alt"></i></button>'+
                '<button type="button" access="case_plan.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete Case Plan" onclick="angular.element(this).scope().deleteCaseplan(this.value)" value="'+data._id+'"><i class="glyphicon glyphicon-remove"></i> </button>';
        })
    ];

    $scope.dtInstanceCP = {};
    $scope.dtInstanceCPCall = function(instance) {
        $scope.dtInstanceCP = instance;
    };

    $scope.caseplans = [];
    $scope.getCaseplans = function(){
        $http.get("/caseplan").then(function(res){
            $scope.caseplans = res.data;
        },function(err){
            $scope.alertMessage('error',err.data);
        });

    };
    $rootScope.caseplanID = '';
    $scope.caseplanEdit = false;
    $scope.actionPlanEdit = false;
    $scope.sltPlanEdit = false;
    $scope.finNeedEdit = false;
    $scope.logEdit = false;
    $scope.actionPlanView = false;
    $scope.sltPlanView = false;
    $scope.finNeedView = false;
    $scope.logView = false;
    $scope.caseplan = {};
    $scope.caseplan.directServices = [];
    $scope.idServices = [];
    $scope.caseplan.actionPlan = {};
    $scope.caseplan.actionPlans = [];
    $scope.caseplan.sltNeeds = [];
    $scope.slNeed = [];
    $scope.caseplan.FinancialNeeds = [];
    $scope.casePlanSections = ['sectionA', 'sectionB', 'sectionC', 'sectionD'];
    $scope.casePlanSection = $scope.casePlanSections[0];

    $scope.clearCasePlanID = function(){
        $rootScope.caseplanID = '';
        $scope.caseplanEdit = false;
        $scope.caseplan = {};
        $scope.caseplan.directServices = [];
        $scope.idServices = [];
        $scope.caseplan.actionPlan = {};
        $scope.caseplan.actionPlans = [];
        $scope.caseplan.sltNeeds = [];
        $scope.slNeed = [];
        $scope.caseplan.FinancialNeeds = [];
        $scope.actionPlanEdit = false;
        // Also reset any "view" flags so returning from a view does not leave
        // sections stuck in read-only mode when the user opens Edit next.
        $scope.actionPlanView = false;
        $scope.sltPlanView = false;
        $scope.finNeedView = false;
        $scope.logView = false;
        $scope.goalView = false;
        $scope.goalEdit = false;
        $scope.sltPlanEdit = false;
        $scope.finNeedEdit = false;
        $scope.logEdit = false;
        $scope.casePlanSection = $scope.casePlanSections[0];
        $scope.viewCP = false;
        // Reset follow-up note UI state as well
        $scope.noteEdit = false;
        $scope.noteView = false;
        try {
            $scope.caseplan.followUpNote = {};
            $scope.newFollowUpNote = '';
            if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) {
                $scope.followUpForm.$setPristine();
                if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched();
            }
        } catch (e) {}
    };

    // Explicit generator function to reset state and navigate to participant_caseplan
    $scope.generateCasePlan = function(){
        
        $scope.clearCasePlanID();
        // debug: log invocation to help troubleshoot navigation issues
    // (debug log removed)
        // navigate to the participant case plan state
        $state.go('assessments.participant_caseplan');
    };

    $scope.getParticipantInfo = function(id){
        if(id){
            $http.get('/caseplan/participantInfo/'+id).then(function(res){
                $scope.caseplan.participantIDNumber = res.data.participantIDNumber;
                $scope.caseplan.birthdate = $filter('date')(res.data.birthdate, 'MM-dd-yyyy');
                $scope.caseplan.age = $filter('age')(res.data.birthdate);
                $scope.caseplan.admitDate = $filter('date')(res.data.admitDate, 'MM-dd-yyyy');
                $scope.caseplan.dischargeDate = $filter('date')(res.data.dischargeDate, 'MM-dd-yyyy');
                if(res.data.assignedTo.length>0){
                    $scope.caseplan.assignedTo = res.data.assignedTo[res.data.assignedTo.length-1].userID._id;
                }
            },function(err){
                $scope.alertMessage('error',err.data);
            });
        }
    };

    $scope.toggleDirectServices = function(service){
        var idx = $scope.caseplan.directServices.indexOf(service);
        if (idx > -1) {
            $scope.caseplan.directServices.splice(idx, 1);
        } else {
            $scope.caseplan.directServices.push(service);
        }
    };

    $scope.toggleSLNeed = function(need){
        var idx = $scope.caseplan.sltNeeds.indexOf(need);
        if (idx > -1) {
            $scope.caseplan.sltNeeds.splice(idx, 1);
        } else {
            $scope.caseplan.sltNeeds.push(need);
        }
    };

    $scope.addActionPlan = function(form){
        if($rootScope.caseplanID){
            $http.put('/caseplan/actionplans/'+$rootScope.caseplanID, $scope.caseplan.actionPlan).then(function(res){
                $scope.caseplan.actionPlan = {};
                $scope.getActionPlans($rootScope.caseplanID);
                $scope.alertMessage('success',res.data);
            },function(err){
                $scope.alertMessage('error',err.data);
            });
        } else {
            if(Object.keys($scope.caseplan.actionPlan).length > 0) {
                $scope.caseplan.actionPlans.push($scope.caseplan.actionPlan);
                $http.post("/caseplan",$scope.caseplan).then(function(res){
                    $rootScope.caseplanID = res.data.id;
                    $scope.caseplan.actionPlan = {};
                    $scope.getActionPlans($rootScope.caseplanID);
                    $scope.alertMessage('success',res.data);
                },function(err){
                    $scope.caseplan.actionPlans = [];
                    $scope.alertMessage('error',err.data);
                });
            } else {
                $scope.alertMessage('error',{message:'Action plan is empty!'});
            }

        }

    };

    $scope.getActionPlan = function(id, action){
        $http.get('/actionplans/'+id).then(function(res){
            $scope.caseplan.actionPlan = res.data.actionPlans[0];
            $scope.caseplan.actionPlan.fuDate = $filter('date')( $scope.caseplan.actionPlan.fuDate, 'MM-dd-yyyy');
            if(action === 'edit'){
                $scope.actionPlanEdit = true;
            } else {
                $scope.actionPlanView = true;
            }
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.updateActionPlan = function(){
        var id = $scope.caseplan.actionPlan._id;
        $http.put('/actionplans/'+id, $scope.caseplan.actionPlan).then(function(res){
            $scope.caseplan.actionPlan = {};
            $scope.getActionPlans($rootScope.caseplanID);
            $scope.actionPlanEdit = false;
            $scope.alertMessage('success',res.data);
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.deleteActionPlan = function(id) {
        ConfirmOnDelete.confirm("Are you sure want to delete action plan?",function(data) {
            if (data) {
                $http.delete('/actionplans/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getActionPlans($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getActionPlans = function(caseplanId){
        $http.get('/caseplan/actionplans/'+caseplanId).then(function(res){
            $scope.caseplan.actionPlans = res.data.actionPlans;
        });
    };

    $scope.addSLTPlan = function(form){
        if($rootScope.caseplanID){
            $http.put('/caseplan/sltplans/'+$rootScope.caseplanID, $scope.caseplan.sltPlan).then(function(res){
                $scope.caseplan.sltPlan = {};
                $scope.alertMessage('success',res.data);
                $scope.getSLTPlans($rootScope.caseplanID);
            },function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else if(!$scope.caseplan.participantID){
            toaster.pop({
                type: 'error',
                body: 'Participant is required',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getSLTPlan = function(id, action){
        $http.get('/sltplans/'+id).then(function(res){
            $scope.caseplan.sltPlan = res.data.sltPlans[0];
            $scope.caseplan.sltPlan.stfuDate = $filter('date')($scope.caseplan.sltPlan.stfuDate, 'MM-dd-yyyy');
            $scope.caseplan.sltPlan.ltfuDate = $filter('date')($scope.caseplan.sltPlan.ltfuDate, 'MM-dd-yyyy');
            if(action === 'edit') {
                $scope.sltPlanEdit = true;
            } else {
                $scope.sltPlanView = true;
            }
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.updateSLTPlan = function(){
        var id = $scope.caseplan.sltPlan._id;
        $http.put('/sltplans/'+id, $scope.caseplan.sltPlan).then(function(res){
            $scope.caseplan.sltPlan = {};
            $scope.getSLTPlans($rootScope.caseplanID);
            $scope.sltPlanEdit = false;
            $scope.alertMessage('success',res.data);
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.deleteSLTPlan = function(id) {
        ConfirmOnDelete.confirm("Are you sure want to delete Short/Long term plan?",function(data) {
            if (data) {
                $http.delete('/sltplans/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getSLTPlans($rootScope.caseplanID);
                },function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getSLTPlans = function(caseplanId){
        $http.get('/caseplan/sltplans/'+caseplanId).then(function(res){
            $scope.caseplan.sltPlans = res.data.sltPlans;
        });
    };

    $scope.addFinancialNeed = function(){
        if($rootScope.caseplanID){
            $http.put('/caseplan/financialneeds/'+$rootScope.caseplanID, $scope.caseplan.financialNeed).then(function(res){
                $scope.caseplan.financialNeed = {};
                $scope.getFinancialNeeds($rootScope.caseplanID);
                $scope.alertMessage('success',res.data);
            },function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else if(!$scope.caseplan.participantID){
            toaster.pop({
                type: 'error',
                body: 'Participant is required',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getFinancialNeed = function(id, action){
        $http.get('/financialneeds/'+id).then(function(res){
            $scope.caseplan.financialNeed = res.data.financialNeeds[0];
            $scope.caseplan.financialNeed.date = $filter('date')($scope.caseplan.financialNeed.date, 'MM-dd-yyyy');
            (action === 'edit')?$scope.finNeedEdit = true : $scope.finNeedView = true;
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.updateFinancialNeed = function(){
        var id = $scope.caseplan.financialNeed._id;
        $http.put('/financialneeds/'+id, $scope.caseplan.financialNeed).then(function(res){
            $scope.caseplan.financialNeed = {};
            $scope.getFinancialNeeds($rootScope.caseplanID);
            $scope.finNeedEdit = false;
            $scope.alertMessage('success',res.data);
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.deleteFinancialNeed = function(id) {
        ConfirmOnDelete.confirm("Are you sure want to delete financial need?",function(data) {
            if (data) {
                $http.delete('/financialneeds/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getFinancialNeeds($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getFinancialNeeds = function(caseplanId){
        $http.get('/caseplan/financialneeds/'+caseplanId).then(function(res){
            $scope.caseplan.financialNeeds = res.data.financialNeeds;
        });
    };

    $scope.addFollowupLog = function(){
        if($rootScope.caseplanID){
            $http.put('/caseplan/followuplogs/'+$rootScope.caseplanID, $scope.caseplan.followupLog).then(function(res){
                $scope.caseplan.followupLog = {};
                $scope.getFollowupLogs($rootScope.caseplanID);
                $scope.alertMessage('success',res.data);
            },function (err) {
                $scope.alertMessage('error', err.data);
            });
        } else if(!$scope.caseplan.participantID){
            toaster.pop({
                type: 'error',
                body: 'Participant is required',
                showCloseButton: true,
                timeout: 2000
            });
        }
    };

    $scope.getFollowupLog = function(id , action){
        $http.get('/followuplogs/'+id).then(function(res){
            $scope.caseplan.followupLog = res.data.followupLogs[0];
            $scope.caseplan.followupLog.date = $filter('date')($scope.caseplan.followupLog.date, 'MM-dd-yyyy');
            (action === 'edit')? $scope.logEdit = true :  $scope.logView = true;
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.updateFollowupLog = function(){
        var id = $scope.caseplan.followupLog._id;
        $http.put('/followuplogs/'+id, $scope.caseplan.followupLog).then(function(res){
            $scope.caseplan.followupLog = {};
            $scope.getFollowupLogs($rootScope.caseplanID);
            $scope.logEdit = false;
            $scope.alertMessage('success',res.data);
        },function(err){
            $scope.alertMessage('error',err.data);
        });
    };

    $scope.deleteFollowupLog = function(id) {
        ConfirmOnDelete.confirm("Are you sure want to delete followup log?",function(data) {
            if (data) {
                $http.delete('/followuplogs/' + id).then(function (res) {
                    $scope.alertMessage('success', res.data);
                    $scope.getFollowupLogs($rootScope.caseplanID);
                }, function (err) {
                    $scope.alertMessage('error', err.data);
                });
            }
        });
    };

    $scope.getFollowupLogs = function(caseplanId){
        $http.get('/caseplan/followuplogs/'+caseplanId).then(function(res){
            $scope.caseplan.followupLogs = res.data.followupLogs;
        });
    };

    $scope.updateCasePlan = function(form){
        if(form.$dirty && $rootScope.caseplanID){
            $http.put("/caseplan/"+$rootScope.caseplanID,$scope.caseplan).then(function(res){
                $scope.alertMessage('success',res.data);
                form.$setPristine();
            },function(err){
                $scope.alertMessage('error',err.data);
            });
        } else {

        }
    }

    $scope.casePlanNext = function(next,form){

        if(form.$dirty && $scope.viewCP === false) {
            if($rootScope.caseplanID){
                $http.put("/caseplan/"+$rootScope.caseplanID,$scope.caseplan).then(function(res){
                    $scope.alertMessage('success',res.data);
                    form.$setPristine();
                    if(next === 4){
                        $state.go('assessments.view_caseplan');
                    } else {
                        $scope.casePlanSection = $scope.casePlanSections[next];
                    }
                },function(err){
                    $scope.alertMessage('error',err.data);
                });
            } else {
                $http.post("/caseplan",$scope.caseplan).then(function(res){
                    $rootScope.caseplanID = res.data.id;
                    $scope.alertMessage('success',res.data);
                    form.$setPristine();
                    $scope.casePlanSection = $scope.casePlanSections[next];
                },function(err){
                    $scope.alertMessage('error',err.data);
                    $scope.casePlanSection = $scope.casePlanSections[0];
                });
            }
        } else {
            if(next === 4){
                $state.go('assessments.view_caseplan');
            } else {
                $scope.casePlanSection = $scope.casePlanSections[next];
            }
        }

    };

    $scope.casePlanBack = function(section){
        $scope.casePlanSection = $scope.casePlanSections[section];
    };

    $scope.viewCP = true;

    $scope.getCaseplanByID = function(id, mode){
        $scope.clearCasePlanID();
        $scope.viewCP = mode == 'view' ? true : false;
        // Return the promise so callers can chain if they need server data
        return $http.get("/caseplan/"+id).then(function(res){
            $scope.caseplan = res.data;
            $rootScope.caseplanID = res.data._id;
            $scope.caseplan.age = $filter('age')($scope.caseplan.birthdate);
            $scope.caseplan.birthdate = $filter('date')($scope.caseplan.birthdate, 'MM-dd-yyyy');
            $scope.caseplan.admitDate = $filter('date')($scope.caseplan.admitDate, 'MM-dd-yyyy');
            $scope.caseplan.dischargeDate = $filter('date')($scope.caseplan.dischargeDate, 'MM-dd-yyyy');
            $scope.caseplan.creationDate = $filter('date')($scope.caseplan.creationDate, 'MM-dd-yyyy');
            $scope.caseplan.directServices.forEach(function(serv){
               $scope.idServices[serv] = true;
            });
            $scope.caseplan.sltNeeds.forEach(function(serv){
                $scope.slNeed[serv] = true;
            });
            $scope.caseplanEdit = true;
            if(($scope.caseplan.followupLogs.length === 1) && (Object.keys($scope.caseplan.followupLogs[0]).length === 0)){
                $scope.caseplan.followupLogs = [];
            }
            // Ensure the wrapper has a template URL selected before navigating so
            // `caseplan-wrapper.html` doesn't show the "Loading case plan..." stub.
            try {
                if (!$scope.caseplanTemplateUrl) {
                    if ($rootScope && $rootScope.user && $rootScope.user.client && (
                        $rootScope.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                        $rootScope.user.client.clientID == '62010b10b84ad802600dcd18' 
                         || $rootScope.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                    )) {
                        $scope.caseplanTemplateUrl = 'views/view_caseplan_LINC.html';
                    } else if ($rootScope && $rootScope.user && $rootScope.user.client) {
                        $scope.caseplanTemplateUrl = 'views/participant_caseplan.html';
                    } else {
                        $scope.caseplanTemplateUrl = 'views/participant_caseplan.html';
                    }
                }
            } catch (e) {}
            $state.go('assessments.participant_caseplan');
            return res;
        }, function(err){
            $scope.alertMessage('error',err.data);
            throw err;
        });
    };

    $scope.deleteCaseplan = function(id){
        ConfirmOnDelete.confirm("Are you sure want to delete Case Plan?",function(data) {
            if (data) {
                $http.delete('/caseplan/'+id).then(function(res){
                    $scope.alertMessage('success',res.data);
                    $scope.dtInstanceCP.reloadData();
                    //$scope.getCaseplans();
                },function(err){
                    $scope.alertMessage('error',err.data);
                });
            }
        });
    };

    $scope.cancelAction = function(){
        $scope.caseplan.actionPlan = {};
        $scope.actionPlanEdit = false;
        $scope.actionPlanView = false;
        $scope.caseplan.sltPlan = {};
        $scope.sltPlanEdit = false;
        $scope.sltPlanView = false;
        $scope.caseplan.financialNeed = {};
        $scope.finNeedEdit = false;
        $scope.finNeedView = false;
        $scope.caseplan.followupLog = {};
        $scope.logEdit = false;
        $scope.logView = false;
    };

    // Add a follow-up note (LINC) and persist via API.
    // Mirrors the lazy controller's create->append->confirm flow so Add Note works
    // whether or not a Case Plan already exists for the participant.
    $scope.addFollowUpNote = function(form){
        // Clear previous inline alert
        $scope.inlineAlertMessage = null;

        // Basic validation
        var raw = $scope.newFollowUpNote;
        var noteText = (raw || '').toString().trim();
        if (!noteText) {
            $scope.inlineAlertMessage = { type: 'danger', text: 'Follow-up note is required.' };
            return;
        }
        if (!$scope.caseplan || !$scope.caseplan.participantID) {
            $scope.inlineAlertMessage = { type: 'danger', text: 'Client is required.' };
            return;
        }

        $scope.isSavingNote = true;

        function pushOptimistic(note) {
            $scope.caseplan.followUpNotes = $scope.caseplan.followUpNotes || [];
            var displayName = '';
            try {
                if ($rootScope && $rootScope.user && $rootScope.user.firstName) displayName = ($rootScope.user.firstName || '') + ' ' + ($rootScope.user.lastName || '');
            } catch (e) {}
            $scope.caseplan.followUpNotes.push({ note: note, createdAt: new Date(), createdBy: displayName });
        }

        // If a caseplan exists, append directly
        if ($scope.caseplan && $scope.caseplan._id) {
            var payload = { note: noteText };
            $http.post('/caseplans/' + $scope.caseplan._id + '/followUpNotes', payload).then(function (resp) {
                if (resp && resp.data && Array.isArray(resp.data.followUpNotes)) {
                    $scope.caseplan.followUpNotes = resp.data.followUpNotes;
                } else if (resp && resp.data && resp.data.followUpNotes) {
                    $scope.caseplan.followUpNotes = resp.data.followUpNotes || $scope.caseplan.followUpNotes || [];
                } else {
                    // Optimistic update and defensive refresh
                    pushOptimistic(noteText);
                    // (debug log removed)
                }

                // Refresh authoritative data and confirm persistence
                $scope.getCaseplanByID($scope.caseplan._id, 'edit').then(function(getRes) {
                    var notes = (getRes && getRes.data && Array.isArray(getRes.data.followUpNotes)) ? getRes.data.followUpNotes : [];
                    var found = notes.some(function(n){ return (n && n.note && n.note.toString().trim() === noteText); });
                    if (found) {
                        $scope.inlineAlertMessage = { type: 'success', text: 'Note added successfully.' };
                    } else {
                        if (console && console.warn) console.warn('Follow-up note not found in server caseplan after append', { caseplanId: $scope.caseplan._id, noteText: noteText, serverNotes: notes, appendResp: resp });
                        $scope.inlineAlertMessage = { type: 'warning', text: 'Note may not have been saved on the server.' };
                    }
                    $scope.$evalAsync(function(){
                        try {
                            $scope.newFollowUpNote = '';
                            // Also clear ngModel controllers if present to ensure view updates
                            try {
                                if (form && form.newFollowUpNote && angular.isFunction(form.newFollowUpNote.$setViewValue)) {
                                    form.newFollowUpNote.$setViewValue('');
                                    if (angular.isFunction(form.newFollowUpNote.$render)) form.newFollowUpNote.$render();
                                }
                            } catch (e) {}
                            try {
                                if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                                    $scope.followUpForm.newFollowUpNote.$setViewValue('');
                                    if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                                }
                            } catch (e) {}
                            if (form && angular.isFunction(form.$setPristine)) { form.$setPristine(); if (angular.isFunction(form.$setUntouched)) form.$setUntouched(); }
                            if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) { $scope.followUpForm.$setPristine(); if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched(); }
                        } catch (e) {}
                    });
                    $scope.isSavingNote = false;
                }, function(errGet){
                    // GET failed — still surface append response info and keep optimistic UI
                    $scope.inlineAlertMessage = { type: 'success', text: 'Note queued (could not verify on server).' };
                    $scope.$evalAsync(function(){
                        try {
                            $scope.newFollowUpNote = '';
                            try {
                                if (form && form.newFollowUpNote && angular.isFunction(form.newFollowUpNote.$setViewValue)) {
                                    form.newFollowUpNote.$setViewValue('');
                                    if (angular.isFunction(form.newFollowUpNote.$render)) form.newFollowUpNote.$render();
                                }
                            } catch (e) {}
                            try {
                                if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                                    $scope.followUpForm.newFollowUpNote.$setViewValue('');
                                    if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                                }
                            } catch (e) {}
                            if (form && angular.isFunction(form.$setPristine)) { form.$setPristine(); if (angular.isFunction(form.$setUntouched)) form.$setUntouched(); }
                            if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) { $scope.followUpForm.$setPristine(); if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched(); }
                        } catch (e) {}
                    });
                    $scope.isSavingNote = false;
                });
            }, function (err) {
                var msg = (err && err.data && err.data.message) ? err.data.message : 'Error saving follow-up note';
                $scope.inlineAlertMessage = { type: 'danger', text: msg };
                $scope.isSavingNote = false;
            });

        } else {
            // No caseplan yet — create minimal caseplan then append the note
            var payloadCaseplan = {
                participantID: $scope.caseplan.participantID,
                followUpNotes: [{ note: noteText }]
            };
            if ($scope.caseplan && $scope.caseplan.creationDate) {
                payloadCaseplan.creationDate = $scope.caseplan.creationDate;
            }
            $http.post('/caseplan', payloadCaseplan).then(function (res) {
                var newId = (res && res.data && (res.data.id || res.data._id)) ? (res.data.id || res.data._id) : null;
                if (newId) {
                    $rootScope.caseplanID = newId;
                    $scope.caseplan._id = newId;
                    // Explicitly append so server constructs createdAt/createdBy fields
                    $http.post('/caseplans/' + newId + '/followUpNotes', { note: noteText }).then(function (appendResp) {
                        if (appendResp && appendResp.data && Array.isArray(appendResp.data.followUpNotes)) {
                            $scope.caseplan.followUpNotes = appendResp.data.followUpNotes;
                        } else {
                            pushOptimistic(noteText);
                            // (debug log removed)
                        }
                        // Refresh authoritative caseplan and show messages
                        $scope.getCaseplanByID(newId, 'edit').then(function(getRes) {
                            var notes = (getRes && getRes.data && Array.isArray(getRes.data.followUpNotes)) ? getRes.data.followUpNotes : [];
                            var found = notes.some(function(n){ return (n && n.note && n.note.toString().trim() === noteText); });
                            $scope.inlineAlertMessage = { type: 'success', text: 'Case Plan created.' };
                            if (found) {
                                $scope.inlineAlertMessage = { type: 'success', text: 'Note added successfully.' };
                            } else {
                                if (console && console.warn) console.warn('Follow-up note not found in server caseplan after create+append', { caseplanId: newId, noteText: noteText, serverNotes: notes, appendResp: appendResp });
                                $scope.inlineAlertMessage = { type: 'warning', text: 'Case Plan created but follow-up note was not found on the server.' };
                            }
                            $scope.$evalAsync(function(){
                                try {
                                    $scope.newFollowUpNote = '';
                                    try {
                                        if (form && form.newFollowUpNote && angular.isFunction(form.newFollowUpNote.$setViewValue)) {
                                            form.newFollowUpNote.$setViewValue('');
                                            if (angular.isFunction(form.newFollowUpNote.$render)) form.newFollowUpNote.$render();
                                        }
                                    } catch (e) {}
                                    try {
                                        if ($scope.followUpForm && $scope.followUpForm.newFollowUpNote && angular.isFunction($scope.followUpForm.newFollowUpNote.$setViewValue)) {
                                            $scope.followUpForm.newFollowUpNote.$setViewValue('');
                                            if (angular.isFunction($scope.followUpForm.newFollowUpNote.$render)) $scope.followUpForm.newFollowUpNote.$render();
                                        }
                                    } catch (e) {}
                                    if (form && angular.isFunction(form.$setPristine)) { form.$setPristine(); if (angular.isFunction(form.$setUntouched)) form.$setUntouched(); }
                                    if ($scope.followUpForm && angular.isFunction($scope.followUpForm.$setPristine)) { $scope.followUpForm.$setPristine(); if (angular.isFunction($scope.followUpForm.$setUntouched)) $scope.followUpForm.$setUntouched(); }
                                } catch (e) {}
                            });
                            $scope.isSavingNote = false;
                        }, function (errGet) {
                            $scope.inlineAlertMessage = { type: 'success', text: 'Case Plan created.' };
                            $scope.isSavingNote = false;
                        });
                    }, function (errAppend) {
                        $scope.inlineAlertMessage = { type: 'success', text: 'Case Plan created.' };
                        var appendMsg = (errAppend && errAppend.data && errAppend.data.message) ? errAppend.data.message : 'Error adding follow-up note after creating case plan.';
                        $scope.inlineAlertMessage = { type: 'danger', text: appendMsg };
                        try { $scope.getCaseplanByID(newId, 'edit'); } catch (e) {}
                        $scope.isSavingNote = false;
                    });
                } else {
                    $scope.inlineAlertMessage = { type: 'success', text: 'Case Plan created.' };
                    $scope.isSavingNote = false;
                }
            }, function (err) {
                var msg = (err && err.data && err.data.message) ? err.data.message : 'Error creating Case Plan with note';
                $scope.inlineAlertMessage = { type: 'danger', text: msg };
                $scope.isSavingNote = false;
            });
        }
    };

    $scope.downloadCaseplan = function(id) {
        $http.get('caseplan/'+id+'/download').then(function(resp){
            var popup_window = $window.open('/download/'+resp.data.folder+'/'+resp.data.filename);
            if (popup_window === null || typeof(popup_window) === 'undefined') {
                toaster.pop({
                    type: 'error',
                    body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        }, function(err){
            toaster.pop({
                type: 'error',
                body: 'Something went wrong! Try again.',
                showCloseButton: true,
                timeout: 5000
            });
        });
    };

    //Case plan ends here

    $scope.alertMessage = function(type,data){
        toaster.pop({
            type: type,
            body: (data.message)?data.message:(type === 'error')?'Something went wrong.':'Operation success!',
            showCloseButton: true,
            timeout: 2000
        });
    }

};

function reportsCtrl($scope, $rootScope, $http, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, toaster, $state, ParticipantService, $window,ConfirmOnDelete, $filter) {

    $scope.basicRecidivism = [];
    $scope.recidivismByOffense = [];
    $scope.assignedParticipants = [];
    $scope.criminaljusticereport = {};
    $scope.crimestatistics = [];
    $scope.criminaljusticereport.participantID = 'empty';
    $scope.criminaljusticereport.crimetype = 'empty';
    $scope.criminaljusticereport.subtype = 'empty';
    $scope.participants = [];

    $scope.years = [];
    var minYear = 1900;
    var maxYear = 2040;
    $scope.currentYear = new Date().getFullYear().toString();

    for(var i = minYear; i< maxYear+1 ; i++){
        $scope.years.push(i);
    }

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'Reentry Data'},
            {extend: 'csv', title: 'Reentry Data'},
//            {extend: 'pdf', title: 'Custom Report'}
        ]);

    $scope.dtColumnDefs = [
        //DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap')
    ];


    $scope.setPDFOrientation = function(orient){
        $scope.pdfOrientation = orient;
    };
    $scope.setPDFPageSize = function(size){
        $scope.pdfPage = size;
    };

    //General report- Participant Contact Listing datatable options
    $scope.dtOptionsPCL = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/contactlist',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
                /*console.log(res.responseJSON.message);*/
            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Participant Contact Listing'},
            {
                extend: 'pdf', title: 'Participant Contact Listing',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });


    $scope.dtColumnsPCL = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Current Address').renderWith(function (data, type, full) { // combine multiple json column values in single <td>
            var address = '';
            var addr = {};
            if(!_.isEmpty(data.addresses)){
                var addr = _.find(data.addresses, function(o) { return o.isCurrent == true; });
                //if current address not present
                if (_.isEmpty(addr)) {
                    addr = data.addresses[0];
                }

                if (addr.address1.trim()) {
                    address = address + addr.address1 + ', ';
                }
                if (addr.address2) {
                    address = address + addr.address2.trim() + ', ';
                }
                if (addr.city.trim()) {
                    address = address + addr.city + ', ';
                }
                if (addr.state) {
                    address = address + addr.state.stateDesc + ', ';
                }
                if (addr.zip) {
                    address = address + addr.zip;
                }
            }
            return address;
        }),
        DTColumnBuilder.newColumn(null).withTitle('Phone Number').renderWith(function (data, type, full) {
            var phone = '';
            var addr = {};
            if(!_.isEmpty(data.addresses)){
                var addr = _.find(data.addresses, function(o) { return o.isCurrent == true; });
                //if current address not present
                if (_.isEmpty(addr)) {
                    addr = data.addresses[0];
                }

                if (!_.isEmpty(addr.phone)) {
                    var pPhone = -1;
                    var sPhone = -1;
                    _.forEach(addr.phone, function (sphoneNum, $index) {
                        if(sphoneNum.phoneType === 'Primary'){
                            pPhone = $index;
                        } else if(sphoneNum.phoneType === 'Secondary'){
                            if($index == 0){
                                sPhone = $index;
                            }
                        }
                    });
                    if(pPhone > -1){
                        phone =  addr.phone[pPhone].phoneNum
                    } else if(((sPhone===0) && (addr.phone.length === 1))||(sPhone!==0)){
                        phone =  addr.phone[0].phoneNum
                    } else {
                        phone =  addr.phone[1].phoneNum
                    }
                }
            }
            return phone;
        }),
        DTColumnBuilder.newColumn(null).withTitle('Email Address').renderWith(function (data, type, full) {
            var email = '';
            var addr = {};
            if (!_.isEmpty(data.addresses)) {
                var addr = _.find(data.addresses, function (o) {
                    return o.isCurrent == true;
                });
                //if current address not present
                if (_.isEmpty(addr)) {
                    addr = data.addresses[0];
                }

                if (addr.email) {
                    email = addr.email;
                }
            }
            return email;
        })
    ];


    //General report- Demographic datatable options
    $scope.dtOptionsPDR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/participantsdemographic',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Participants Demographic Report'},
            {
                extend: 'pdf', title: 'Participants Demographic Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsPDR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('gender.genderDesc').withTitle('Gender').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('race.raceDesc').withTitle('Race').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('veteran').withTitle('Veteran').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('maritalstatus.mstatusDesc').withTitle('Marital Status').withOption('defaultContent', ' ')
    ];

    //General report- Homeplan datatable options
    $scope.dtOptionsHPR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/homeplan',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Participants Demographic Report'},
            {
                extend: 'pdf', title: 'Participants Demographic Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsHPR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('contactname').withTitle('Contact Name').withOption('defaultContent', ' '),
        /*DTColumnBuilder.newColumn('homephone').withTitle('Phone').withOption('defaultContent', ' '),*/
        DTColumnBuilder.newColumn(null).withTitle('Phone').renderWith(function (data, type, full) {
            var phone = '';
            var addr = {};
            if (!_.isEmpty(data.phone)) {
                var pPhone = -1;
                var sPhone = -1;
                _.forEach(data.phone, function (sphoneNum, $index) {
                    if(sphoneNum.phoneType === 'Primary'){
                        pPhone = $index;
                    } else if(sphoneNum.phoneType === 'Secondary'){
                        if($index == 0){
                            sPhone = $index;
                        }
                    }
                });
                if(pPhone > -1){
                    phone =  data.phone[pPhone].phoneNum
                } else if(((sPhone===0) && (data.phone.length === 1))||(sPhone!==0)){
                    phone =  data.phone[0].phoneNum
                } else {
                    phone =  data.phone[1].phoneNum
                }
            }
            return phone;
        }),
        DTColumnBuilder.newColumn('city').withTitle('City').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state').withTitle('State').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('zip').withTitle('Zip').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('relationship').withTitle('Relationship to Contact').withOption('defaultContent', ' ')
    ];

    //General report- CJH datatable options
    $scope.dtOptionsCJH = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/criminaljusticereport',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withButtons([
            {extend: 'excel', title: 'CriminalJustice'},
            {extend: 'pdf', title: 'CriminalJustice',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'select',
                bRegex: false,
                values :["Crime Against Persons","Crime Against Property","Inchoate Crime","Statutory Crime"]
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCJH = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('crimetype').withTitle('Type of Crime').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('subcrimetype').withTitle('Sub Type of Crime').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Offense').renderWith(function(data) {
            return $filter('date')(data.offensedate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Conviction to Contact').renderWith(function(data) {
            return $filter('date')(data.convictionordismissaldate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' ')

    ];


    //custom report datatable options
    $scope.dtOptionsCR = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'CustomReport'},
            {
                extend: 'pdf', title: 'Custom Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]);
    //program budget report datatable options
    $scope.dtOptionsPBR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/programbudget',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Program Budget Report'},
            {
                extend: 'pdf', title: 'Program Budget Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsPBR = [
        DTColumnBuilder.newColumn(null).withTitle('Program/Initiative').renderWith(function (data, type, full) {
            return data.programName + '/' + data.initiativeName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('name').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('cost').withTitle('Cost per Participant').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('numberAssigned').withTitle('Number Assigned').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('totalBudget').withTitle('Total Budget').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('utilizedBudget').withTitle('Budget Utilized').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('remainingBudget').withTitle('Budget Remaining').withOption('defaultContent', ' ')
    ];

    //Need report datatable options
    $scope.dtOptionsNR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/needreport',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Need Report'},
            {
                extend: 'pdf', title: 'Need Report',
                orientation: 'portrait',
                 pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsNR = [
        DTColumnBuilder.newColumn('service').withTitle('Service').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativename').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('suppliername').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assigned').withTitle('Assigned').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('waitlist').withTitle('Wait Listed').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('balance').withTitle('Balance').withOption('defaultContent', ' ')
    ];

    //Utilization report datatable options
    $scope.dtOptionsUR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/utilizationreport',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Utilization Report'},
            {
                extend: 'pdf', title: 'Utilization Report',
                orientation: 'portrait',
                 pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsUR = [
        DTColumnBuilder.newColumn('suppliername').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('programname').withTitle('Service').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assigned').withTitle('Assigned').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('availableCapacity').withTitle('Available').withOption('defaultContent', ' ')
    ];

    //Completion report datatable options
    $scope.dtOptionsCMPLR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/completionreport',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Completion Report'},
            {
                extend: 'pdf', title: 'Completion Report',
                orientation: 'portrait',
                 pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
        .withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCMPLR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Completion Date').renderWith(function(data){
            return $filter('date')(data.completedAt, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' ')
    ];


    //Recidivism by offense report datatable options
    $scope.dtOptionsRBOR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/recidivismbyoffense',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            { extend: 'excel', title: 'Completion Report' },
            { extend: 'pdf', title: 'Completion Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }

            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsRBOR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('crimetype').withTitle('Type of Crime').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Offense').renderWith(function(data){
            return $filter('date')(data.offensedate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Conviction').renderWith(function(data){
            return $filter('date')(data.cddate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('sentence').withTitle('Sentence').withOption('defaultContent', ' ')
    ];

    //Attendance report- Attendance datatable options
    $scope.attendance = {};
    $scope.attendance.tempParams = [];
    $scope.attendanceReport = [];

    $scope.dtOptionsATR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/attendancereport/',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    '/reports/attendancereport/'+$scope.attendance.category+'/'+JSON.stringify($scope.attendance.tempParams)
                );
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            { extend: 'excel', title: 'Attendance' },
            { extend: 'pdf', title: 'Attendance Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }

            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsATR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('present').withTitle('No. of Days Attended').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('absent').withTitle('No. of Days Absent').withOption('defaultContent', ' ')
    ];

    $scope.dtInstanceATR = function(instance) {
        $scope.instanceATR = instance;
    }

    //Case Load report- Case Load datatable options
    $scope.dtOptionsCLR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/caseloadreport',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {   extend: 'excel', title: 'Case Load' },
            {   extend: 'pdf', title: 'Case Load',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCLR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('userName').withTitle('Assigned To').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('role').withTitle('Supervision Level').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Participant Status').renderWith(function (data, type, full) {
            return (data.isActive === true )?"<span class='label label-success'>Active</span>" : (data.isActive === true )?"<span class='label label-warning'>InActive</span>":'';
        })
    ];

    //Recidivism- All Crimes Report options
    $scope.dtOptionsACR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/basicrecidivism',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {   extend: 'excel', title: 'All Crimes' },
            {   extend: 'pdf', title: 'All Crimes',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsACR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('crimetype').withTitle('Type of Crime').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Offense').renderWith(function(data){
            return $filter('date')(data.offensedate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Conviction').renderWith(function(data){
            return $filter('date')(data.cddate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('sentence').withTitle('Sentence').withOption('defaultContent', ' ')
    ];


    //Case Notes report- Case Notes datatable options

    $scope.caseNotes = {};
    $scope.caseNotes.prcntsCNR = [];
    /*$scope.instanceCNRA = {};
    $scope.instanceCNRCC = {};
    $scope.instanceCNRCR = {};
    $scope.instanceCNRPR = {};

    $scope.dtInstanceCNRA = function (instance) {
        $scope.instanceCNRA = instance;
    };
    $scope.dtInstanceCNRCC = function (instance) {
        $scope.instanceCNRCC = instance;
    };
    $scope.dtInstanceCNRCR = function (instance) {
        $scope.instanceCNRCR = instance;
    };
    $scope.dtInstanceCNRPR = function (instance) {
        $scope.instanceCNRPR = instance;
    };*/

    $scope.dtOptionsCNRA = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/attendance/'+JSON.stringify($scope.caseNotes.prcntsCNR),
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            { extend: 'excel', title: 'Case Notes Attendance' },
            { extend: 'pdf', title: 'Case Notes Attendance',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCNRA = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Case Notes').renderWith(function(data){
            return '<button tooltip-placement="top-left" tooltip="View Case Notes" class="label-success" onclick="angular.element(this).scope().getcaseNotesByPrcnt(this.value)" value="'+data.attendanceID+'">View Case Notes</button>'
        }).withOption('defaultContent', ' ')
    ];

    $scope.dtOptionsCNRCC = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/caseMgntReviews/'+JSON.stringify($scope.caseNotes.prcntsCNR),
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            { extend: 'excel', title: 'Case Notes Client Contact' },
            { extend: 'csv', title: 'Case Notes Client Contact' },
            { extend: 'pdf', title: 'Case Notes Client Contact',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCNRCC = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('notes').withTitle('Case Notes').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('topic').withTitle('Topic').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('timeSpent').withTitle('Time Spent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('contactType').withTitle('Contact Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Contact').renderWith(function(data) {
            return $filter('date')(data.date, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('anyRerrals').withTitle('Referral Needed').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('additionalCost').withTitle('Additional Cost').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('reviewer').withTitle('Reviewer').withOption('defaultContent', ' ')

    ];

    $scope.dtOptionsCNRCR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/custodyreviews/'+JSON.stringify($scope.caseNotes.prcntsCNR),
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            { extend: 'excel', title: 'Case Notes Custody Review' },
            { extend: 'pdf', title: 'Case Notes Custody Review',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCNRCR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('notes').withTitle('Case Notes').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('topic').withTitle('Topic').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('timeSpent').withTitle('Time Spent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Review').renderWith(function(data){
            return $filter('date')(data.date, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('newArrest').withTitle('New Arrests').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supervisionLevel').withTitle('Supervision Level').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('risk').withTitle('Risk of Recidivism').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('reviewer').withTitle('Reviewer').withOption('defaultContent', ' ')

    ];

    $scope.dtOptionsCNRPR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/programreviews/'+JSON.stringify($scope.caseNotes.prcntsCNR),
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            { extend: 'excel', title: 'Case Notes Program Update' },
            { extend: 'pdf', title: 'Case Notes Program Update',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnsCNRPR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('notes').withTitle('Case Notes').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('topic').withTitle('Topic').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('timeSpent').withTitle('Time Spent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Review').renderWith(function(data){
            return $filter('date')(data.date, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('type').withTitle('Assessment Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('reviewer').withTitle('Reviewer').withOption('defaultContent', ' ')
    ];


    /*$scope.getCaseNotesReports = function (category) {
        switch(category) {
            case 'attendance' :
                $scope.instanceCNRA.reloadData();
            break;
            case 'caseMgntReviews' :
                //$scope.instanceCNRCC.reloadData();
            break;
            case 'custodyreviews' :
                //$scope.instanceCNRCR.reloadData();
            break;
            case 'programreviews' :
                //$scope.instanceCNRPR.reloadData();
            break;
        }
    };*/

    $scope.caseNotesByPrcnt = [];
    $scope.getcaseNotesByPrcnt = function (caseNotesID) {
        if(caseNotesID){
            $http.get('/attendance/casenotesbyprcnt/' + caseNotesID).then(function (res) {
                $scope.caseNotesByPrcnt = res.data;
                $state.go('reports.view_reportcasenote_detail');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body:  err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.caseNotesByPrcnt = [];
            })
        } else {
            $scope.caseNotesByPrcnt = [];
        }
    };


    $scope.ptnReport = {};
    var ptnReportInitID = 'empty';

    $scope.dtInstancePTNR = {};
    $scope.ptnReport.initiativeID = 'init';
    //Participation Report option
    $scope.dtOptionsPTNR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/participation/',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    '/reports/participation/' +$scope.ptnReport.initiativeID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Participation Report'},
            {extend: 'pdf', title: 'Participation Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }}

        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            },{
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });
    ;

    $scope.dtColumnsPTNR = [
        DTColumnBuilder.newColumn(null).withTitle('Participant Name').renderWith(function(data) {
            return data.firstname+' '+data.lastname;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function(data){
            return $filter('date')(data.enrolldate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Completion Date').renderWith(function(data){
            return $filter('date')(data.enddate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Disenroll Date').renderWith(function(data){
            return $filter('date')(data.disenrolldate, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('defaultContent', ' ')

    ];

    //For case notes details
    $scope.dtOptionsCNDetail = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'Reentry Data'},
            {extend: 'csv', title: 'Reentry Data'},
//            {extend: 'pdf', title: 'Custom Report'}
        ]).withOption('responsive', true);


    //Get participants
    $scope.viewParticipants = function () {
        ParticipantService.viewParticipants().then(function (res) {
            $scope.participants = res.data;
        }, function (err) {
            $scope.participants = [];
        });
    };

    /**
     * Bar Chart Options
     */
    $scope.participantsByProgramsConfig = {
        loading: true,
        options: {
            chart: {
                type: 'column'
            }
        },
        title: {
            text: 'Participants By Initiative'
        },
        xAxis: {
            title: {
                text: null
            }
        },
        yAxis: {
            min: 0,
            title: {
                text: 'Number of Participants',
                align: 'high'
            },
            labels: {
                overflow: 'justify'
            }
        },
        legend: {
            enabled: false
        },
        plotOptions: {
            series: {
                borderWidth: 0,
                dataLabels: {
                    enabled: true,
                    format: '{point.y:.1f}%'
                }
            }
        },
        series: []
    };

    $scope.participantsByReviewsConfig = {
        loading: true,
        options: {
            chart: {
                type: 'column'
            }
        },
        title: {
            text: 'Monthly Participants Reviews'
        },
        xAxis: {
            categories: [ 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec' ],
        },
        yAxis: {
            min: 0,
            title: {
                text: 'No of participants'
            },
        },
        plotOptions: {
            column: {
                stacking: 'normal',
                dataLabels: {
                    enabled: true,
                }
            }
        },
        series: []
    };

    //To Program Participation by Service Type report chart options
    $scope.pgmPrtptnBySrveTypeConfig = {
        loading: true,
        options: {
            chart: {
                type: 'column'
            }
        },
        title: {
            text: 'Participation'
        },
        xAxis: {
            categories: [],
        },
        yAxis: {
            min: 0,
            title: {
                text: 'No of participants'
            },
        },
        plotOptions: {
            column: {
                stacking: 'normal',
                dataLabels: {
                    enabled: true,
                }
            }
        },
        series: []
    };

    $scope.participantsByEmployerConfig = {
        options: {
            chart: {
                type: 'column'
            }
        },
        title: {
            text: 'Participants By Employer'
        },
        xAxis: {
            type: 'category',
            labels: {
                rotation: -45,
                style: {
                    fontSize: '13px',
                    fontFamily: 'Verdana, sans-serif'
                }
            }
        },
        yAxis: {
            min: 0,
            title: {
                text: 'No of participants'
            }
        },
        legend: {
            enabled: false
        },
        tooltip: {
            pointFormat: 'No of participants: <b>{point.y:.1f} </b>'
        },
        series: [{
            name: 'Participants',
            data: [],
            dataLabels: {
                enabled: true,
                rotation: -90,
                color: '#FFFFFF',
                align: 'right',

                y: 10, // 10 pixels down from the top
                style: {
                    fontSize: '13px',
                    fontFamily: 'Verdana, sans-serif'
                }
            }
        }]
    };
    $scope.participantsPieChartConfig =  {
        loading: false,
        options: {
            chart: {
                type: 'pie'
            }
        },
        title: {
            text: 'Participants By Race'
        },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.name}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

    $scope.piechart={};
    $scope.generatePieChart = function (type) {

        switch(type){
            case 'race' :
                $scope.participantByRaceChart();
                break;
            case 'county' :
                $scope.participantByCountyChart();
                break;
            case 'activeInsurance' :
                $scope.participantByInsuranceChart();
                break;
            case 'medicalEquipNeeds' :
                $scope.participantMedicalEquipmentChart();
                break;
            case 'justiceHistory' :
                $scope.participantCJHChart();
                break;
        }
    };

    $scope.participantByRaceChart = function(){
        $scope.participantsPieChartConfig.title.text = 'Participants By Race';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/reports/participantsbyrace').then(function (response) {
            $scope.participantsPieChartConfig.series.push(response.data);
        },function(err){
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.loadGraphs = function(){
        $scope.participantByRaceChart();
        $scope.getParticipantsByReviews();

        //To Program Participation by Service Type report chart
        $http.get('/reports/pgmprtptnbysrvetype').success(function (response) {
            $scope.pgmPrtptnBySrveTypeConfig.loading = false;
            //$scope.pgmPrtptnBySrveTypeConfig.xAxis.categories.push(response.services);
            $scope.pgmPrtptnBySrveTypeConfig.series.push(response.chartData);
        });

    };


    $scope.participantByCountyChart = function() {
        $scope.participantsPieChartConfig.title.text = 'Participants By County';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/reports/participantsbycounty').then(function (response) {
            $scope.participantsPieChartConfig.series.push(response.data);
        },function(err){
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.participantByInsuranceChart = function() {
        $scope.participantsPieChartConfig.title.text = 'Active Medical Insurance';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/charts/activeinsurance').then(function (response) {
            var res = {
                name:"Count",
                colorByPoint : true,
                data : response.data
            };
            $scope.participantsPieChartConfig.series.push(res);
        },function(err){
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.participantMedicalEquipmentChart = function() {
        $scope.participantsPieChartConfig.title.text = 'Medical Equipment Needs';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/charts/medicalneeds').then(function (response) {
            var res = {
                name:"Count",
                colorByPoint : true,
                data : response.data
            };
            $scope.participantsPieChartConfig.series.push(res);
        }, function(err){
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.participantCJHChart = function() {
        $scope.participantsPieChartConfig.title.text = 'Justice History by Crime Type';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/reports/justicehistorybycrmtype').then(function (response) {
            $scope.participantsPieChartConfig.series.push(response.data);
        }, function(err){
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.getParticipantsByReviews = function (year) {
        if(!year){
            year = $scope.currentYear;
        }
        $http.get('/reports/participantsbyreviews/'+year).success(function (response) {
            $scope.participantsByReviewsConfig.loading = false;
            $scope.participantsByReviewsConfig.series = response;
        });
    };

    $scope.suppliers = [];
    $scope.getSuppliers = function () {
        $http.get('/supplier').then(function(resp){
            $scope.suppliers=resp.data;
        });
    }


    $scope.supplierReports=[];
    $scope.showSupplierReport = false;
    $scope.getSupplierReport = function (id) {
        if(_.isEmpty(id)){
            $scope.showSupplierReport = false;
            $scope.supplierReports=[];
        }else{
            $http.get('/reports/supplier/'+ id).then(function(resp){
                /*$scope.supplierReports=resp.data;*/
                if(resp.data){
                    $scope.supplierReports = {};
                    $scope.tempSObj = {
                        _id: resp.data._id,
                        name: resp.data.name,
                        email: resp.data.email,
                        services: resp.data.services
                    };
                    $scope.pPhone = -1;
                    $scope.sPhone = -1;
                    if(resp.data.phone && resp.data.phone.length){
                        angular.forEach(resp.data.phone, function (rsPhone, $index) {
                            if(rsPhone.phoneType == 'Primary'){
                                $scope.pPhone = $index;
                            } else if(rsPhone.phoneType == 'Secondary'){
                                if($index == 0){
                                    $scope.sPhone = $index;
                                }
                            }
                        });
                        if(resp.data.phone && resp.data.phone.length > 0){
                            if($scope.pPhone > -1){
                                $scope.tempSObj.phone = {
                                    phoneNum: resp.data.phone[$scope.pPhone].phoneNum,
                                    phoneType: resp.data.phone[$scope.pPhone].phoneType
                                };
                            } else if((($scope.sPhone== 0) && (rs.phone.length === 1))||($scope.sPhone!==0)){
                                $scope.tempSObj.phone = {
                                    phoneNum: resp.data.phone[0].phoneNum,
                                    phoneType: resp.data.phone[0].phoneType
                                };
                            } else {
                                $scope.tempSObj.phone = {
                                    phoneNum: resp.data.phone[1].phoneNum,
                                    phoneType: resp.data.phone[1].phoneType
                                };
                            }
                        }
                    }
                    $scope.supplierReports = $scope.tempSObj;
                }
                $scope.showSupplierReport = true;
            }, function (err) {
                $scope.showSupplierReport = false;
                $scope.supplierReports=[];
                toaster.pop({
                    type: 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }

    }

    $scope.createSupplierReport = function (supplierID) {

        if(supplierID){
            $http.get('/reports/supplier/createpdf/'+ supplierID).success(function (res) {
                if(res.message == 'created'){
                   var popup_window = $window.open('/reports/downloadpdf/supplier-report');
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
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please select supplier.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.resetSupplierReport = function () {
        $scope.supplierReports=[];
        $scope.showSupplierReport = false;
    };

    $scope.prereleasecontacts=[];
    $scope.prerelease_report=function () {
        $http.get('/assignedprereleasecontact').success(function (res){
            $scope.prereleasecontacts=res;
        });
    }

    $scope.initiatives=[];
    $scope.getInitiatives=function(){
        $http.get('/initiativesForAssignments').then(function (res){
            $scope.initiatives=res.data;
        },function(err){
            toaster.pop({
                type: 'error',
                body: 'Error occurred while getting initivatives list',
                showCloseButton: true,
                timeout: 2000
            });
        });

    };
    $scope.dtInstancePart = function(instance){
        $scope.dtInstancePTNR = instance;
    }
    $scope.participation=[];
    $scope.initiativeInfo=[];
    $scope.getParticipationReport=function(initiativeID){
        if(initiativeID){
            $scope.dtInstancePTNR.reloadData();
           /* ptnReportInitID = $scope.ptnReport.initiativeID;
            $http.get('/reports/participation/'+initiativeID).then(function (res){
                $scope.participation=res.data.participantsInfo;
                $scope.initiativeInfo=res.data.initiativeInfo;
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred while getting participation report',
                    showCloseButton: true,
                    timeout: 2000
                });
            });*/
        } else {
            ptnReportInitID = 'empty';
            $scope.participation=[];
            $scope.initiativeInfo=[];
        }
    };

    $scope.customReportCategories=[];
    $scope.getCustomReportCategories=function () {
        $http.get('/reports/customreport/category').then(function (res) {
            $scope.customReportCategories = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body:  err.data,
                showCloseButton: true,
                timeout: 2000
            });
            $scope.customReportCategories = [];
        })
    }
    $scope.customReport={};
    $scope.customReport.fieldsObj=[];
    $scope.fieldsObjCopy=[];
    $scope.customReportFields=[];
    $scope.customReportSubCategories=[];
    $scope.isSubData = null;
    $scope.showCustomGrid = false;

    $scope.getSubCategories=function(category){
        $scope.showCustomGrid = false;
        $scope.customReportFields = [];
        $scope.showSaveLink = false;
        if(category){
            $scope. customReport.fieldsObj=[];
            $scope.customReportSubCategories=[];
            $http.get('/reports/customreport/subcategory/'+category).then(function (res) {
                $scope.customReportSubCategories = res.data;
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body:  'Something went wrong, Unable to get Sub-categories!',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.customReportSubCategories = [];
            $scope.customReport.fieldsObj=[];
            $scope.customReport.subCategory='';
        }
    }

    $scope.getCategoryFields=function(subcategory){
        if(subcategory){
            $scope.customReportFields=[];
            $http.get('/reports/customreport/fields/'+subcategory).then(function (res) {
                $scope.customReportFields = res.data.fields;
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body:  err.data,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.customReportFields = [];
            })
        } else {
            $scope.customReportFields = [];
            $scope.customReport.fieldsObj = [];
            $scope.showCustomGrid = false;
            $scope.showSaveLink = false;
        }
    }

    $scope.customReportData=[];
    $scope.customReportHistory=[];
    $scope.showHistory = false;
    $scope.showSaveLink = false;
    $scope.saveText = false;
    $scope.getCustomReportHistory = function(){
        $http.get('/reports/customReportHistory').then(function (resp) {
            $scope.customReportHistory= resp.data;
        });
    };
    //$scope.getCustomReportHistory();

    //get custom report
    $scope.getCustomReport=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $http.post('/reports/customreport',$scope.customReport).then(function (res) {
                $scope.showCustomGrid = true;
                $scope.fieldsObjCopy=$scope.customReport.fieldsObj;
                $scope.customReportData = res.data.reportData;
                $scope.customReport.query = res.data.query;
                $scope.showSaveLink = true;
                $scope.saveText.Selected=false;
                $state.go('reports.custom.demographic');
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body:  err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.customReport.query = null;
                $scope.showSaveLink = true;
                $scope.customReportData=[];
                $scope.fieldsObjCopy=[];
            })
        }else{
            $scope.customReportData=[];
        }
    }

    $scope.resetCustomReport = function(){
        $scope.customReportFields = [];
        $scope.customReport = {};
        $scope.customReport.fieldsObj = [];
        $scope.showCustomGrid = false;
        $scope.showSaveLink = false;
        $scope.customReportData=[];
        $scope.fieldsObjCopy = [];
        $scope.customReportSubCategories = [];
        $scope.$broadcast('show-errors-reset');
    }

    $scope.saveCustomReportHistory = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.post('/reports/saveCustomReport', $scope.customReport).then(function (res) {
                $scope.showSaveLink = false;
                $scope.showSaveLink = false;
                $scope.saveText.Selected=false;
                $scope.customReport.reportName = '';
                $scope.getCustomReportHistory();
                toaster.pop({
                    type: 'success',
                    body: "Report saved successfully",
                    showCloseButton: true,
                    timeout: 2000
                });
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: "Unable to save this report",
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    }

    $scope.enableshowCustomGrid = function () {
        $scope.showCustomGrid = false;
    };

    $scope.getCustomReportByHistory=function(obj, form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.showCustomGrid = true;
            $http.post('/reports/customreport', JSON.parse(obj.query)).then(function (res) {
                $scope.customReport = JSON.parse(obj.query);
                $scope.customReport.history = obj;
                $scope.fieldsObjCopy = JSON.parse(obj.query).fieldsObj;
                $scope.customReportData = res.data.reportData;
                $scope.showSaveLink = false;
                $scope.saveText.Selected=false;
                $state.go('reports.custom.demographic');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.customReportData = [];
                $scope.fieldsObjCopy = [];
            })
        }
    }

    $scope. deleteCustomReportHistory = function(obj){
        var hid = obj._id;
        if(hid) {
            ConfirmOnDelete.confirm("Are you sure want to delete custom report settings?",function(data) {
                if (data) {
                    $http.delete('/reports/customReportHistory/' + hid).then(function (res) {
                        $scope.getCustomReportHistory();
                        toaster.pop({
                            type: 'success',
                            body: 'Report settings deleted successfully!',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Something went wrong',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            });
        } else {
            toaster.pop({
                type: 'warning',
                body: 'Please select report to delete.!',
                showCloseButton: true,
                timeout: 2000
            });
        }

    };

    //To show Report History from custom report main page
    $scope.showReportHistory = function () {
        $scope.showHistory = true;
        $scope.customReport.history = '';
        $scope.showCustomGrid = false;
    };
    //To show home page of custom report from Report History
    $scope.showCustomReport = function () {
        $scope.showHistory = false;
        $scope.showSaveLink = false;
        $scope.saveText = false;
        $scope.customReport = {};
        $scope.showCustomGrid = false;
        $scope.customReportSubCategories = [];
        $scope.customReportFields = [];
    };

    /*Attendance Report Changes --- Start*/
    $scope.attndnceInitvesList = [];
    $scope.attndncePrcntsList = [];
    $scope.getInitvesOrPrcnts = function (category) {
        $scope.attendanceReport = [];
        $scope.attendance.initvesList = [];
        $scope.attendance.prcntList = [];
        if(category=== 'attendnceRprtByInitve'){
            $scope.attndncePrcntsList = [];
            $http.get('/attendance/getInitvesorPrcnt/'+category).then(function (res) {
                $scope.attndnceInitvesList = res.data;
            }, function (err) {
                $scope.attndncePrcntsList = [];
                $scope.attndnceInitvesList = [];
            })
        } else if(category=== 'attendnceRprtByPrcnt'){
            $scope.attndnceInitvesList = [];
            $http.get('/attendance/getInitvesorPrcnt/'+category).then(function (res) {
                $scope.attndncePrcntsList = res.data;
            }, function (err) {
                $scope.attndncePrcntsList = [];
                $scope.attndnceInitvesList = [];
            })
        } else {
            $scope.attndncePrcntsList = [];
            $scope.attndnceInitvesList = [];
        }
    };


    $scope.getAttendanceReport = function ( form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            if($scope.attendance.category === 'attendnceRprtByInitve'){
                angular.copy($scope.attendance.initvesList,$scope.attendance.tempParams);
            } else {
                angular.copy($scope.attendance.prcntList, $scope.attendance.tempParams);
            }
            $scope.instanceATR.reloadData();
            /*$http.get('/reports/attendancereport/'+$scope.attendance.category+'/'+JSON.stringify($scope.attendance.tempParams)).then(function (res) {
                $scope.attendanceReport = res.data;
            },function (err) {
                $scope.attendanceReport = [];
                $scope.attendance.tempParams = [];
                toaster.pop({
                    type: 'error',
                    body:  err.data,
                    showCloseButton: true,
                    timeout: 2000
                });
            });*/
        } else {
            $scope.attendanceReport = [];
            /*$scope.attendance = {};*/
            $scope.attendance.tempParams = [];
        }
    };

    $scope.attendnceRprt = function () {
        $scope.attendanceReport = [];
    };
    /*Attendance Report Changes --- End*/

    /*Participant Activity Report Changes --- Start*/

    $scope.prcntsAssignedToUser = [];

    $scope.getAssignedToUser = function () {
        $http.get('/participants/assigned/user').then(function (res) {
            $scope.prcntsAssignedToUser = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body:  'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.prcntsAssignedToUser = [];
        })
    };

    $scope.pcntActivityReport = {};
    $scope.pcntActivityReport.pcntID = 'empty';

    $scope.dtInstancePartPAR = function(instance){
        $scope.dtInstancePAR = instance;
    }

    //Participant Activity Report option
    $scope.dtOptionsPAR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/participantactivity',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    '/reports/participantactivity/' + $scope.pcntActivityReport.pcntID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Participant Activity Report'},
            {extend: 'pdf', title: 'Participant Activity Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function(doc){
                    doc.pageOrientation = ($scope.pdfOrientation)?$scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage)?$scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin:[0,0,0,0]};
                    doc.styles.tableHeader.alignment = 'left';
                }}
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });
    ;

    $scope.dtColumnsPAR = [
        DTColumnBuilder.newColumn('module').withTitle('Module').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('subModule').withTitle('Sub-Module').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('action').withTitle('Action').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated By').renderWith(function (data) { return data.firstName+" "+data.lastName; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return $filter('date')(data.dateTime, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Time').renderWith(function (data) {
            return $filter('date')(data.dateTime, 'HH:mm:ss');
        }).withOption('defaultContent', ' ')
    ];

    $scope.getParticipantActivity = function(pcntID){
        if(pcntID){
            $scope.dtInstancePAR.reloadData();
        }
    }
    /*Participant Activity Report Changes --- End*/


}

/* Supplier Controller */
function supplierCtrl($rootScope, $scope, $state, $http, DTOptionsBuilder, DTColumnBuilder, DTColumnDefBuilder, toaster,LookupService,ConfirmOnDelete,$filter, $compile) {

    $scope.regions = [];
    LookupService.getRegions().then(function(res){
        $scope.regions = res.data;
    });

    $scope.search={};
    $scope.search.services=[];
    $scope.dtOptionsSP = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/supplier/filter',
            type: 'POST',
            dataType: "JSON",
            data : function(d, settings){
                    var programIDs=[];
                    $scope.search.services.map(function(progObj){
                        programIDs.push(progObj._id);
                    });
                   return {pid:programIDs};
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error : function(res){
            }
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'excel', title: 'Supplier List',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
            aoColumns: [{
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }, {
                type: 'text',
                bRegex: true,
                bSmart: true
            }]
        });

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    $scope.dtColumnsSP = [
        DTColumnBuilder.newColumn('name').withTitle('Supplier Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Services').renderWith(function(data) {
            return data.services.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('email').withTitle('Email Address').withOption('defaultContent', ' '),
        /*DTColumnBuilder.newColumn('phone').withTitle('Phone').withOption('defaultContent', ' '),*/
        DTColumnBuilder.newColumn(null).withTitle('Phone').renderWith(function (data, type, full) {
            var phone = '';
            if(!_.isEmpty(data.phone)){
                var pPhone = -1;
                var sPhone = -1;
                _.forEach(data.phone, function (sphoneNum, $index) {
                    if(sphoneNum.phoneType === 'Primary'){
                        pPhone = $index;
                    } else if(sphoneNum.phoneType === 'Secondary'){
                        if($index == 0){
                            sPhone = $index;
                        }
                    }
                });
                if(pPhone > -1){
                    phone =  data.phone[pPhone].phoneNum
                } else if(((sPhone===0) && (data.phone.length === 1))||(sPhone!==0)){
                    phone =  data.phone[0].phoneNum
                } else {
                    phone =  data.phone[1].phoneNum
                }
            }
            return phone;
        }),
        DTColumnBuilder.newColumn('city').withTitle('City').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state').withTitle('State').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Supplier' onclick='angular.element(this).scope().viewSupplier(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-eye-open'></i></button>"+
                "<button type='button'  access='supplier.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Supplier' onclick='angular.element(this).scope().editSupplier(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-edit'></i></button>"+
                "<button type='button'  access='supplier.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Supplier' onclick='angular.element(this).scope().deleteSupplier(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-remove'></i> </button>";
        })
    ];

    $scope.dtInstanceSP = {};
    $scope.dtInstanceSPCall = function(instance) {
        $scope.dtInstanceSP = instance;
    };

    $scope.services = [];
    $scope.states=[];
    $scope.supplier={};
    $scope.suppliers=[];
    $scope.supplieredit={};
    LookupService.getAllStates().then(function(res){
        $scope.states=res.data;
    });

    $scope.getAllServices=function(){
        $http.get('/supplier/services').then(function(resp){
            $scope.services=resp.data;
        },function(err){
            toaster.pop({
                type : 'error',
                body:err.data.message,
                showCloseButton: true,
                timeout: 5000
            });
        });
    }
    $scope.getAllServices();

    $scope.getSuppliers=function(){
        $scope.dtInstanceSP.reloadData();
        /*var programIDs=[];
        $scope.search.services.map(function(progObj){
            programIDs.push(progObj._id);
        });*/
        /*$http.post('/supplier/filter',{pid:programIDs}).then(function(resp){
                $scope.suppliers=resp.data;
            },function(err){
                toaster.pop({
                    type : 'error',
                    body:err.data.message,
                    showCloseButton: true,
                    timeout: 5000
                });
                var programIDs=[];
            });*/
    }
    //$scope.getSuppliers();

    //Phone numbers
    $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
    $scope.addNewPhoneNum = function(phoneForm) {
        $scope.$broadcast('show-errors-check-validity');
        if(phoneForm.$valid){
            if($scope.phoneNums.length < 10){
                if($scope.phoneNums[$scope.phoneNums.length -1].phoneNum){
                    if($scope.phoneNumSetting(-1)){
                        $scope.phoneNums.push({phoneNum: '', phoneType: ''})
                    }
                } else {
                    alert('Empty phone number not allowed');
                }
            } else {
                alert('Only 10 phone numbers are allowed');
            }
        } else {
            alert('Invalid data not allowed');
        }
    };
    $scope.removePhoneNum = function() {
        var lastItem = $scope.phoneNums.length-1;
        $scope.phoneNums.splice(lastItem);
        if($scope.phoneNums.length-1 < 0){
            $scope.phoneNums.push({phoneNum: '', phoneType: ''});
        }
    };
    $scope.phoneNumSetting = function (index) {
        $scope.pPhoneCount = 0;
        $scope.sPhoneCount = 0;
        angular.forEach($scope.phoneNums, function (phone) {
            if(phone.phoneType){
                if(phone.phoneType == 'Primary'){
                    $scope.pPhoneCount += 1;
                } else{
                    $scope.sPhoneCount += 1;
                }
            }
            if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
                return false;
            }
        });
        if(($scope.pPhoneCount >= 2) || ($scope.sPhoneCount >= 2)){
            if(index > -1){
                $scope.phoneNums[index].phoneType = '';
            }
            alert('Only 1 primary and Secondary phone numbers are allowed');
        } else {
            return true;
        }
    };

    $scope.supplier.classification=[];
    $scope.addOrRemoveClassification = function (accesskey) {
        var index = $scope.supplier.classification.indexOf(accesskey);
        if(index < 0){
            $scope.supplier.classification.push(accesskey);
        }else{
            $scope.supplier.classification.splice(index, 1);
        }
    }

    $scope.resetAddSpplrForm = function () {
        $scope.supplier={};
        $scope.supplier.servicesObj = [];
        $scope.supplier.services = [];
        $scope.supplier.classification=[];
        $scope.supplier.phone=[];
        $scope.phoneNums = [{phoneNum: '',phoneType: ''}];
    };

    $scope.supplier.servicesObj = [];
    $scope.supplier.services=[];
    $scope.addSupplier=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.supplier.servicesObj.forEach(function(servObj){
                $scope.supplier.services.push(servObj._id);
            });
            $scope.supplier.phone = $scope.phoneNums;
            $http.post('/supplier',$scope.supplier).then(function(resp){
                toaster.pop({
                    type : 'success',
                    body:resp.data.message,
                    showCloseButton: true,
                    timeout: 5000
                });
                $scope.resetAddSpplrForm();
                $scope.$broadcast('show-errors-reset');
                /*$scope.getSuppliers();*/
                $state.go("suppliers.view_suppliers");
            },function(err){
                toaster.pop({
                    type : 'error',
                    body: err.data.message,
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    };

    $scope.supplierview = {};
    $scope.viewSupplier = function (id) {
        $http.get('/supplier/info/' + id).success(function (response) {
            $scope.supplierview = response;
            $state.go("suppliers.view_supplier");
        });
    };

    $scope.editSupplier = function (id) {
        $http.get('/supplier/' + id).success(function (response) {
            $scope.supplieredit = response;
            var classi = $scope.supplieredit.classification;
            $scope.phoneNums = ($scope.supplieredit.phone.length > 0) ? $scope.supplieredit.phone : [{
                phoneNum: '',
                phoneType: ''
            }];
            if (typeof classi[0] !== 'undefined' && classi[0] !== null) {
                if(classi.indexOf('Disabled') > -1){
                    $scope.supplieredit.disabled = true;
                }
                if(classi.indexOf('Disadvantaged') > -1){
                    $scope.supplieredit.disadvantaged = true;
                }
                if(classi.indexOf('LGBT') > -1){
                    $scope.supplieredit.lgbt = true;
                }
                if(classi.indexOf('Minority') > -1){
                    $scope.supplieredit.minority = true;
                }
                if(classi.indexOf('Veteran') > -1){
                    $scope.supplieredit.veteran = true;
                }
                if(classi.indexOf('Woman') > -1){
                    $scope.supplieredit.woman = true;
                }
                if(classi.indexOf('Tribal') > -1){
                    $scope.supplieredit.tribal = true;
                }
                if(classi.indexOf('Faith-based') > -1){
                    $scope.supplieredit.faithBased = true;
                }
            }
            $state.go("suppliers.edit_supplier");
            $scope.supplierview = false;
        });
    };

    $scope.supplieredit.classification=[];
    $scope.addOrRemoveClassificationEdit = function (accesskey) {
        var index = $scope.supplieredit.classification.indexOf(accesskey);
        if(index < 0){
            $scope.supplieredit.classification.push(accesskey);
        }else{
            $scope.supplieredit.classification.splice(index, 1);
        }
    }
    $scope.updateSupplier = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.supplieredit.phone = $scope.phoneNums;
            $http.put('/supplier', $scope.supplieredit)
                .then(function (resp) {
                    toaster.pop({
                        type: 'success',
                        body: resp.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $state.go("suppliers.view_suppliers");
                    $scope.getSuppliers();

                },function(err){
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };
    $scope.deleteSupplier = function (id) {

        ConfirmOnDelete.confirm("Are you sure want to delete supplier?",function(data){
            if(data){
                $http.delete('/supplier/' + id).then(function (response) {
                    $scope.getSuppliers();
                    toaster.pop({
                        type: 'success',
                        body: 'Supplier deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message || 'Something went wrong!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            };
        });
    }

}

function MainCtrl($rootScope, $scope, $modalStack, $modal, $state, $http, toaster, CookieService, $filter) {

    /*$rootScope.regexpName=/^[a-zA-Z]+([\s]{1}[a-zA-Z]+)*$/;*/
    $rootScope.regexpName=/^.+$/;
    $rootScope.regexpNameSpl=/^.+$/;
    $rootScope.regexpOrgName = /^.+$/;
    $rootScope.regexpState_federalID=/^[0-9]+$/;
    $rootScope.regexpCost = /^[0-9]+$/;
    $rootScope.regexpAlphaNumeric=/^.+$/;
    $rootScope.regexpAlphaNumericSpl=/^.+$/;
    $rootScope.regexpAddress=/^.+$/;
    $rootScope.regexpEmail=/^[^\s@]+\@[^\s@]+\.[^\s@]{2,}$/;
    $rootScope.regexpRestrictSpecialChar = /^[^\/]+$/;
    $rootScope.regexpDouble = /^[0-9]\d*(\.\d+)?$/;
    $rootScope.regexpAlphaNumDot = /^[a-zA-Z0-9.\s]*$/;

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
    var UASearch = UA.match(/Chrome/g);

    if(UASearch === null){
        toaster.pop({
            type : 'warning',
            body:'Please choose Chrome browser for better user experience',
            showCloseButton: true,
            timeout: 5000
        });
    }

    $scope.userPlan = {};
    $scope.getPlans = function () {
        $http.get('/getplans').then(function(plans){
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
        $http.get('/getplans').then(function(plans){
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

        if(CookieService.getValue('USER_TOKEN')){
            $state.go($state.current, {}, {reload: true});
        } else {
            $scope.closeModal();
            var modalInstance = $modal.open({
                templateUrl : 'views/modal_login.html',
                backdrop: false,
                controller : loginCtrl,
                windowClass: "animated fadeIn"
            });
        }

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
                    body: 'Sry.Something went wrong!.Try again',
                    showCloseButton: true,
                    timeout: 3000
                });
            });
        }

    }
    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };

};

$(document).ready(function() {
    // use jQuery to update progress bar
    $('a[data-toggle="tab"]').on('shown.bs.tab', function (e) {
        //update progress
        var step = $(e.target).data('step');
        var percent = (parseInt(step) / 5) * 100;
        $('.progress-bar').css({width: percent + '%'});
        $('.progress-bar').text("Step " + step + " of 5");
    });
});

function loginCtrl($rootScope, $state, $stateParams, $scope, $http, $location, $modalStack, $modal, toaster, CookieService,$window,$filter) {

    $scope.user = {};
    //$scope.user.invalid = true;
    $scope.clients = ["New York Jail", "Chicago Jail", "California Jail"];
    $scope.client = "";
    $scope.importLookup = {};

    var signupSteps = ['step_one', 'step_two', 'step_three','step_four'];
    $scope.signupStep = signupSteps[0];
    var signupProgressWidth=['10','35','60','85'];
    $scope.signupProgress=signupProgressWidth[0];


    $scope.authenticate = function (form) {
        if (CookieService.getValue('USER_TOKEN')) {
            $scope.closeModal();
            $state.go($state.current, {}, {reload: true});
        } else {
            $rootScope.participantID = false;
            $scope.$broadcast('show-errors-check-validity');
            if (form.$valid) {
                $http.post("/users/signin", {
                    username: $scope.user.username,
                    password: $scope.user.password
                }).then(function (result) {
                    $scope.user = result.data.user;
                    $scope.user.invalid = false;
                    $scope.user.loginError = undefined;

                    CookieService.setValue('USER_TOKEN', result.data.token);
                    $rootScope.currentUser = result.data;
                    $rootScope.user = $scope.user;

                    //get user role
                    $http.get("/users/role/" + JSON.stringify($scope.user.client.roles)).then(function (res) {
                        $rootScope.currentUser.user.roles = res.data;
                        $rootScope.currentUser.role = $scope.user.client.roles;
                        if ($rootScope.currentUser.user.roles.indexOf('client') > -1) {
                            $state.go('clients.info');
                        } else {
                            $state.go("dashboards.dashboard_1");
                            /*$scope.alertMessage = ($rootScope.currentUser.state == 'suspension')?'You are on suspension period, Please Renew/Upgrade' : ($rootScope.currentUser.state == 'suspended')? 'Your account has been suspended, Please Renew/Upgrade':'';
                            if($scope.alertMessage ){
                                toaster.pop({
                                    type: 'warning',
                                    body: $scope.alertMessage,
                                    showCloseButton: true,
                                    timeout: 4000
                                });
                            }*/
                        }
                    }, function (err) {
                        $scope.signout();
                        toaster.pop({
                            type: 'error',
                            body: 'Internal system error. please contact support',
                            showCloseButton: true,
                            timeout: 4000
                        });
                    });

                    $scope.closeModal();

                    if ($scope.user.lastLoginDate === undefined && $scope.user.isAdmin === true) {
                        $http.post("/lookup/import").success(function (res) {});
                    }

                    //update last login date
                    $http.get("/users/updatelastlogindate/" + $scope.user._id).success(function (res) {});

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
        }

    }

    $scope.resendVerificationEmail = function () {
        $http.put('/users/resendverificationemail',{username: $scope.user.username}).then(function (res) {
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
        $http.get('/getplans').then(function(plans){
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
        $scope.user.price=$rootScope.plans.customplans[0].price;
        $scope.user.planID=$rootScope.plans.customplans[0]._id;
    }

    $scope.planChange=function(id){
        $scope.user.price=$filter('planPrice')($rootScope.plans.customplans,id);
    }

    $scope.goStep2=function(plan, id){
        $scope.user.planID = id;
        if(plan=='freetrial'){
            $scope.user.pricing='freetrial';
            $scope.user.paymentMethod = null;
        }else{
            $scope.user.pricing='custom';
        }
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
            if($scope.user.pricing=='freetrial'){
                $scope.registerUser(form);
            }else{
                $scope.signupStep = signupSteps[3];
                $scope.signupProgress=signupProgressWidth[3];
            }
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

    $scope.afterRender = function(){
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

    };

    $scope.signupspinner = false;
    $scope.registerUser = function () {
        $scope.user.loginError = undefined;
        $scope.$broadcast('show-errors-check-validity');
        $scope.signupspinner = true;
        if($scope.user.pricing === 'freetrial'){
            $scope.user.price = null;
            $scope.user.paymentMethod = null;
        }else{
            $scope.user.pricing='custom';
        }
        $http.post("/users/signup", $scope.user).then(function (res) {
            $scope.registerUserResult = res.data;
            $scope.registerUserResult.title = "Sign-Up Successful";
            $scope.user.invalid = false;
            $scope.user = {};
            $scope.closeModal();
            var modalInstance = $modal.open({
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
            /*toaster.pop({
                type: 'success',
                body: 'Activation email sent.',
                showCloseButton: true,
                timeout: 2000
            });*/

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

    $scope.signout = function () {

        $http.get('/users/signout').success(function (response) {
            $rootScope.participantID = false;
            $rootScope.user = undefined;
            $rootScope.currentUser = undefined;
            $scope.user = undefined;
            CookieService.removeValue('USER_TOKEN');
            $state.go("landing");
        });
    };

    $scope.showBGuide = function () {
        var popup_window = $window.open('views/user_manual/beginner_guide.pdf');
        if (popup_window == null || typeof(popup_window)=='undefined') {
            toaster.pop({
                type: 'error',
                body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                showCloseButton: true,
                timeout: 5000
            });
        }
    };

    $scope.forgotPassword = function (form) {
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
    }

    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };
}

function navigationCtrl($scope, $modalStack, $modal) {

}

function modalCtrl($scope, $modalInstance, result, $window) {

    $scope.result = result;

    $scope.closeModal = function (action) {
        $modalInstance.dismiss('cancel');
        if(action === 'reload') {
            $window.location.reload();
        }
    };
}

/**
 * DashboardHighChartCtrl - simple controller for data
 * for Highcharts chart in Dashboard view
 */
function DashboardHighChartCtrl($rootScope, $scope, $http, toaster, ConfirmOnDelete, $modal) {

    $scope.counter={};
    $http.get('/dashboard/counter').then(function(resp){
        $scope.counter=resp.data.counter;
    },function(err){
        toaster.pop({
            type:'warning',
            body:'Something went wrong while getting count!',
            showCloseButton: true,
            timeout: 2000
        });
    });
    $scope.todoList=[];
    $scope.todo={};
    $scope.checkbox=[];

    $scope.addTask=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $http.post('/dashboard/todoList',$scope.todo).then(function(resp){
                $scope.todoList=resp.data.todoList;
                for(var i=0;i<$scope.todoList.length;i++){
                    if($scope.todoList[i].completed==true){
                        $scope.checkbox[$scope.todoList[i]._id]=true;
                    }
                }
                $scope.todo.newTask='';
                $scope.todoListForm.$setPristine();
                $scope.$broadcast('show-errors-reset');
            },function(err){
                toaster.pop({
                    type:err.data.status,
                    body:err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };
    $http.get('/dashboard/todoList').then(function(resp){
        $scope.todoList=resp.data.todoList;
        for(var i=0;i<$scope.todoList.length;i++){
            if($scope.todoList[i].completed==true){
                $scope.checkbox[$scope.todoList[i]._id]=true;
            }
        }
    },function(err){
        toaster.pop({
            type:err.data.status,
            body:err.data.message,
            showCloseButton: true,
            timeout: 2000
        });
    });
    $scope.deleteTask=function(id, type){

        ConfirmOnDelete.confirm("Are you sure want to delete task?", function (data) {
            if(data){
                if(id && type){
                    if(type == 'todo'){
                        $http.delete('/dashboard/deletetodoList/'+id).then(function(resp){
                            toaster.pop({
                                type:resp.data.status,
                                body:resp.data.message,
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $scope.todoList=resp.data.todoList;
                            for(var i=0;i<$scope.todoList.length;i++){
                                if($scope.todoList[i].completed==true){
                                    $scope.checkbox[$scope.todoList[i]._id]=true;
                                }
                            }
                        },function(err){
                            toaster.pop({
                                type:err.data.status,
                                body:err.data.message,
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    } else {
                        toaster.pop({
                            type: 'warning',
                            body: 'This Event can be deleted through modal',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    }
                }
            }
        });
    }

    $scope.changeTaskStatus=function(id){
        if(id){
            if($scope.checkbox[id]){
                var status='false';
            }else{
                var status='true'
            }
            $http.put('/dashboard/todoList',{"id":id,"completed":status}).then(function(resp){
                toaster.pop({
                    type:resp.data.status,
                    body:resp.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            },function(err){
                toaster.pop({
                    type:err.data.status,
                    body:err.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }

    };

    $scope.viewTask = function(id, type) {

        $rootScope.viewEvId = id;
        var modalInstance = $modal.open({
            /*templateUrl: 'views/modal_viewevent.html',
            backdrop: true,
            windowClass: "animated fadeIn",
            controller:EventModalCtrl*/
            templateUrl: 'views/modal_viewevent.html',
            backdrop: true,
            windowClass: "animated fadeIn modal-signup",
            controller:EventModalCtrl,
            size: 'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        });
    };

    $scope.participantStatisticsConfig = {

        chart: {
            type: 'column'
        },
        title: {
            text: 'Participants Information'
        },
        xAxis: {
            type: 'category'
        },
        yAxis: {
            title: {
                text: 'No of participants'
            }
        },
        legend: {
            enabled: false
        },
        plotOptions: {
            series: {
                borderWidth: 0,
                dataLabels: {
                    enabled: true,
                }
            }
        },

        tooltip: {
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
            pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>{point.y}</b> <br/>'
        },

        series: [],
        drilldown: {
            series: []
        }
    };

    $http.get('/reports/participantstatistics').success(function (response) {
        $scope.participantStatisticsConfig.series.push(response);
        $scope.participantStatisticsConfig.drilldown.series.push(response);
    });

}

/*********************************** Calendar Controller ********************************************/


function CalendarCtrl($rootScope, $scope, $http, toaster, ConfirmOnDelete, $modal,$modalStack,$filter, $state, $stateParams) {

    $rootScope.events = [];
    $scope.eventSources = [$rootScope.events];

    $scope.getEvents = function () {
        $http.get('/dashboard/events').then(function (resp) {
            angular.forEach(resp.data.events, function(event){

                var startHours = new Date(event.startTime).getHours();
                var startMins = new Date(event.startTime).getMinutes();
                var endHours = new Date(event.endTime).getHours();
                var endMins = new Date(event.endTime).getMinutes();
                event.start = new Date(event.start);
                event.start = new Date(event.start.getFullYear(),event.start.getMonth(),event.start.getDate(), startHours, startMins);
                event.end = new Date(event.end);
                event.end = new Date(event.end.getFullYear(),event.end.getMonth(),event.end.getDate(), endHours, endMins);
                $rootScope.events.push(event);
            });
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'something went wrong!',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };
    $scope.getEvents();


    $scope.addEventModal = function () {
        var modalInstance = $modal.open({
            templateUrl: 'views/modal_addevent.html',
            backdrop: true,
            windowClass: "animated fadeIn modal-signup",
            controller:EventModalCtrl,
            size: 'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        });
    };

    $scope.viewEventModal = function () {
        var modalInstance = $modal.open({
            templateUrl: 'views/modal_viewevent.html',
            backdrop: true,
            windowClass: "animated fadeIn modal-signup",
            controller:EventModalCtrl,
            size: 'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            name: 'ui.select',
                            files: ['js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        });
    };

    $scope.uiConfig = {
        calendar: {
            height: 550,
            editable: true,
            header: {
                left: 'prev,next',
                center: 'title',
                right: 'month,agendaWeek,agendaDay'
            },

            dayClick: function (date, jsEvent, view) {
                /*$rootScope.eventDate = date;*/
                var tempDate = new Date();
                tempDate.setMonth(tempDate.getMonth() - 2);
                if(date > tempDate){
                    $rootScope.selDate = $filter('date')(date, 'MM-dd-yyyy');
                    $rootScope.startTime = date;
                    $scope.addEventModal();
                } else {
                    toaster.pop({
                        type: 'warning',
                        body: 'Event date not allowed before 2 months of current date',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
            },

            eventClick: function (info) {
                $rootScope.viewEvId = info.id;
                $scope.viewEventModal();
            },

            eventDrop: function (event, dayDelta, minuteDelta, allDay, revertFunc, jsEvent, ui, view) {
                $scope.tempEventObj = {
                    id: event.id,
                    groupDateID: event.groupDateID,
                    start: new Date(event.start),
                    end: new Date(event.end),
                    startTime: new Date(event.start),
                    endTime: new Date(event.end),
                    evntType: "evntDrop"
                };
                if(event.type !== 'Followup' && event.type !== 'Assignment' && event.type !== 'Litigation'){
                    var evntEndDate = new Date(event.end.getFullYear(),event.end.getMonth(), event.end.getDate());
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntEndDate < today1){
                        var isNftnEmail = false;
                    } else {
                        isNftnEmail = event.isNftnEmail;
                    }
                    var timeOffset_loc = $rootScope.getTimeZone();
                    $scope.tempEventObj.nftnLists = event.nftnLists;
                    $scope.tempEventObj.isNftnEmail = isNftnEmail;
                    $scope.tempEventObj.timeOffset = timeOffset_loc;
                }

                $http.put('/dashboard/event', $scope.tempEventObj).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Event updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    /*jsEvent.preventDefault();*/
                    $state.transitionTo($state.current, $stateParams, {
                        reload: true,
                        inherit: false,
                        notify: true
                    });
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if(err.data.message === 'Cannot change long event date/time. please delete and recreate new event'){
                        $rootScope.viewEvId = event.id;
                        $scope.viewEventModal();
                    }
                });
            },

            eventResize: function (event, dayDelta, minuteDelta, revertFunc, jsEvent, ui, view) {
                $scope.tempEventObj = {
                    id: event.id,
                    groupDateID: event.groupDateID,
                    start: new Date(event.start),
                    end: new Date(event.end),
                    startTime: new Date(event.start),
                    endTime: new Date(event.end),
                    evntType: "evntResize"
                };
                if(event.type !== 'Followup' && event.type !== 'Assignment' && event.type != 'Litigation'){
                    var timeOffset_loc = $rootScope.getTimeZone();
                    $scope.tempEventObj.nftnLists = event.nftnLists;
                    $scope.tempEventObj.timeOffset = timeOffset_loc;
                }
                $http.put('/dashboard/event', $scope.tempEventObj).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Event updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    /*jsEvent.preventDefault();*/
                    $state.transitionTo($state.current, $stateParams, {
                        reload: true,
                        inherit: false,
                        notify: true
                    });
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if(err.data.message === 'Cannot change long event date/time. please delete and recreate new event'){
                        $rootScope.viewEvId = event.id;
                        $scope.viewEventModal();
                    }
                });
            }
        }
    };
}

function EventModalCtrl($rootScope, $scope, $modalStack, $http, $filter, toaster, $state, $stateParams, ConfirmOnDelete, ParticipantService) {

    $scope.cevent = {};
    $scope.cevent.startDate = $rootScope.selDate;
    $scope.cevent.endDate = $rootScope.selDate;
    $scope.cevent.startTime = $rootScope.startTime;
    var tempDate = $rootScope.startTime;
    if(tempDate){
    $scope.cevent.endTime = new Date(tempDate.getFullYear(),tempDate.getMonth(), tempDate.getDate(),tempDate.getHours(),tempDate.getMinutes()+30,0);
    }
    $scope.cevent.allDay = false;

    $scope.checkEvntStartDate = function (form, startDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        var minEvntStartDate = new Date();
        minEvntStartDate.setMonth(minEvntStartDate.getMonth() - 2);
        if($scope.eventStartDate < minEvntStartDate){
            form.startDate.$setValidity("invalidEvntStartDate", false);
        } else {
            form.startDate.$setValidity("invalidEvntStartDate", true);
        }
    };

    $scope.checkEvntEndDate = function (form, startDate, endDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        $scope.eventEndDate = $rootScope.stringToDateConversion(endDate);
        var maxEvntEndDate = new Date($scope.eventStartDate);
        maxEvntEndDate.setMonth(maxEvntEndDate.getMonth() + 6);

        if($scope.eventEndDate < $scope.eventStartDate){
            form.endDate.$setValidity("invalidEndDate", false);
        }else{
            form.endDate.$setValidity("invalidEndDate", true);
        }

        if($scope.eventEndDate > maxEvntEndDate){
            form.endDate.$setValidity("invalidEvntEndDate", false);
        } else {
            form.endDate.$setValidity("invalidEvntEndDate", true);
        }
    };

    $scope.checkEditEvntStartDate = function (form, startDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        var minEvntStartDate = new Date();
        minEvntStartDate.setMonth(minEvntStartDate.getMonth() - 2);
        if($scope.eventStartDate < minEvntStartDate){
            form.start.$setValidity("invalidEvntStartDate", false);
        } else {
            form.start.$setValidity("invalidEvntStartDate", true);
        }
    };

    $scope.checkEditEvntEndDate = function (form, startDate, endDate) {
        $scope.eventStartDate = $rootScope.stringToDateConversion(startDate);
        $scope.eventEndDate = $rootScope.stringToDateConversion(endDate);
        var maxEvntEndDate = new Date($scope.eventStartDate);
        maxEvntEndDate.setMonth(maxEvntEndDate.getMonth() + 6);

        if($scope.eventEndDate < $scope.eventStartDate){
            form.end.$setValidity("invalidEndDate", false);
        }else{
            form.end.$setValidity("invalidEndDate", true);
        }

        if($scope.eventEndDate > maxEvntEndDate){
            form.end.$setValidity("invalidEvntEndDate", false);
        } else {
            form.end.$setValidity("invalidEvntEndDate", true);
        }
    };

    $scope.checkEventTime = function (form, startTime, endTime){
        if(endTime == startTime){
            form.endTime.$setValidity("invalidEventTime", true);
        } else {
            if(endTime <= startTime){
                form.endTime.$setValidity("invalidEventTime", false);
            }else{
                form.endTime.$setValidity("invalidEventTime", true);
            }
        }
    };

    $scope.users = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/user').success(function (res) {
            $scope.users = res;
        }, function (err) {
            $scope.users = [];
        });
    };

    //Get participants
    $scope.participants = [];
    $scope.getParticipants = function () {
        ParticipantService.getParticipants().then(function(res){
            $scope.participants = res.data;
        }, function (err) {
            $scope.participants = [];
        });
    };

    //To get the details of participant
    $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];

    $scope.addNewPrcnt = function() {
        var prcntCntObj = {prcntID: '', prcntEmail: ''};
        $scope.prcntsList.push(prcntCntObj);
    };

    $scope.removePrcnt = function() {
        var lastItem = $scope.prcntsList.length-1;
        $scope.prcntsList.splice(lastItem);
    };

    $scope.nftnData = [{
        nftnNumber: 1,
        nftnFrqncy: 'minutes'
    }];

    $scope.nftnDataMaxLngth = false;
    $scope.addNftnData = function () {
        if($scope.nftnData.length < 3){
            $scope.nftnDataMaxLngth = false;
            $scope.nftnData.push({nftnNumber: 10,nftnFrqncy: 'minutes'});
        } else {
            $scope.nftnDataMaxLngth = true;
        }
    };

    $scope.removeNftnData = function() {
        $scope.nftnDataMaxLngth = false;
        var lastItem = $scope.nftnData.length-1;
        $scope.nftnData.splice(lastItem);
    };

    $scope.resetNftnData = function () {
        $scope.nftnData = [];
    };

    $scope.cevent.weeklyOption = [];
    $scope.cevent.dailyFreq = 1;
    $scope.cevent.monthDay = 1;
    $scope.cevent.monthWeek = '0';
    $scope.cevent.monthWeekDay = 'Monday';
    $scope.eventInfo = {};
    $scope.eventInfo.weeklyOption = [];

    $scope.toggleWeekDay = function toggleWeekDay(form, day) {
        var idx = $scope.cevent.weeklyOption.indexOf(day);
        // Is currently selected
        if (idx > -1) {
            $scope.cevent.weeklyOption.splice(idx, 1);
        }
        // Is newly selected
        else {
            $scope.cevent.weeklyOption.push(day);
        }
        $scope.checkWklyOpt(form);
    };

    $scope.toggleEditEvntWekDay = function toggleEditEvntWekDay(form, day) {
        var idx = $scope.eventInfo.weeklyOption.indexOf(day);
        // Is currently selected
        if (idx > -1) {
            $scope.eventInfo.weeklyOption.splice(idx, 1);
        }
        // Is newly selected
        else {
            $scope.eventInfo.weeklyOption.push(day);
        }
        $scope.checkEditEvntWklyOpt(form);
    };

    $scope.checkWklyOpt = function (form) {
        if($scope.cevent.weeklyOption.length <= 0){
            form.weeklyOption.$setValidity("weeklyOptReq", false);
        } else {
            form.weeklyOption.$setValidity("weeklyOptReq", true);
        }
    };

    $scope.checkEditEvntWklyOpt = function (form) {
        if($scope.eventInfo.weeklyOption.length <= 0){
            form.weeklyOption.$setValidity("weeklyOptReq", false);
        } else {
            form.weeklyOption.$setValidity("weeklyOptReq", true);
        }
    };

    $scope.resetAddEvntReptsSubCtry = function () {
        $scope.cevent.dailyOption = '';
        $scope.cevent.weeklySunday = '';
        $scope.cevent.weeklyMonday = '';
        $scope.cevent.weeklyTuesday = '';
        $scope.cevent.weeklyWednesday = '';
        $scope.cevent.weeklyThursday = '';
        $scope.cevent.weeklyFriday = '';
        $scope.cevent.weeklySaturday = '';
        $scope.cevent.monthlyOption = '';
        $scope.cevent.weeklyOption = [];
        $scope.cevent.dailyFreq = 1;
        $scope.cevent.monthDay = 1;
        $scope.cevent.monthWeek = '0';
        $scope.cevent.monthWeekDay = 'Monday';
    };

    $scope.resetAddEvntRepts = function () {
        if(!$scope.cevent.repeat){
            $scope.cevent.repeatType = '';
            $scope.resetAddEvntReptsSubCtry();
        }
    };

    $scope.resetAddEvntPrivacy = function () {
       $scope.cevent.usersList = [];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
    };

    $scope.resetEditEvntReptsSubCtry = function () {
        $scope.eventInfo.dailyOption = '';
        $scope.eventInfo.weeklySunday = '';
        $scope.eventInfo.weeklyMonday = '';
        $scope.eventInfo.weeklyTuesday = '';
        $scope.eventInfo.weeklyWednesday = '';
        $scope.eventInfo.weeklyThursday = '';
        $scope.eventInfo.weeklyFriday = '';
        $scope.eventInfo.weeklySaturday = '';
        $scope.eventInfo.monthlyOption = '';
        $scope.eventInfo.weeklyOption = [];
        $scope.eventInfo.dailyFreq = 1;
        $scope.eventInfo.monthDay = 1;
        $scope.eventInfo.monthWeek = '0';
        $scope.eventInfo.monthWeekDay = 'Monday';
    };

    $scope.resetEditEvntRepts = function () {
        if(!$scope.eventInfo.repeat){
            $scope.eventInfo.repeatType = '';
            $scope.resetEditEvntReptsSubCtry();
        }
    };

    $scope.resetEditEvntPrivacy = function () {
        $scope.eventInfo.usersList = [];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
    };

    $rootScope.getTimeZone = function() {
        var offset = new Date().getTimezoneOffset(),
            o = Math.abs(offset);
        return ((offset < 0 ? "+" : "-") + o);
    };

    $scope.addEvent = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if($scope.cevent.repeatType == 'Weekly'){
            $scope.checkWklyOpt(form);
        } else {
            form.weeklyOption.$setValidity("weeklyOptReq", true);
        }
        if (form.$valid) {
            if($scope.cevent.repeat){
                var evntEndDate = $rootScope.stringToDateConversion($scope.cevent.endDate);
                var today1 = new Date();
                today1.setDate(today1.getDate()-1);
                if(evntEndDate < today1){
                    $scope.cevent.isNftnEmail = false;
                }
            } else {
                var evntStartDate = $rootScope.stringToDateConversion($scope.cevent.startDate);
                var today1 = new Date();
                today1.setDate(today1.getDate()-1);
                if(evntStartDate < today1){
                    $scope.cevent.isNftnEmail = false;
                }
            }
            $scope.cevent.prcntsContacts = [];
            $scope.cevent.prcntsContacts = angular.copy($scope.prcntsList);
            $scope.cevent.nftnLists = [];
            $scope.cevent.nftnLists = angular.copy($scope.nftnData);
            $scope.cevent.timeOffset = $rootScope.getTimeZone();
            $http.post('/dashboard/event', $scope.cevent).then(function (resp) {
                $scope.cevent = {};
                $scope.cevent.prcntsContacts = [];
                $scope.$broadcast('show-errors-reset');
                toaster.pop({
                    type: 'success',
                    body: 'Event added successfully!',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.closeModal();
                $state.transitionTo($state.current, $stateParams, {
                    reload: true,
                    inherit: false,
                    notify: true
                });
            }, function (err) {
                $scope.cevent.prcntsContacts = [];
                $scope.cevent.nftnLists = [];
                toaster.pop({
                    type: 'error',
                    body: (err.data && err.data.message)?err.data.message:'Something went wrong!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    };

    $scope.setColor = function(color) {
        $scope.cevent.color = color;
        $scope.eventInfo.color = color;
    };

    $scope.getEventInfo = function () {
        $scope.eventInfo = {};
        $scope.eventInfo.weeklyOption = [];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
        if ($rootScope.viewEvId) {
            $http.get('/dashboard/event/' + $rootScope.viewEvId).then(function (resp) {
                $scope.eventInfo = resp.data;
                $scope.eventInfo.start = $filter('date')($scope.eventInfo.start, 'MM-dd-yyyy');
                $scope.eventInfo.end = $filter('date')($scope.eventInfo.end, 'MM-dd-yyyy');
                $scope.eventInfo.startDate = $filter('date')($scope.eventInfo.startDate, 'MM-dd-yyyy');
                $scope.eventInfo.endDate = $filter('date')($scope.eventInfo.endDate, 'MM-dd-yyyy');
                $scope.eventInfo.startTime = new Date($scope.eventInfo.startTime);
                $scope.eventInfo.endTime = new Date($scope.eventInfo.endTime);
                $scope.eventInfo.repeatCpy = $scope.eventInfo.repeat;
                $scope.eventInfo.monthWeek = $scope.eventInfo.monthWeek?$scope.eventInfo.monthWeek.toString():'0';
                $scope.eventInfo.weeklyOption = $scope.eventInfo.weeklyOption?$scope.eventInfo.weeklyOption:[];
                $scope.eventInfo.participants = $scope.eventInfo.participants?$scope.eventInfo.participants: $scope.prcntsList;
                $scope.prcntsList = angular.copy($scope.eventInfo.participants);
                if(!$scope.eventInfo.repeat){
                    $scope.eventInfo.enbleReptCntnt = false;
                } else {
                    $scope.eventInfo.enbleReptCntnt = true;
                }
                if($scope.eventInfo.weeklyOption.length>0){
                    var weeklyOpt = $scope.eventInfo.weeklyOption;
                    if(weeklyOpt.indexOf('Sunday') > -1){
                        $scope.eventInfo.weeklySunday = true;
                    }
                    if(weeklyOpt.indexOf('Monday') > -1){
                        $scope.eventInfo.weeklyMonday = true;
                    }
                    if(weeklyOpt.indexOf('Tuesday') > -1){
                        $scope.eventInfo.weeklyTuesday = true;
                    }
                    if(weeklyOpt.indexOf('Wednesday') > -1){
                        $scope.eventInfo.weeklyWednesday = true;
                    }
                    if(weeklyOpt.indexOf('Thursday') > -1){
                        $scope.eventInfo.weeklyThursday = true;
                    }
                    if(weeklyOpt.indexOf('Friday') > -1){
                        $scope.eventInfo.weeklyFriday = true;
                    }
                    if(weeklyOpt.indexOf('Saturday') > -1){
                        $scope.eventInfo.weeklySaturday = true;
                    }
                }
                $scope.nftnData = [];
                $scope.nftnData = angular.copy($scope.eventInfo.nftnLists);
                $scope.eventInfo.usersList = [];
                angular.forEach($scope.eventInfo.users, function (user) {
                    if(user._id){
                        $scope.eventInfo.usersList.push(user._id);
                    }
                });
            }, function (err) {
                $scope.closeModal();
                toaster.pop({
                    type: err.data.type || 'error',
                    body: err.data.message || 'Something went wrong!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.updateEvent = function(form){

        $scope.$broadcast('show-errors-check-validity');
        if($scope.eventInfo.type !== 'todo' && $scope.eventInfo.type !== 'Assignment' && $scope.eventInfo.type !== 'Followup' && $scope.eventInfo.type !== 'Litigation'){
            if($scope.eventInfo.repeatType == 'Weekly'){
                $scope.checkEditEvntWklyOpt(form);
            } else {
                form.weeklyOption.$setValidity("weeklyOptReq", true);
            }
        }
        if (form.$valid) {
            if($scope.eventInfo.repeatCpy !== $scope.eventInfo.repeat){
                if($scope.eventInfo.repeat){
                    var evntEndDate = $rootScope.stringToDateConversion($scope.eventInfo.endDate);
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntEndDate < today1){
                        $scope.eventInfo.isNftnEmail = false;
                    }
                } else {
                    var evntStartDate = $rootScope.stringToDateConversion($scope.eventInfo.startDate);
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntStartDate < today1){
                        $scope.eventInfo.isNftnEmail = false;
                    }
                }
            } else {
                if($scope.eventInfo.repeat){
                    if($scope.eventInfo.occrencePttrn || $scope.eventInfo.updateCtry){
                        var evntEndDate = $rootScope.stringToDateConversion($scope.eventInfo.endDate);
                        var today1 = new Date();
                        today1.setDate(today1.getDate()-1);
                        if(evntEndDate < today1){
                            $scope.eventInfo.isNftnEmail = false;
                        }
                    } else {
                        var evntEndDate = $rootScope.stringToDateConversion($scope.eventInfo.end);
                        var today1 = new Date();
                        today1.setDate(today1.getDate()-1);
                        if(evntEndDate < today1){
                            $scope.eventInfo.isNftnEmail = false;
                        }
                    }
                } else {
                    var evntStartDate = $rootScope.stringToDateConversion($scope.eventInfo.startDate);
                    var today1 = new Date();
                    today1.setDate(today1.getDate()-1);
                    if(evntStartDate < today1){
                        $scope.eventInfo.isNftnEmail = false;
                    }
                }
            }
            $scope.eventInfo.prcntsContacts = [];
            $scope.eventInfo.prcntsContacts = angular.copy($scope.prcntsList);
            $scope.eventInfo.nftnLists = [];
            $scope.eventInfo.nftnLists = angular.copy($scope.nftnData);
            $scope.eventInfo.timeOffset = $rootScope.getTimeZone();
            $http.put('/dashboard/updateevent', $scope.eventInfo).then(function (res) {
                $scope.eventInfo = {};
                $scope.eventInfo.prcntsContacts = [];
                $scope.$broadcast('show-errors-reset');
                toaster.pop({
                    type: 'success',
                    body: 'Event updated successfully!',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.closeModal();
                //refresh cuurent state
                $state.transitionTo($state.current, $stateParams, {
                    reload: true,
                    inherit: false,
                    notify: true
                });
            }, function (err) {
                $scope.eventInfo.prcntsContacts = [];
                $scope.eventInfo.nftnLists = [];
                toaster.pop({
                    type: 'error',
                    body: (err.data && err.data.message)?err.data.message:'Something went wrong!',
                    showCloseButton: true,
                    timeout: 5000
                });
            });
        }
    }

    $scope.deleteEvent = function (groupID, docID, category) {
        if(groupID && docID){
            ConfirmOnDelete.confirm("Are you sure want to delete this event?", function (data) {
                if (data) {
                    $http.delete('/dashboard/delevent/'+ groupID + '/'+ docID + '/'+ encodeURIComponent(category)).then(function (res) {
                        toaster.pop({
                            type: 'success',
                            body: 'Event deleted successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.closeModal();
                        //refresh cuurent state
                        $state.transitionTo($state.current, $stateParams, {
                            reload: true,
                            inherit: false,
                            notify: true
                        });
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    })
                }
            });
        }
    }

    $scope.closeModal = function() {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };

    $scope.range = function(limit){
        var arr = [];
        for(var i = 1; i <= limit; i++){
            arr.push(i);
        }
        return arr;
    }

}


/**
 * translateCtrl - Controller for translate
 */
function translateCtrl($translate, $scope) {
    $scope.changeLanguage = function (langKey) {
        $translate.use(langKey);
        $scope.language = langKey;
    };
}
/**
 * *userCtrl-Controller for profile edit
 */

function UsersCtrl($rootScope,$scope,$http,Upload,toaster,$state){

    $scope.userInfoCopy={};
    $scope.userInfoCopy.address={};
    $scope.editProfile=function(){
        angular.copy($scope.user,$scope.userInfoCopy);
        $scope.userInfoCopy.photo = null;
        $state.go('users.edit_profile');
    }

    //To clear password data
    $scope.clearPwrdDetails = function () {
        $scope.userInfoCopy.currentPassword = '';
        $scope.userInfoCopy.newPassword = '';
        $scope.userInfoCopy.verifyPassword = '';
    };

    $scope.updateSignupUser=function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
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
                    });
                    $http.get('/users/photo/' + $rootScope.currentUser.user._id).then(function (resp) {
                        $rootScope.currentUser.pic = resp.data.photo;
                        $state.go('users.profile');
                    }, function (err) {

                    });
                });
            }, function (resp) {
                toaster.pop({
                    type:'error',
                    body:'Something went wrong!',
                    showCloseButton: true,
                    timeout: 2000
                });
            }, function (evt) {
                var progressPercentage = parseInt(100.0 * evt.loaded / evt.total);
                $scope.progress = progressPercentage;
            });

        }
    }

}

function userLogoCtrl($rootScope, $http) {

    $http.get('/users/photo/' + $rootScope.currentUser.user._id).then(function (resp) {
        $rootScope.currentUser.pic = resp.data.photo;
    }, function (err) {

    });

}

function clientsCtrl($scope, $http, DTOptionsBuilder, DTColumnDefBuilder,$state, $filter, toaster, ConfirmOnDelete){

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'excel', title: 'ReentrySoftwareData'}
        ])
        .withOption('order', [4, 'desc'])
        .withOption('responsive', true);
    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];


    $scope.clients = [];
    $scope.clientInfo ={};

    //get all clients details
    $scope.getAllClients = function(){
        $http.get('/superadmin/clients').success(function (res) {
            $scope.clients = res;
        });
    }

    //get client details
    $scope.getClientById = function(clientId){
        $http.get('/superadmin/clients/'+clientId).then(function (res) {
            $scope.clientInfo = res.data;
            $scope.clientInfo.expiryDate = $filter('date')($scope.clientInfo.expiryDate, 'MM-dd-yyyy');
            $state.go("clients.edit");
        });
    }

    //Update client details
    $scope.updateClientInfo = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            ConfirmOnDelete.confirm("Are you sure want to update client details?", function (data) {
                if (data) {
                    $http.put('/superadmin/clients/update', $scope.clientInfo).then(function (res) {
                        $scope.clientInfo = {};
                        toaster.pop({
                            type: 'success',
                            body: 'Client information updated successfully!',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("clients.info");
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Something went wrong!',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            });
        }
    }

    $scope.getIUActivities = function(){
        $http.get('/superadmin/activities/').then(function (res) {
            $scope.iuActivities = res.data;
        });
    }
}
/***************** Document controller ****************/
function documentCtrl($scope, $http, $window, toaster){
    //view participant's document by id
    $scope.viewDoc = function (id) {
        $http.get('/participants/document/generateview/'+id).then(function(res){
            var popup_window = $window.open(res.data.path);
            if (popup_window === null || typeof(popup_window) === 'undefined') {
                toaster.pop({
                    type: 'error',
                    body: 'Pop-up Blocker is enabled! Please add this site to your exception list.',
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        },function(err){
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 5000
            });
        });
    };
}


/**
 *
 * Pass all functions into module
 */
angular
    .module('reentry')
    .controller('MainCtrl', MainCtrl)
    .controller('loginCtrl', loginCtrl)
    .controller('participantCtrl', participantCtrl)
    .controller('participantAddressCtrl', participantAddressCtrl)
    .controller('participantEducationCtrl', participantEducationCtrl)
    .controller('participantCriminalJusticeCtrl', participantCriminalJusticeCtrl)
    .controller('participantPreReleaseCtrl', participantPreReleaseCtrl)
    .controller('participantImportCtrl', participantImportCtrl)
    .controller('assessmentCtrl', assessmentCtrl)
    /*.controller('assignmentCtrl', assignmentCtrl)*/
    .controller('reportsCtrl', reportsCtrl)
    .controller('supplierCtrl', supplierCtrl)
    .controller('translateCtrl', translateCtrl)
    .controller('DashboardHighChartCtrl', DashboardHighChartCtrl)
    .controller('CalendarCtrl', CalendarCtrl)
    .controller('UsersCtrl', UsersCtrl)
    .controller('userLogoCtrl', userLogoCtrl)
    .controller('programmingCtrl', programmingCtrl)
    .controller('navigationCtrl', navigationCtrl)
    .controller('clientsCtrl', clientsCtrl)
    .controller('documentCtrl', documentCtrl)
    .controller('modalCtrl', modalCtrl);



angular
    .module('reentry')
    .config(function($httpProvider){
        $httpProvider.interceptors.push(function($q, $rootScope) {
            return {
                'request': function(config) {
                    if($rootScope.currentUser != undefined){
                        config.headers['x-access-token'] = $rootScope.currentUser.token;
                    }
                    return config;
                }
            };
        });
        /*  $httpProvider.interceptors.push(function ($q, $location, toaster) {
            return {
                'responseError': function(response) {
                    console.log('inside interceptor');
                    if(response.status >= 400 && response.status < 500) {
                        toaster.pop({
                            type: 'error',
                            body: response.data.message,
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
                    return $q.reject(response);
                }
            };
        });*/

    });



angular
    .module('reentry').filter('getById', function() {
    return function(input, id) {
        var i=0, len=input.length;
        for (; i<len; i++) {
            if (+input[i].id == +id) {
                return input[i];
            }
        }
        return null;
    }
}).filter('planPrice', function() {
    return function(input, id) {
        if(input){
            var i=0, len=input.length;
            for (; i<len; i++) {
                if (input[i]._id === id) {
                    return input[i].price;
                }
            }
        }
        return null;
    }
}).filter('propsFilter', function() {
    return function(items, props) {
        var out = [];

        if (angular.isArray(items)) {
            var keys = Object.keys(props);

            items.forEach(function(item) {
                var itemMatches = false;

                for (var i = 0; i < keys.length; i++) {
                    var prop = keys[i];
                    var text = props[prop].toLowerCase();
                    if (item[prop].toString().toLowerCase().indexOf(text) !== -1) {
                        itemMatches = true;
                        break;
                    }
                }

                if (itemMatches) {
                    out.push(item);
                }
            });
        } else {
            // Let the output be the input untouched
            out = items;
        }

        return out;
    };
}).filter('startFrom', function() {
    return function(input, start) {
        start = +start; //parse to int
        return input.slice(start);
    }
}).filter('parseService', function() {
    return function(input) {
        var ser=[];
       _.forEach(input, function (obj) {
           ser.push(obj.programNameDesc);
       });
        return ser.toString();
    }
}).filter('parseRole', function() {
    return function(input) {
        var rol=[];
        _.forEach(input, function (obj) {
            rol.push(obj.roleName);
        });
        return rol.toString();
    }
}).filter('partnameList', function() {
    return function(input) {
        var partNameList = [];
        _.forEach(input, function (obj) {
            var temp = obj.firstname+' '+obj.lastname;
            partNameList.push(temp);
        });
        return partNameList.toString();
    }

}).filter('lineBrRemove', function() {
    return function(input) {
        var lineBrStr = input;
        if(lineBrStr){
            return lineBrStr.replace(/\r?\n|\r/g, " ");
        } else {
            return " ";
        }
    }
}).filter('supplierNameList', function() {
    return function(input) {
        var supplierNameList = [];
        _.forEach(input, function (obj) {
            var temp = obj.name;
            supplierNameList.push(temp);
        });
        return supplierNameList.toString();
    }
}).filter('getByUnId', function() {
    return function(input, id) {
        var i=0, len=input.length;
        for (; i<len; i++) {
            if (input[i]._id === id) {
                return input[i];
            }
        }
        return {};
    }
}).filter('servicesNameList', function() {
    return function (input) {
        var servicesNameList = [];
        _.forEach(input, function (obj) {
            var temp = obj.programNameDesc;
            servicesNameList.push(temp);
        });
        return servicesNameList.toString();
    }
}).filter('initiativesList', function() {
    return function (input) {
        var initiativesList = [];
        _.forEach(input, function (obj) {
            var temp = obj.initiative;
            initiativesList.push(temp);
        });
        return initiativesList.toString();
    }
}).filter('age',function(){
    return function(startdate){
        var date = new Date();
        var year1 = date.getFullYear();
        var month1 = date.getMonth() + 1;
        var days1 = date.getDate();

        var month2 = startdate.substring(5, 2);
        var days2 = startdate.substring(9, 2);
        var year2 = startdate.substring(0, 4);
        var age = year1 - year2;
        if (month1 == month2) {
            if (days1 < days2)
                age--;
        }
        else if (month1 < month2) {
            age--;
        }
        return age;
    }
}).filter('roundOfPer',function(){
    return function(input){
        return Math.round(input * 100) / 100;
    }

}).filter('getCategoryName',function(){
    var category = [{
            name: "residential",
            alias: "Residential Information"
        }, {
            name: "chronicillness",
            alias: "Chronic Illness"
        }, {
            name: "custodyreview",
            alias: "Custody Review"
        }, {
            name: "programreview",
            alias: "Program Update"
        }, {
            name: "casemgntreview",
            alias: "Client Contact"
        }, {
            name: "demographic",
            alias: "Demographic Information"
        }, {
            name: "education",
            alias: "Education History"
        }, {
            name: "selfassessment",
            alias: "Self Assessment"
        }, {
            name: "inmateprogram",
            alias: "Pre-Admit Program"
        }, {
            name: "employment",
            alias: "Employment History"
        }, {
            name: "physicaldisability",
            alias: "Physical Disability"
        }, {
            name: "mentalhealth",
            alias: "Mental Health"
        }, {
            name: "substanceabuse",
            alias: "Substance Use"
        }, {
            name: "criminaljustice",
            alias: "Criminal Justice History"
        }, {
            name: "prerelease",
            alias: "Pre-Release Home Plan"
        }];
    var alias = '';
    return function(input){
        _.forEach(category, function (obj) {
            if(obj.name == input){
                alias = obj.alias;
                return false;
            }
        });
        return alias;
    }
}).filter('phoneFiler', function() {
    return function(input) {
        var phone='';
        if(input && input.length> 0){
            var pPhone = -1;
            var sPhone = -1;
            _.forEach(input, function (iphoneNum, $index) {
                if(iphoneNum.phoneType === 'Primary'){
                    pPhone = $index;
                } else if(iphoneNum.phoneType === 'Secondary'){
                    if($index == 0){
                        sPhone = $index;
                    }
                }
            });
            if(pPhone > -1){
                phone =  input[pPhone].phoneNum
            } else if(((sPhone===0) && (input.length === 1))||(sPhone!==0)){
                phone =  input[0].phoneNum
            } else {
                phone =  input[1].phoneNum
            }
        }
        return phone;
    }
});
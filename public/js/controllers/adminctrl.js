function AdminCtrl($rootScope, $state, $stateParams, $scope, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, $http, $filter, $modal, LookupService, toaster, $window,
                   ConfirmOnDelete, CookieService, $compile, ConfirmOnDefault, ConfirmOnYNDefault) {

    $scope.race = {};
    $scope.races = [];
    $scope.raceedit = false;

    $scope.mstatus = {};
    $scope.mstatuslist = [];
    $scope.mstatusedit = false;

    $scope.state = {};
    $scope.states = [];
    $scope.stateedit = false;

    $scope.supervisor = {};
    $scope.supervisorlist = [];
    $scope.supervisoredit = false;

    $scope.gender = {};
    $scope.genderlist = [];
    $scope.genderedit = false;

    $scope.iDService = {};
    $scope.iDServicelist = [];
    $scope.iDServiceedit = false;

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

    $scope.goal = {};
    $scope.goals = [];
    $scope.goaledit = false;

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

    $scope.sset = {};
    $scope.ssetlist = [];
    $scope.ssetedit = false;

    $scope.users = {};
    $scope.useredit={};
    $scope.newuser = {};
    $scope.newuser.roles = [];

    $scope.templateConfig = {};


    $scope.roles = [];
    $scope.role = {};
    $scope.role.access = [];

    $scope.religion = {};
    $scope.religionlist = [];
    $scope.religionedit = false;

    $scope.nonAccountuser={};
    $scope.nonAccountusers = [];
    $scope.nonAccountuseredit = false;

    $scope.adhoc = {};
    $scope.adhoclist = [];
    $scope.adhocedit = false;

    $scope.regExpLookups = /^[a-zA-Z0-9\s\.\&\-\'\/]+$/;
    $scope.isAdmin=$rootScope.currentUser.user.isAdmin;
    $scope.viewAlert=false;
    $scope.generateLink=false;

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'ReentrySoftwareData',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search',{
            smart: false
        });
    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    $scope.dtColumnDefsLog = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap')
    ];

    //dtoptions for billing
    $scope.dtOptionsBlng = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry Billing'},
            {extend: 'excel', title: 'Reentry Billing'}
        ]).withOption('order', [0, 'desc']);
    $scope.dtColumnDefsBlng = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable(),
        DTColumnDefBuilder.newColumnDef([0]).withOption('type', 'date')
    ];
    //dtoptions for Lookup Assignment Status
    $scope.dtOptionsRas = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Assignment Status',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Assignment Status',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Crime Of Conviction
    $scope.dtOptionsRcc = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Crime Of Conviction',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Crime Of Conviction',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Employment Type
    $scope.dtOptionsRet = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Employment Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Employment Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Gender
    $scope.dtOptionsRg = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Gender',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Gender',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });

    //dtoptions for non paying User
    $scope.dtOptionsnonUser = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Non Account User',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Non Account User',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });


    //dtoptions for Lookup  Goal
    $scope.dtOptionsgl = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Goal',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Goal',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });

    //dtoptions for Lookup  Grant and Donations Sources
    $scope.dtOptionsRgds = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Grant and Donations Sources',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Grant and Donations Sources',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Initiative Lookup
    $scope.dtOptionsRil = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Initiative Lookup',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Initiative Lookup',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Insurance Carrier
    $scope.dtOptionsIDS = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Immediate Service',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Immediate Service',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Insurance Carrier
    $scope.dtOptionsRic = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Insurance Carrier',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Insurance Carrier',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup Job Code
    $scope.dtOptionsRjc = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Job Code',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Job Code',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Marital Status
    $scope.dtOptionsRms = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Marital Status',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Marital Status',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup Native Language
    $scope.dtOptionsRnl = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Native Language',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Native Language',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Pre-Admit Service Type
    $scope.dtOptionspRpas = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry  Pre-Admit Service Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry  Pre-Admit Service Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup Race
    $scope.dtOptionsRrr = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Race',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Race',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Reason for Placement with your Organization
    $scope.dtOptionsRpo = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Reason for Placement with your Organization',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Reason for Placement with your Organization',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Referral Source
    $scope.dtOptionsRrs = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Referral Source',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Referral Source',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Region
    $scope.dtOptionsRr = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Region',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Region',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Residence Type
    $scope.dtOptionsRrt = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry  Residence Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry  Residence Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Review Frequency
    $scope.dtOptionsRrf = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Review Frequency\'',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Review Frequency\'',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Service Type
    $scope.dtOptionsRst = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Service Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Service Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup  Skill Set
    $scope.dtOptionsRss = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Skill Set',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Skill Set',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup State
    $scope.dtOptionsRState = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry State',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry State',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for Lookup Supervisor
    $scope.dtOptionsSup = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Supervisor',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Supervisor',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });

    //dtoptions for Role Management
    $scope.dtOptionsRRm = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Role Management',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Role Management',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for User Management
    $scope.dtOptionsRUm = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry  User Management',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry  User Management',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    //dtoptions for payment details
    $scope.dtOptionsPD = DTOptionsBuilder.newOptions()
        .withOption('order', [0, 'desc']);
    $scope.dtColumnDefsPD = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    //dtoptions for Lookup  Religion
    $scope.dtOptionsRelgis = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Religion',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Religion',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });

    //User Audit log report datatable options
    $scope.dtOptionsUALR = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry User Audit Logs'},
            {extend: 'excel', title: 'Reentry User Audit Logs'}
        ])
        .withOption('search',{
            smart: false
        });

    /*User Audit Log Report Changes --- Start*/
    $scope.usrAdtLogRprts = [];

    $scope.getUsrAdtLogReport = function () {
        $scope.dtOptionsALR = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/admin/auditlog',
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function(res){
                  return res;
                },
                error : function(res){
                    toaster.pop({
                        type: 'error',
                        body: 'Something went wrong.',
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function(row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {extend: 'csv', title: 'Reentry User Audit Log Report'},
                {extend: 'excel', title: 'Reentry User Audit Log Report'}
            ])
            .withOption('search',{
                smart: false
            })
            .withColumnFilter({
                aoColumns: [{
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
        $scope.dtColumnsALR = [
            DTColumnBuilder.newColumn(null).withTitle('User Name').renderWith(function (data) { return data.firstName+" "+data.lastName; }).withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn(null).withTitle('Email Address').renderWith(function (data) {
                return "<a href='mailto:"+data.email+"' target='_top'>"+data.email+"</a>";
            }).withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn(null).withTitle('Status').renderWith(function (data) {
                var active = data.status == 'Active' ? 'label label-success' : 'label label-warning';
                return "<span class='"+active+"'>"+data.status+"</span>"; }).withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn(null).withTitle('Last Log-in Date').renderWith(function (data) { return $filter('dateFormat')(data.lastLoginDate); }).withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn(null).withTitle('Last Log-in Time').renderWith(function (data) {
                return $filter('date')( data.lastLoginDate, 'HH:mm');
            }).withOption('defaultContent', ' '),
        ];
    };

    //dtoptions for Lookup  Skill Set
    $scope.dtOptionsRast = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Adhoc Service Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Adhoc Service Type',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search', {
            smart: false
        });
    $scope.dtInstanceALR = {};
    $scope.dtInstanceALRCall = function(instance) {
        $scope.dtInstanceALR = instance;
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
                            controller : 'modalCtrl',
                            resolve: {
                                loadPlugin: function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([
                                        {
                                            files: ['js/controllers/modalctrl.js']
                                        }
                                    ]);
                                },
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
                                if(_.isEmpty($scope.currentPaymentMethod.details)){
                                    $scope.addNewCard({nonce:payload.nonce, default: true})
                                }else {
                                    ConfirmOnYNDefault.confirm("You want to set this card as your default payment method?", function (data) {
                                        $scope.addNewCard({nonce:payload.nonce, default: data})
                                    });
                                }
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

    $scope.addNewCard = function(cardDetails){
        $http.post('/admin/paymentMethod',cardDetails).then(function(res){
            toaster.pop({
                type: 'success',
                body: 'Payment source added successfully!',
                showCloseButton: true,
                timeout: 5000
            });
            if(cardDetails.default && res.data.status !== 'Active' && res.data.status !== 'Pending' && res.data.status !== 'Past Due'){
                var modalInstance = $modal.open({
                    templateUrl : 'views/modal_manage_subscription.html',
                    backdrop: false,
                    controller : 'userAgreementCtrl',
                    resolve: {
                        loadPlugin: function ($ocLazyLoad) {
                            return $ocLazyLoad.load([
                                {
                                    files: ['js/controllers/user_agreementctrl.js']
                                }
                            ]);
                        }
                    },
                    windowClass: "animated fadeIn"
                });
            }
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
    };
    $scope.currentPaymentMethod = {};
    $scope.getPaymentMethod = function(){
        $http.get('/admin/paymentMethod').then(function(res){
            $scope.currentPaymentMethod = res.data;
        }, function(err){
            $scope.currentPaymentMethod = {};
        });
    };

    $scope.updateDefaultSubscription = function(){
        ConfirmOnDefault.confirm("Are you sure you want to set this card as your default payment method?", function (data) {
            if (data) {
                $http.put('/admin/paymentMethod/'+$scope.currentPaymentMethod.token).then(function(res){
                    toaster.pop({
                        type: 'success',
                        body: 'Success! This card has been assigned as your default payment method.',
                        showCloseButton: true,
                        timeout: 5000
                    });
                    if(res.data.status !== 'Active' && res.data.status !== 'Pending' && res.data.status !== 'Past Due'){
                        var modalInstance = $modal.open({
                            templateUrl : 'views/modal_manage_subscription.html',
                            backdrop: false,
                            controller : 'userAgreementCtrl',
                            resolve: {
                                loadPlugin: function ($ocLazyLoad) {
                                    return $ocLazyLoad.load([
                                        {
                                            files: ['js/controllers/user_agreementctrl.js']
                                        }
                                    ]);
                                }
                            },
                            windowClass: "animated fadeIn"
                        });
                    }else{
                        $scope.getPaymentMethod();
                    }
                }, function(err){
                    toaster.pop({
                        type: 'error',
                        body: 'We are unable to use this card as your default card. Please try again with a different card. If a problem persists, please contact our support team at support@munission.co for assistance.',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }else {
                $scope.getPaymentMethod();
            }
        });
    };

    $scope.deleteCardDetails = function(){
        ConfirmOnDelete.confirm("Are you sure want to delete this card details?", function (data) {
            if (data) {
                $http.delete('/admin/paymentMethod/'+$scope.currentPaymentMethod.token).then(function(res){
                    toaster.pop({
                        type: 'success',
                        body: res.data.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                    $scope.getPaymentMethod();
                }, function(err){
                    toaster.pop({
                        type: 'error',
                        body: err.data.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }
        });
    };

    $scope.subscription = {};
    $scope.getSubscription = function() {
        $http.get('/admin/getSubscription').then(function(res){
            $scope.subscription = res.data;
            $scope.billing.planID = $scope.subscription.planID;
            $scope.subs.planID = ($scope.subscription.plan === 'freetrial')? null:$scope.subscription.planID;
            $scope.billing.grade = ($filter('getByUnId')($scope.plans, $scope.billing.planID).grade)?$filter('getByUnId')($scope.plans, $scope.billing.planID).grade:0;
            $http.get('/getplans/'+$scope.subscription.created).then(function(plans){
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
                    body: err.data.message || 'Something went wrong.',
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during race updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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

    /* Race lookup settings changes - End */

    /* Religion  lookup settings changes - Start */
    $scope.addReligion  = function (lookupReligionForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupReligionForm.$valid) {
            LookupService.addReligion($scope.religion).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.religion.religionDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.religion = {};
                    $scope.religionedit = false;
                    $scope.getAllReligion();
                    toaster.pop({
                        type: 'success',
                        body: 'Religion added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during service type insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllReligion = function () {
        LookupService.getAllReligion().then(function(res){
            $scope.religionlist=res.data;
        });
    }

    $scope.getReligionByID = function (id) {
        LookupService.getReligionByID(id).then(function(res){
            $scope.religion = res.data;
            $scope.religionedit = true;
            $state.go("administration.religion");
        });
    };

    $scope.updateReligion = function (lookupReligionForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupReligionForm.$valid) {
            LookupService.updateReligion($scope.religion._id, $scope.religion).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.religion.religionDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.religion = {};
                    $scope.getAllReligion();
                    $scope.religionedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Religion updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during Religion updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        };
    }

    $scope.deleteReligion = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteReligion(id).then(function(res){
                    $scope.getAllReligion();
                    $scope.religionedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Religion deleted successfully.',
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

    $scope.cancelReligionUpdate = function () {
        $scope.religionedit = false;
        $scope.religion = {};
        $scope.$broadcast('show-errors-reset');
    };

    /* Religion  lookup settings changes - End */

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
            },
                function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during marital status insertion',
                        showCloseButton: true,
                        timeout: 2000
                    });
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
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during marital status updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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

    /* Marital Status lookup settings changes - End */

    /* Immediate Direct Service lookup settings changes - Start */
    $scope.addImmediateDirectService = function (lookupIDServiceForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupIDServiceForm.$valid) {
            LookupService.addImmediateDirectService($scope.iDService).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.iDService.iDServiceDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.iDService = {};
                    $scope.getAllImmediateDirectService();
                    $scope.iDServiceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Immediate direct Service added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during service type insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }
    $scope.getAllImmediateDirectService = function () {
        LookupService.getAllImmediateDirectService().then(function(res){
            $scope.iDServicelist=res.data;
        });
    }
    $scope.getImmediateDirectServiceByID = function (id) {
        LookupService.getImmediateDirectServiceByID(id).then(function(res){
            $scope.iDService = res.data;
            $scope.iDServiceedit = true;
            $state.go("administration.immediate_direct_service");
        });
    };
    $scope.updateImmediateDirectService = function (lookupIDServiceForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupIDServiceForm.$valid) {
            LookupService.updateImmediateDirectService($scope.iDService._id, $scope.iDService).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.iDService.iDServiceDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.iDService = {};
                    $scope.getAllImmediateDirectService();
                    $scope.iDServiceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Immediate direct Service updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during gender updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        };
    }

    $scope.deleteImmdiateDirectService = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteImmdiateDirectService(id).then(function(res){
                    $scope.getAllImmediateDirectService();
                    $scope.iDServiceedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Immediate Direct Service deleted successfully.',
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
    $scope.cancelImmdiateDirectServiceUpdate = function () {
        $scope.iDServiceedit = false;
        $scope.iDService = {};
        $scope.$broadcast('show-errors-reset');
    };

    /* Immediate Direct Service lookup settings changes - End */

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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during service type insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during gender updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during residence type insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during residence type updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during state insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during state updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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

    /* States  lookup settings changes - End */

    /* Supervisor lookup settings changes - Start */
    $scope.addSupervisorLookup = function (lookupSupervisorForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupSupervisorForm.$valid) {
            LookupService.addNewSupervisor($scope.supervisor).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.supervisor.supervisorDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.supervisor = {};
                    $scope.supervisoredit = false;
                   $scope.getAllSupervisor();
                    toaster.pop({
                        type: 'success',
                        body: 'Supervisor added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during supervisor insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllSupervisor = function () {
        LookupService.getAllSupervisor().then(function(res){
            $scope.supervisorlist=res.data;
        });
    }

    $scope.getSupervisorByID = function (id) {
        LookupService.getSupervisorByID(id).then(function(res){
            $scope.supervisor = res.data;
            $scope.supervisoredit = true;
            $state.go("administration.supervisor");
        });
    };

    $scope.updateSupervisor = function (lookupSupervisorForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupSupervisorForm.$valid) {
            LookupService.updateSupervisor($scope.supervisor._id, $scope.supervisor).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.supervisor.supervisorDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.supervisor = {};
                    $scope.getAllSupervisor();
                    $scope.supervisoredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Supervisor updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during supervisor updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    } ;

    $scope.deleteSupervisor = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteSupervisor(id).then(function(res){
                    $scope.getAllSupervisor();
                    $scope.supervisoredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Supervisor deleted successfully.',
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

    $scope.cancelSupervisor = function () {
        $scope.supervisoredit = false;
        $scope.supervisor = {};
        $scope.$broadcast('show-errors-reset');
    };

    /* Supervisor  lookup settings changes - End */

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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during crime of conviction insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during crime of conviction updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during native language insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during native language updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },
                function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during assignment status insertion',
                        showCloseButton: true,
                        timeout: 2000
                    });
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
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during assignment status updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during assessment frequency insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during assessment frequency updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during employment type insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during employment type updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during jobcode insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during jobcode updation',
                    showCloseButton: true,
                    timeout: 2000
                });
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
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during service type insertion',
                        showCloseButton: true,
                        timeout: 2000
                    });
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
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during service type insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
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
                    body: err.data.message || 'Something went wrong.',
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
                    body:err.data.message || 'Something went wrong.',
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
                    body: err.data.message || 'Error occurred during initiative insertion.',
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
                    body: err.data.message || 'Error occurred during initiative updation',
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
                    body: err.data.message ||  'Error occurred during Insurance Carrier insertion.',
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
                    body: err.data.message ||  'Error occurred during Insurance Carrier updation.',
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

    /* Insurance Carrier lookup settings changes - End */

    /* Goal lookup settings changes - Start */
    $scope.addGoal = function (lookupGoalForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupGoalForm.$valid) {
            LookupService.addGoal($scope.goal).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.goal.goalDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.goal = {};
                    $scope.goaledit = false;
                    $scope.getGoals();
                    toaster.pop({
                        type: 'success',
                        body: 'Goal added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during goal insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getGoals = function () {
        LookupService.getGoals().then(function(res){
            $scope.goals=res.data;
        });
    }

    $scope.getGoalByID = function (id) {
        LookupService.getGoalByID(id).then(function(res){
            $scope.goal = res.data;
            $scope.goaledit = true;
            $state.go("administration.goals");
        });
    };

    $scope.updateGoal = function (lookupGoalForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (lookupGoalForm.$valid) {
            LookupService.updateGoal($scope.goal._id, $scope.goal).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.goal.goalDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.goal = {};
                    $scope.getGoals();
                    $scope.goaledit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Goal updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during goal updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        };
    }

    $scope.deleteGoal = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteGoal(id).then(function(res){
                    $scope.getGoals();
                    $scope.goaledit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Goal deleted successfully.',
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

    $scope.cancelGoalUpdate = function () {
        $scope.goaledit = false;
        $scope.goal = {};
        $scope.$broadcast('show-errors-reset');
    };

    /* Goal lookup settings changes - End */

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
                    body: err.data.message || 'Error occurred during Grant and Donations Sources insertion.',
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
                    body: err.data.message || 'Error occurred during Grant and Donations Sources updation.',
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
                    body: err.data.message || 'Error occurred during Reason for Placement insertion.',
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
                    body: err.data.message || 'Error occurred during Reason for Placement updation.',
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
    $scope.getLookUpRegions = function () {
        LookupService.getRegions().then(function(res){
            $scope.regions = res.data;
        });
    };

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
                    $scope.getLookUpRegions();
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
                    body: err.data.message || 'Error occurred during Region insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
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
                    $scope.getLookUpRegions();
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
                    body: err.data.message || 'Error occurred during Region updation.',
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

    $scope.deleteRegion = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteRegion(id).then(function(res){
                    $scope.getLookUpRegions();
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

    $scope.uRfRegions=[];
    $scope.setURfRegion=[];
    $scope.actualURfRegions=[];
    $scope.getURfRegions = function () {
        $scope.uRfRegions=[];
        $scope.actualURfRegions.splice(0,$scope.actualURfRegions.length);
        $scope.setURfRegion.splice(0,$scope.setURfRegion.length);
        LookupService.getRegions().then(function(res){
            if (!_.isEmpty(res.data)) {
                _.forEach(res.data, function (regions) {
                    $scope.setURfRegion.push(regions._id);
                    $scope.actualURfRegions.push(regions);
                })
                $scope.uRfRegions = res.data;
                $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
            } else {
                $scope.uRfRegions = [];
            }

        });
    };
    // $scope.getURfRegions();

    $scope.selectAllURFRegions = function (mode) {
        var uRfRegions;
        if (mode == "add") {
            uRfRegions = $scope.newuser.regions ? $scope.newuser.regions : [];
        } else if (mode == "edit") {
            uRfRegions = $scope.useredit.regions ? $scope.useredit.regions : [];
        } else {
            uRfRegions=$scope.referralSource.region ? $scope.referralSource.region : [];
        }

        if (uRfRegions.indexOf("All") >= 0) {
            uRfRegions = [];
            $scope.uRfRegions.splice(0, 1);
            $scope.uRfRegions = [];
            $scope.uRfRegions = $scope.actualURfRegions;
            if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id !== "Remove All") {
                $scope.uRfRegions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
            }
            uRfRegions = $scope.setURfRegion;
        } else if (uRfRegions.indexOf("Remove All") >= 0) {
            uRfRegions = [];
            $scope.uRfRegions = [];
            $scope.uRfRegions = $scope.actualURfRegions;
            if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
                $scope.uRfRegions.pop();
            }
            if($scope.uRfRegions[0]._id !== "All"){
                $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            if (uRfRegions.length == $scope.setURfRegion.length) {
                $scope.uRfRegions.splice(0, 1);
                $scope.uRfRegions = [];
                $scope.uRfRegions = $scope.actualURfRegions;
                if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id !== "Remove All") {
                    $scope.uRfRegions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                }
            } else {
                $scope.uRfRegions = [];
                $scope.uRfRegions = $scope.actualURfRegions;
                if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
                    $scope.uRfRegions.pop();
                }
                if($scope.uRfRegions[0]._id !== "All"){
                    $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
                }

            }
        }
        if (mode == "add") {
            $scope.newuser.regions = uRfRegions;
        } else if (mode == "edit") {
            $scope.useredit.regions = uRfRegions;
        }else {
            $scope.referralSource.region = uRfRegions;
        }
    }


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
                    $scope.uRfRegions = [];
                    $scope.uRfRegions = $scope.actualURfRegions;
                    if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
                        $scope.uRfRegions.pop();
                    }
                    if($scope.uRfRegions[0]._id !== "All"){
                        $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
                    }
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
                    body: err.data.message || 'Error occurred during referral source insertion.',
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

    $scope.getReferralSourceByID = function (id) {
        LookupService.getReferralSourceByID(id).then(function(res){
            $scope.referralSource = res.data;
            $scope.phoneNums = $scope.referralSource.phone;
            $scope.referralSourceedit = true;
            if($scope.referralSource.region.length==$scope.setURfRegion.length){
                $scope.uRfRegions.splice(0,1);
                $scope.uRfRegions=[];
                $scope.uRfRegions=$scope.actualURfRegions;
                if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id !== "Remove All") {
                    $scope.uRfRegions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                }
           } else{
                $scope.uRfRegions = [];
                $scope.uRfRegions = $scope.actualURfRegions;
                if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
                    $scope.uRfRegions.pop();
                }
                if($scope.uRfRegions[0]._id !== "All"){
                    $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
                }
            }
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
                    $scope.uRfRegions = [];
                    $scope.uRfRegions = $scope.actualURfRegions;
                    if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
                        $scope.uRfRegions.pop();
                    }
                    if($scope.uRfRegions[0]._id !== "All"){
                        $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
                    }
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during referral source updation.',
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
        $scope.uRfRegions = [];
        $scope.uRfRegions = $scope.actualURfRegions;
        if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
            $scope.uRfRegions.pop();
        }
        if($scope.uRfRegions[0]._id !== "All"){
            $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
        }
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

    /* Skills Set lookup settings changes - Start */
    $scope.addSkillsSet = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            LookupService.addSkillsSet($scope.sset).then(function (res) {
                if (res.data.message == 'Already exists') {
                    toaster.pop({
                        type: 'warning',
                        body: '"' + $scope.sset.ssetDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.sset = {};
                    $scope.ssetedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Skill set added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                    $scope.getAllSkillsSet();
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during Skills Set insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getAllSkillsSet = function () {
        LookupService.getAllSkillsSet().then(function (res) {
            $scope.ssetlist = res.data;
        });
    }

    $scope.getSkillsSetByID = function (id) {
        LookupService.getSkillsSetByID(id).then(function (res) {
            $scope.sset = res.data;
            $scope.ssetedit = true;
            $state.go("administration.skills_set");
        });
    };

    $scope.updateSkillsSet = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            LookupService.updateSkillsSet($scope.sset._id, $scope.sset).then(function (res) {
                if (res.data.message == 'Already exists') {
                    toaster.pop({
                        type: 'warning',
                        body: '"' + $scope.sset.ssetDesc + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.sset = {};
                    $scope.getAllSkillsSet();
                    $scope.ssetedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Skill set updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during Skills Set updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.deleteSkillsSet = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteSkillsSet(id).then(function (res) {
                    $scope.getAllSkillsSet();
                    $scope.ssetedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Skill set deleted successfully.',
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

    $scope.cancelSkillsSetUpdate = function () {
        $scope.ssetedit = false;
        $scope.sset = {};
        $scope.$broadcast('show-errors-reset');
    };

    /* Skills Set lookup settings changes - End */

    //Phone Number verification
    $scope.resetPhoneValidity = function(form){
        form.phone.$setValidity("hasValidPhone", true);
    };

    //Non paying User

    $scope.nonAccountuserview=false;

    $scope.addNonAccountUser = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.post("/admin/nonaccountuser", $scope.nonAccountuser).then(function (res) {
                if(res.data) {
                    $scope.nonAccountuser = {};
                    $scope.getAllNonAccountUsers();
                    toaster.pop({
                        type: 'success',
                        body: 'User added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'something went wrong',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getAllNonAccountUsers = function () {
        $http.get('/admin/nonaccountuser').then(function(res){
            $scope.nonAccountusers=res.data;
        });
    }

    $scope.getNonAccountUserByID = function (id,type) {
        $http.get('/admin/nonaccountuser/'+id).then(function(res){
            $scope.nonAccountuser = res.data;
            if (type== 'view') {
                $scope.nonAccountuseredit = false;
                $scope.nonAccountuserview = true;
            }
            else{
                $scope.nonAccountuseredit = true;
                $scope.nonAccountuserview = false;
            }
            $state.go("administration.add_nonpaying_users");
        });
    };

    $scope.updateNonAccountUser = function (addNonaccountuserForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (addNonaccountuserForm.$valid) {
            $http.put('/admin/nonaccountuser',$scope.nonAccountuser).then(function (res) {
                    $scope.nonAccountuser = {};
                    $scope.getAllNonAccountUsers();
                    $scope.nonAccountuseredit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'User updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during user updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        };
    }

    $scope.cancelNonUserUpdate = function () {
        $scope.nonAccountuseredit = false;
        $scope.nonAccountuser = {};
        $scope.nonAccountuserview=false;
        $scope.$broadcast('show-errors-reset');
    };

    //User
    $scope.createNewUser = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.post("/admin/user", {user: $scope.newuser}).then(function (res) {
                if(res.data.message === 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.newuser.email + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                } else if(res.data.message === 'Invalid Phone'){
                    form.phone.$setValidity("hasValidPhone", false);
                } else {
                    $scope.resetPhoneValidity(form);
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
    // Used to check that the user can add more Users
    $scope.checkUsersCount = function () {
        $http.get('/admin/checkCount').then(function (resp) {
            $state.go("administration.add_user");
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.editUser = function (id) {
        $scope.generateLink=false;
        $scope.viewAlert=false;
        $http.get('/admin/user/' + id).success(function (response) {
            if (response.regions.length == $scope.setURfRegion.length) {
                $scope.uRfRegions.splice(0, 1);
                $scope.uRfRegions = [];
                $scope.uRfRegions = $scope.actualURfRegions;
                if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id !== "Remove All") {
                    $scope.uRfRegions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                }
            } else {
                $scope.uRfRegions = [];
                $scope.uRfRegions = $scope.actualURfRegions;
                if ($scope.uRfRegions[$scope.uRfRegions.length - 1]._id == "Remove All") {
                    $scope.uRfRegions.pop();
                }
                if ($scope.uRfRegions[0]._id !== "All") {
                    $scope.uRfRegions.unshift({_id: "All", regionDesc: "All Regions"});
                }
            }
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
            $http.put('/admin/user', $scope.useredit)
                .then(function (response) {
                    if (response.data.message === 'Invalid Phone') {
                        form.phone.$setValidity("hasValidPhone", false);
                    } else {
                        $scope.resetPhoneValidity(form);
                        $scope.useredit = {};
                        toaster.pop({
                            type: 'success',
                            body: 'User updated successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("administration.view_user");
                    }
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

    $scope.useredit.resetPasswordLink="";
    $scope.generateResetLink = function () {
        $http.post("/admin/user/passwordLink", $scope.useredit).then(function(res) {
            $scope.useredit.resetPasswordLink=res.data.message;
            $scope.viewAlert=true;
            $scope.generateLink=true;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    $scope.copyLink = function () {
        var aux = document.createElement("input");
        aux.setAttribute("value", document.getElementById("resetLink").value);
        document.body.appendChild(aux);
        aux.select();
        document.execCommand("copy");
        document.body.removeChild(aux);
    }

    $scope.activateOrInactivateUser = function (users) {
        let parseUserdata=JSON.parse(users);
        let userdata={};
        userdata.id=parseUserdata._id;
        userdata.status=parseUserdata.status;
        $http.put('/admin/user/' + JSON.stringify(userdata)).then(function (response) {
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

                $http.post("/admin/role", $scope.role).then(function (res) {
                    $scope.role = {};
                    $scope.role.access = [];
                    toaster.pop({
                        type: 'success',
                        body: 'Role added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.checkboxValidatationErr = false;
                    $state.go("administration.view_roles");
                }, function (err) {
                    if (err.data.message == 'Already exists') {
                        toaster.pop({
                            type: 'warning',
                            body: '"' + $scope.role.roleName + '"' + ' already exists.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    } else {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message,
                            showCloseButton: true,
                            timeout: 2000
                        });
                    }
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
            if (access.indexOf('non_user.read') > -1) {
                $scope.roleedit.non_user_read = true;
                $scope.roleedit.access.push('administration');
            }
            if(access.indexOf('non_user.write') > -1){
                $scope.roleedit.non_user_write = true;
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
            if(access.indexOf('new_participant.read') > -1){
                $scope.roleedit.new_participant_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('new_participant.write') > -1){
                $scope.roleedit.new_participant_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('emp_edu_credentials.read') > -1){
                $scope.roleedit.emp_edu_credentials_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('emp_edu_credentials.write') > -1){
                $scope.roleedit.emp_edu_credentials_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('emp_edu_public_assistance.read') > -1){
                $scope.roleedit.emp_edu_public_assistance_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('emp_edu_public_assistance.write') > -1){
                $scope.roleedit.emp_edu_public_assistance_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('WIOA_criminal_justice.write') > -1){
                $scope.roleedit.WIOA_criminal_justice_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('WIOA_criminal_justice.read') > -1){
                $scope.roleedit.WIOA_criminal_justice_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('core_services.write') > -1){
                $scope.roleedit.core_services_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('core_services.read') > -1){
                $scope.roleedit.core_services_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('training_services.write') > -1){
                $scope.roleedit.training_services_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('training_services.read') > -1){
                $scope.roleedit.training_services_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('outcome_exit.write') > -1){
                $scope.roleedit.outcome_exit_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('outcome_exit.read') > -1){
                $scope.roleedit.outcome_exit_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('followup.write') > -1){
                $scope.roleedit.followup_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('followup.read') > -1){
                $scope.roleedit.followup_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('part_assessments.write') > -1){
                $scope.roleedit.part_assessments_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('part_assessments.read') > -1){
                $scope.roleedit.part_assessments_read = true;
                $scope.roleedit.access.push('participants');
            }            
            if(access.indexOf('part_cbi_program.write') > -1){
                $scope.roleedit.part_cbi_program_write = true;                
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('part_cbi_program.read') > -1){
                $scope.roleedit.part_cbi_program_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('part_liteyouth.write') > -1){
                $scope.roleedit.part_liteyouth_write = true;                
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('part_liteyouth.read') > -1){
                $scope.roleedit.part_liteyouth_read = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('notes.write') > -1){
                $scope.roleedit.notes_write = true;
                $scope.roleedit.access.push('participants');
            }
            if(access.indexOf('notes.read') > -1){
                $scope.roleedit.notes_read = true;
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
            if(access.indexOf('adhoc_services.read') > -1){
                $scope.roleedit.adhoc_services_read = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('adhoc_services.write') > -1){
                $scope.roleedit.adhoc_services_write = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('task_allocate.read') > -1){
                $scope.roleedit.task_allocate_read = true;
                $scope.roleedit.access.push('programs');
            }
            if(access.indexOf('task_allocate.write') > -1){
                $scope.roleedit.task_allocate_write = true;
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
        var indexFW = $scope.roleedit.access.indexOf("finalmeasuresAssessment.write");
        if (indexFW > -1) {
            $scope.roleedit.access.splice(indexFW, 1);
        }
        var indexFR = $scope.roleedit.access.indexOf("finalmeasuresAssessment.read");
        if (indexFR > -1) {
            $scope.roleedit.access.splice(indexFR, 1);
        }
        //comment these role for urica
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
                        if(err.data.message == 'Already exists'){
                            toaster.pop({
                                type: 'warning',
                                body:  '"' + $scope.roleedit.roleName + '"' + ' already exists.',
                                showCloseButton: true,
                                timeout: 3000
                            });
                        }
                       else {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message,
                                showCloseButton: true,
                                timeout: 2000
                            });
                        }
                    });
            } else {
                $scope.checkboxValidatationErrEdit = true;
            }
        }
    };

    $scope.calculateDateRange = function (form, startdate, enddate) {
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
        $scope.details = false;
    }
    $scope.details = false;
    $scope.loginTime = {};
    $scope.range =[];
    $scope.worklog =[];
    $scope.showLoginDetails = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        $scope.range =[];
        $scope.worklog =[];
        if(form.$valid){
            $scope.details = true;
            $http.get('/useractivity/filter/'+ $scope.loginTime.startDate + '/' +  $scope.loginTime.endDate + '/'+ $rootScope.user.client.clientID).then(function (res) {
                $scope.worklog =res.data.data;
                angular.forEach(res.data.header, function (field, key) {
                    $scope.range.push(field);
                });
            })
        }
    }
    $scope.dtOptionswl = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry work log Details'},
            {extend: 'excel', title: 'Reentry  work log Details'}
        ])
        .withOption('search', {
            smart: false
        }).withOption('responsive', true);

    $scope.dtInstanceUS = {};
    $scope.dtInstanceSPCall = function(instance) {
        $scope.dtInstanceSP = instance;
    };

    /* Adhoc Service lookup settings changes - Start */
    $scope.addAdhocServiceType = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            LookupService.addAdhocServiceType($scope.adhoc).then(function (res) {
                if (res.data.message == 'Already exists') {
                    toaster.pop({
                        type: 'warning',
                        body: '"' + $scope.adhoc.serviceType + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.adhoc = {};
                    $scope.adhocedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Adhoc Service Type added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                    $scope.getAllAdhocServiceType();
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during Adhoc Service insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.getAllAdhocServiceType = function () {
        LookupService.getAllAdhocServiceType().then(function (res) {
            $scope.adhoclist = res.data;
        });
    }

    $scope.getAdhocServiceTypeByID = function (id) {
        LookupService.getAdhocServiceTypeByID(id).then(function (res) {
            $scope.adhoc = res.data;
            $scope.adhocedit = true;
            $state.go("administration.adhoc_services");
        });
    };

    $scope.updateAdhocServiceType = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            LookupService.updateAdhocServiceType($scope.adhoc._id, $scope.adhoc).then(function (res) {
                if (res.data.message == 'Already exists') {
                    toaster.pop({
                        type: 'warning',
                        body: '"' + $scope.adhoc.serviceType + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }
                else {
                    $scope.adhoc = {};
                    $scope.getAllAdhocServiceType();
                    $scope.adhocedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Adhoc Service Type updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during Adhoc Service updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.deleteAdhocServiceType = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this lookup setting?", function (data) {
            if (data) {
                LookupService.deleteAdhocServiceType(id).then(function (res) {
                    $scope.getAllAdhocServiceType();
                    $scope.adhocedit = false;
                    toaster.pop({
                        type: 'success',
                        body: 'Adhoc service deleted successfully.',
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

    $scope.cancelAdhocServiceTypeUpdate = function () {
        $scope.adhocedit = false;
        $scope.adhoc = {};
        $scope.$broadcast('show-errors-reset');
    };

    /* Adhoc Service lookup settings changes - End */

}

angular
    .module('reentry')
    .controller('AdminCtrl', AdminCtrl);

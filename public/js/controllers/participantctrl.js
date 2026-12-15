function participantCtrl($rootScope, $state, $stateParams, $scope, DTOptionsBuilder, DTColumnBuilder, DTColumnDefBuilder, $http, $filter, toaster, $q, LookupService, Upload, $window, ConfirmOnDelete, ParticipantService, $compile, $controller,
                         ExportService, ConfirmOnRegionChange, $sce) {

    /*****************************************************************Participant Demographic Start************************************************************************/
    $controller('documentCtrl', {$scope: $scope});
    $rootScope.editparticipant=false;
    $rootScope.viewparticipant=false;
    $scope.viewparticipant=false;
    $scope.ncClient=false;   // North Charleston SC Youth Resistance Inc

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

    $scope.religion  = [];
    LookupService.getAllReligion().then(function (res) {
        $scope.religion = res.data;
    });

    $scope.supervisor = [];
    LookupService.getAllSupervisor().then(function (res) {
        $scope.supervisor = res.data;
    });

    $scope.regions = [];
    $scope.actualRegions = [];
    $scope.setRegions = [];
    /*LookupService.getUserRegions().then(function (res) {
        $scope.regions = res.data;
    });*/

    $scope.matchClientID = function(){
        if($rootScope.user.client.clientID == "63bede0595143501baaaa119" || $rootScope.user.client.clientID == "62010b10b84ad802600dcd18")
        {
            $scope.ncClient = true;
        }
        else
        {
            $scope.ncClient= false;
        }
    };
    $scope.matchClientID();

    LookupService.getRegions().then(function(res){
        if(!_.isEmpty(res.data)){
            _.forEach(res.data, function (regions) {
                $scope.setRegions.push(regions._id);
                $scope.actualRegions.push(regions);
            })
            $scope.regions = res.data;
            $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
        }else{
            $scope.regions = [];
        }
    });
    $scope.participant_regions = [];
    $scope.getRegionsParticipant = function () {
        $http.get('lookup/region').then(function (res) {
            $scope.participant_regions = res.data;
        })
    }
    $scope.getRegionsParticipant();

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
    LookupService.getReferralSourcesRegion().then(function (res) {
        $scope.referralSources = res.data;
    });

    $scope.skillsSet = [];
    LookupService.getAllSkillsSet().then(function (res) {
        $scope.skillsSet = res.data;
    });

    //
    $scope.setPDFOrientation = function(orient){
        $scope.pdfOrientation = orient;
    };
    $scope.setPDFPageSize = function(size){
        $scope.pdfPage = size;
    };

    //Participant Grid changes
    var vm = this;
    vm.delete = deleteParticipant;
    vm.edit = $scope.getParticipantByID;
    vm.viewParticipant = $scope.viewParticipant;
    vm.dtInstance = {};

    vm.dtColumns = [
        DTColumnBuilder.newColumn('firstname').withTitle('First Name').withOption('name', 'firstname')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('lastname').withTitle('Last Name').withOption('name', 'lastname')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('participantIDNumber').withTitle('Client ID').withOption('name', 'participantIDNumber')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('ssn').withTitle('SSN').withOption('name', 'ssn')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('birthdate').withTitle('Birth Date').withOption('name', 'birthdate')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('maritalstatus').withTitle('Martial Status').withOption('name', 'maritalstatus')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Home Region').withOption('name', 'region')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Regions').renderWith(function (data) {
            var region = "";
            region = region + '<p>' + data.serviceRegions.join(", ") + '     </p>';
            return region;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('isActive').withTitle('Status').withOption('name', 'isActive').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('statusChangeDate').withTitle('Status Date')
            .withOption('name', 'statusChangeDate').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assignedTo').withTitle('Assigned To').withOption('name', 'assignedTo')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('created').withTitle('Created Date').withOption('name', 'created')
            .withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Actions').withOption('width', '160px').notSortable().renderWith(function (data) {
           var redFlagStatus = (data.redFlag == true);
            return ' <a tooltip-placement="top" tooltip="View Client" class="btn btn-default btn-circle" ng-click="showCase.viewParticipant(\'' + data._id + '\');;"> ' + '<i class="glyphicon glyphicon-eye-open"></i>' + '</a>' +
                ' <a access="demographic_info.write" tooltip-placement="top" tooltip="Edit Client" class="btn btn-warning btn-circle" ng-click="showCase.edit(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-edit"></i>' + '</a>' +
                ' <a access="demographic_info.write" tooltip-placement="top" tooltip="Delete Client" class="btn btn-danger btn-circle" ng-click="showCase.delete(\'' + data._id + '\');"> ' + '<i class="glyphicon glyphicon-remove"></i>' + '</a>'+
                ' <button access="demographic_info.write" class="btn btn-dark btn-circle" tooltip-placement="top"  onclick="angular.element(this).scope().setFlag(this.value)" value=' + data._id + "/" + !redFlagStatus + '><i class="glyphicon glyphicon-flag" ng-class="{blocklist:'+data.redFlag+'}"></i></button>';
        })
    ];

    function createdRow(row, data, dataIndex) {
        $compile(angular.element(row).contents())($scope);
    }

    vm.dataTableURLParams = {};
    vm.dataTableURLParams.isExcel = false;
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

            if (d.order[0].column == 0 && d.order[0].dir == 'desc') {
                d.sort = {"firstname": -1}
            }
            if (d.order[0].column == 0 && d.order[0].dir == 'asc') {
                d.sort = {"firstname": 1}
            }
            if (d.order[0].column == 1 && d.order[0].dir == 'desc') {
                d.sort = {"lastname": -1}
            }
            if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                d.sort = {"lastname": 1}
            }
            if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                d.sort = {"participantIDNumber": -1}
            }
            if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                d.sort = {"participantIDNumber": 1}
            }
            if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                d.sort = {"ssn": -1}
            }
            if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                d.sort = {"ssn": 1}
            }
            if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                d.sort = {"birthdate": -1}
            }
            if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                d.sort = {"birthdate": 1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                d.sort = {"state_federal": -1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                d.sort = {"state_federal": 1}
            }
            if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                d.sort = {"maritalstatus": -1}
            }
            if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                d.sort = {"maritalstatus": 1}
            }
            if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                d.sort = {"region": -1}
            }
            if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                d.sort = {"region": 1}
            }
            if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                d.sort = {"serviceRegions": -1}
            }
            if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                d.sort = {"serviceRegions": 1}
            }
            if (d.order[0].column == 9 && d.order[0].dir == 'desc') {
                d.sort = {"isActive": -1}
            }
            if (d.order[0].column == 9 && d.order[0].dir == 'asc') {
                d.sort = {"isActive": 1}
            }
            if (d.order[0].column == 10 && d.order[0].dir == 'desc') {
                d.sort = {"statusChangeDate": -1}
            }
            if (d.order[0].column == 10 && d.order[0].dir == 'asc') {
                d.sort = {"statusChangeDate": 1}
            }
            if (d.order[0].column == 11 && d.order[0].dir == 'desc') {
                d.sort = {"assignedTo": -1}
            }
            if (d.order[0].column == 11 && d.order[0].dir == 'asc') {
                d.sort = {"assignedTo": 1}
            }
            if (d.order[0].column == 12 && d.order[0].dir == 'desc') {
                d.sort = {"created": -1}
            }
            if (d.order[0].column == 12 && d.order[0].dir == 'asc') {
                d.sort = {"created": 1}
            }
            if (_.isEmpty(d.sort)) {
                d.sort = {"firstname": 1, "lastname": 1}
            }

            vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
            api.ajax.url(
                '/participants_info/' + false + '/' + vm.dataTableURLParams);

            // Store "draw" parameter
            vm.dtDraw = d.draw;
            return encodeURIComponent(JSON.stringify(d));
        },
        error : function(res){
            toaster.pop({
                type: 'error',
                body: res.responseJSON.message,
                showCloseButton: true,
                timeout: 2000
            });
        }
    })
        .withLightColumnFilter({
            '0': {
                type: 'text'
            },
            '1': {
                type: 'text'
            },
            '2': {
                type: 'text'
            },
            '3': {
                type: 'text'
            },
            '4': {
                type: 'text'
            },
            '5': {
                type: 'text'
            },
            '6': {
                type: 'text'
            },
            '7': {
                type: 'text'
            },
            '8': {
                type: 'text'
            },
            '9': {
                type: 'select',
                values: [{
                    value: true, label: 'Active'
                }, {
                    value: false, label: 'InActive'
                }]
            },
            '10': {
                type: 'text'
            },
            '11': {
                type: 'text'
            },
            '12': {
                type: 'text'
            }
        })
        .withButtons([
            /*{
                text: "PDF", title: 'Reentry Clients',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/participants_info/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Clients', '', '', 'PDF', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            },*/
            {
                text: 'CSV', title: 'Reentry Clients',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/participants_info/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Clients', '', '', 'CSV', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            },
            {
                text: "Excel", title: 'Reentry Clients',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/participants_info/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Clients', '', '', 'Excel', data);
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: 'Unable to export',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            }
        ])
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
        // .withOption('responsive', true) //responsive
        .withOption('createdRow', createdRow);

    $scope.rolesAndUsers = [];

    $scope.resetParticipant = function () {
        $rootScope.participantID = false;
    };

    // Used to check that the user can add more participants
    $scope.checkParticipantCount = function () {
        $scope.supervisors=[{typeWhere: '', officerName: '', officerNumber: '', cellNumber:'', email:'',supervisorID:null}]; //testing doubt where it is used this code
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];
        $http.get('/participants/checkCount').then(function (resp) {
            $state.go("participants.add_new_participant");
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data.message,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.participant = {};
    $scope.participantPhoto = {};
    $scope.requiredAssistanceData = ['Home Maintenance', 'Transportation', 'Housework', 'Laundry', 'Meal Preparation', 'Money Management', 'Telephone Use', 'Other'];
    $scope.requiredDirectServiceData = ['Food', 'Shelter', 'Medication', ' Identification Documentation', 'Clothing', 'In-Kind Services (e.g. food stamps, Medicaid)'];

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
                $scope.participant.age = $scope.participant.age > 0 ? $scope.participant.age : 0;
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
                $scope.participantedit.age = $scope.participantedit.age > 0 ? $scope.participantedit.age : 0;
        }
    });


    //Clear populated fields --- Start
    $scope.clearDependents = function (dep) {
        if (dep === true) {
            $scope.dependents = [{name: '', birthdate: '',hasExistCustodialArrangement:null,isChildSupport:null,hasLitigation:null}];
            $scope.participant.hasLitigation = null;
            $scope.clearExistCustodialArrangement(-1);
            $scope.clearChildSupport(-1);
        } else if (dep === false) {
            $scope.dependents = [];
            $scope.participantedit.hasLitigation = null;
            $scope.clearExistCustodialArrangement(-1);
            $scope.clearChildSupport(-1);
        }
    };
    $scope.clearExistCustodialArrangement = function (index) {
        if(index!=-1) {
            $scope.dependents[index].specifyCustodyArrangement = '';
        }
    };
    $scope.clearChildSupport = function (index) {
        if(index!=-1) {
            $scope.dependents[index].childSupport = null;
            $scope.dependents[index].childSupportAmount = null;
        }
    };
    $scope.clearActiveMedicalInsurance = function (opt) {
        if (opt) {
            $scope.medicalInsurance = [{policyNumber: '', insuranceCarrier: '', specifyInsuranceCarrierOther: ''}];
        } else {
            $scope.medicalInsurance = [];
        }
        $scope.insuranceCarrierText = '';
    };
    $scope.clearDisabilityCoverage = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.disabilityStatus = "";
            $scope.participant.disabilityAmount = "";
        } else if (pageType === 'edit') {
            $scope.participantedit.disabilityStatus = "";
            $scope.participantedit.disabilityAmount = "";
        }
    };
    $scope.clearDisabilityCoverageAmt = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.disabilityAmount = "";
        } else if (pageType === 'edit') {
            $scope.participantedit.disabilityAmount = "";
        }
    };
    $scope.clearVetran = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.militaryID = '';
            $scope.participant.status = '';
            $scope.participant.branch = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.militaryID = '';
            $scope.participantedit.status = '';
            $scope.participantedit.branch = '';
        }
    };
    $scope.clearGangAffication = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.gangaffiliation = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.gangaffiliation = '';
        }
    };
    $scope.clearShot = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.shot = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.shot = '';
        }
    };
    $scope.clearFirearm = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.firearm = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.firearm = '';
        }
    };
    $scope.clearPhysicalAltercation = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.physicalAltercation = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.physicalAltercation = '';
        }
    };
    $scope.clearhomeless = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.homelessnotes = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.homelessnotes = '';
        }
    };
    $scope.clearAssistanceRequired = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.requiredAssistance = [];
            $scope.participant.requiredAssistanceHasOther = false;
            $scope.participant.requiredAssistanceOther = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.requiredAssistance = [];
            $scope.participantedit.requiredAssistanceHasOther = false;
            $scope.participantedit.requiredAssistanceOther = '';
        }
    };
    $scope.clearDirectServiceRequired = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.requiredDirectService = [];
        } else if (pageType === 'edit') {
            $scope.participantedit.requiredDirectService = [];
        }
    };
    $scope.clearCurrentIncome = function (opt) {
        if (opt) {
            $scope.incomes = [{currentIncome: '', currentIncomeOther: '', monthlyIncome: ''}];
        } else {
            $scope.incomes = [];
        }
    };
    $scope.contributionadd=false;
    $scope.clearFinancialOb = function (opt) {
        $scope.sampleObligation = [];
        if (opt) {
            $scope.contributionadd=true;
            $scope.obligations = [{financialOb: "",financialObTime: "",financialObStartDate: "",financialObEndDate: "", financialObAmount: "",balancedue:0, total:0,}];
        }
        else {
            $scope.obligations = [];
            $scope.contributions = [];
        }
        // $scope.changeTotals();
        // $scope.totalobconamount();
    };
    $scope.clearFoodStamp = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.receiveFS = null;
        } else if (pageType === 'edit') {
            $scope.participantedit.receiveFS = null;
        }
    };
    $scope.clearFoodStampRecv = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.fsAmount = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.fsAmount = '';
        }
    };
    $scope.clearLCDisability = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.lcDisability = '';
        } else if (pageType === 'edit') {
            $scope.participantedit.lcDisability = '';
        }
    };
    $scope.clearSupervision = function (pageType) {
        if (pageType === 'add') {
            $scope.participant.participantOn = null;
        } else if (pageType === 'edit') {
            $scope.participantedit.participantOn = null;
        }
    };
    $scope.clearLitigations = function (index, opt) {
        if (opt) {
            $scope.dependents[index].litigations = [{courtDate: '', location: ''}];
        } else {
            $scope.dependents[index].litigations = [];
        }
    };
    $scope.clearContributions = function (opt) {
        if (opt) {
            $scope.contributions = [{expense: "",contributionObTime:"",objamount:"", amount: "",paidDate:"", due: 0}];
        } else {
            $scope.contributions = [];
        }
        // $scope.changeTotals();
    };
    //Clear populated fields --- End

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

    $scope.selectAll = function (mode) {
        var participant=[];
        if (mode == "add") {
            participant = $scope.participant.serviceRegions ? $scope.participant.serviceRegions : [];
        } else if (mode == "edit") {
            participant = $scope.participantedit.serviceRegions ? $scope.participantedit.serviceRegions : [];
        }
        if (participant.indexOf("All") >= 0) {
            participant = [];
            $scope.regions.splice(0, 1);
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
            }
            participant = $scope.setRegions;
        } else if (participant.indexOf("Remove All") >= 0) {
            participant = [];
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                $scope.regions.pop();
            }
            if($scope.regions[0]._id !== "All"){
                $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            if (participant.length == $scope.setRegions.length) {
                $scope.regions.splice(0, 1);
                $scope.regions = [];
                $scope.regions = $scope.actualRegions;
                if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                    $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                }
            } else {
                $scope.regions = [];
                $scope.regions = $scope.actualRegions;
                if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                    $scope.regions.pop();
                }
                if($scope.regions[0]._id !== "All"){
                    $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
                }
            }
        }
        if (mode == "add") {
            $scope.participant.serviceRegions = participant;
        } else  {
            $scope.participantedit.serviceRegions = participant;
        }
    }

    $scope.checkClientIDNum = false;
    $scope.checkStateFedralIDNum = false;
    $scope.getMandatoryField = function () {
        $http.get('/participants/client/checkmandatory').then(function (res) {
           if (!_.isEmpty(res.data)) {
               $scope.checkClientIDNum = res.data.demographics.clientIDNumber;
               $scope.checkStateFedralIDNum = res.data.demographics.stateFedralIDNumber;
           }
        })
    }
    $scope.getMandatoryField();

    $scope.participant.gangaffiliation = '';
    //Used to add a participant's demographic data
    $scope.addParticipant = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid && $scope.duplicateLitigations() && $scope.duplicateDependents() && $scope.duplicateMedicalInsurance() && $scope.duplicateObligations() && $scope.duplicateMonthlyIncome()) {
            if($scope.phoneNums[0].phoneNum){
                $scope.participant.phone = $scope.phoneNums;
            }
            let tempSupervisor =[];
            _.forEach($scope.supervisors, function (supervisor, index) {
                    if(supervisor.supervisorID != null||supervisor.typeWhere != '' || supervisor.officerName != '' || supervisor.officerNumber != '' || supervisor.cellNumber != ''
                       || supervisor.email != ''){
                        tempSupervisor.push(supervisor);
                    }
                })
            $scope.participant.supervisors = tempSupervisor;
            $scope.participant.medicalInsurance = $scope.medicalInsurance;
            $scope.participant.incomes = $scope.incomes;
            $scope.participant.obligations = $scope.obligations;
            $scope.participant.dependents = $scope.dependents;
            $scope.participant.contributions = $scope.contributions;
            $scope.participantPhoto.photo = $scope.participant.photo;
            $scope.participant.photo = '';
                $http.post('/participants', $scope.participant).then(function (res) {
                    if (res.data.message == 'success') {
                        $rootScope.participantID = res.data.participantID;
                        $rootScope.editparticipant=false;
                        $rootScope.viewparticipant=false;
                        $scope.participantPhoto.participantID = res.data.participantID;
                        if ($scope.participantPhoto.participantID) {
                            if ($scope.participantPhoto.photo) {
                                Upload.upload({
                                    url: '/' + res.data.participantID + '/participants/' + $scope.deletePhoto + '/' + $scope.rmPhoto,
                                    method: 'PUT',
                                    headers: {'Content-Type': 'multipart/form-data'},
                                    data: $scope.participantPhoto
                                }).success(function (resp) {
                                    $scope.participant = {};
                                    $scope.participantPhoto = {};
                                });
                            } else {
                                $scope.participant = {};
                                $scope.participantPhoto = {};
                            }
                            if (res.data.sameRegion) {
                                $state.go("participants.participant_addresses", {participantID: res.data.participantID});
                            } else {
                                $scope.participant = {};
                                $scope.participantPhoto = {};
                                $state.go("participants.view_participants");
                            }
                        } else {
                            $scope.participant = {};
                            $scope.participantPhoto = {};
                        }
                        toaster.pop({
                            type: 'success',
                            body: 'Client added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    } else if (res.data.message == 'Already exists') {
                        $scope.participant.photo = $scope.participantPhoto.photo;
                        toaster.pop({
                            type: 'warning',
                            body: 'Client already exists with same First Name, Middle Name, Last Name and Birth Date.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    }
                    else if (res.data.message == 'Already state federal exists' || res.data.message == 'Already client ID exists') {
                        $scope.participant.photo = $scope.participantPhoto.photo;
                        if (res.data.message == 'Already state federal exists') {
                            toaster.pop({
                                type: 'warning',
                                body: 'Client already exists with same State/Federal ID Number.',
                                showCloseButton: true,
                                timeout: 3000
                            });
                        } else {
                            toaster.pop({
                                type: 'warning',
                                body: 'Client already exists with same Client ID Number.',
                                showCloseButton: true,
                                timeout: 3000
                            });
                        }
                    }
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Client not added',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
        }
    };

    //Used to delete a participant based on id
    function deleteParticipant(id) {
        ConfirmOnDelete.confirm("Are you sure want to delete client?", function (data) {
            if (data) {
                $http.delete('/participants/' + id).then(function (response) {
                    vm.dtInstance.reloadData();
                    toaster.pop({
                        type: 'success',
                        body: 'Client deleted successfully.',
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
        if (icid) {
            _.find($scope.insuranceCarriers, function (stat) {
                if (stat._id == icid) {
                    $scope.insuranceCarrierText = stat.insuranceCarrier;
                }
            })
        } else {
            $scope.insuranceCarrierText = '';
        }
        if($scope.insuranceCarrierText == 'Other'){
            return true;
        }
    };

    $scope.checkRequiredAssistance = function (requiredAssistance) {
        if (requiredAssistance.indexOf('Other') > -1) {
            $scope.participant.requiredAssistanceHasOther = true;
        } else {
            $scope.participant.requiredAssistanceHasOther = false;
            $scope.participant.requiredAssistanceOther = '';
        }
    };

    $scope.checkRequiredAssistanceEdit = function (requiredAssistanceEdit) {
        if (requiredAssistanceEdit && requiredAssistanceEdit.indexOf('Other') > -1) {
            $scope.participantedit.requiredAssistanceHasOther = true;
        } else {
            $scope.participantedit.requiredAssistanceHasOther = false;
            $scope.participantedit.requiredAssistanceOther = '';
        }
        if (requiredAssistanceEdit && !angular.isArray(requiredAssistanceEdit)) {
            $scope.participantedit.requiredAssistance = [];
        }
    };
    $scope.dependents=[];
    $scope.addNewDependent = function (choice, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (innerForm.$valid) {
            var len = $scope.dependents.length;
            var arrLength = (_.filter($scope.dependents, {
                'dependentName': choice.dependentName,
                'dependentBirthdate': choice.dependentBirthdate
            })).length;
            var dupFieldCheck = (choice.dependentName || choice.dependentBirthdate);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.dependents.length - 1;
                $scope.dependents[lastItem] = ({dependentName: '', dependentBirthdate: ''});
                return false;
            } else if (len < 10) {
                $scope.dependents.push({dependentName: '', dependentBirthdate: '',dependentFather:'',dependentMother:'',hasExistCustodialArrangement:null,isChildSupport:null, hasLitigation: null});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.supervisors=[{typeWhere: '', officerName: '', officerNumber: '', cellNumber:'', email:'',supervisorID :null}];
    $scope.addSupervisor = function(supChoice, superInnerForm){
        $scope.$broadcast('show-errors-check-validity');
        if(superInnerForm.$valid){
            var length = $scope.supervisors.length;
            var emptyFieldChk = (supChoice.supervisorID ||supChoice.typeWhere|| supChoice.officerName || supChoice.officerNumber || supChoice.cellNumber
                                    || supChoice.email);
            if (!emptyFieldChk) {
                toaster.pop({
                    type: 'warning',
                    body: "Supervisor details is empty",
                    showCloseButton: true,
                    timeout: 2000
                });
                return false;
            } else if (length < 10) {
                $scope.supervisors.push({typeWhere: '', officerName: '', officerNumber: '', cellNumber:'', email:''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.medicalInsurance=[];
    $scope.addNewMedicalInsurance = function (choice, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (innerForm.$valid) {
            var len = $scope.medicalInsurance.length;
            var arrLength = (_.filter($scope.medicalInsurance, {
                'policyNumber': choice.policyNumber,
                'insuranceCarrier': choice.insuranceCarrier,
                'specifyInsuranceCarrierOther': choice.specifyInsuranceCarrierOther
            })).length;
            var dupFieldCheck = (choice.policyNumber || choice.insuranceCarrier || choice.specifyInsuranceCarrierOther);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.medicalInsurance.length - 1;
                $scope.medicalInsurance[lastItem] = ({policyNumber: '', insuranceCarrier: '', specifyInsuranceCarrierOther: ''});
                return false;
            } else if (len < 10) {
                $scope.medicalInsurance.push({policyNumber: '', insuranceCarrier: '', specifyInsuranceCarrierOther: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };
    $scope.incomes=[];
    $scope.addNewMonthlyIncome = function (income, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (innerForm.$valid) {
            var len = $scope.incomes.length;
            var arrLength = (_.filter($scope.incomes, {
                'monthlyIncome': income.monthlyIncome,
                'currentIncome': income.currentIncome,
                'currentIncomeOther': income.currentIncomeOther
            })).length;
            var dupFieldCheck = (income.monthlyIncome || income.currentIncome || income.currentIncomeOther);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.incomes.length - 1;
                $scope.incomes[lastItem] = ({monthlyIncome: '', currentIncome: '', currentIncomeOther: ''});
                return false;
            } else if (len < 10) {
                $scope.incomes.push({monthlyIncome: '', currentIncome: '', currentIncomeOther: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };
    $scope.removeMonthlyIncome = function (index) {
        $scope.incomes.splice(index, 1);
        if ($scope.incomes.length === 0) {
            $scope.incomes.push({monthlyIncome: '', currentIncome: '', currentIncomeOther: ''});
        }
    };
    $scope.removeMedicalInsurance = function () {
        var lastItem = $scope.medicalInsurance.length - 1;
        $scope.medicalInsurance.splice(lastItem);
        if ($scope.medicalInsurance.length - 1 < 0) {
            $scope.medicalInsurance.push({policyNumber: '', insuranceCarrier: '', specifyInsuranceCarrierOther: ''});
        }
    };
    $scope.removeDependent = function () {
        var lastItem = $scope.dependents.length - 1;
        $scope.dependents.splice(lastItem);
        if ($scope.dependents.length - 1 < 0) {
            $scope.dependents.push({dependentName: '', dependentBirthdate: ''});
        }
    };

    $scope.removeSupervisor = function () {
        var lastIdx = $scope.supervisors.length - 1;
        $scope.supervisors.splice(lastIdx);
        if ($scope.supervisors.length - 1 < 0) {
            $scope.supervisors.push({supervisorID:null,typeWhere: '', officerName: '', officerNumber: '', cellNumber:'', email:''});
        }
    };

    $scope.litigations = [];
    $scope.addLitigation = function (litigation, innerForm, index, parent) {
        $scope.$broadcast('show-errors-check-validity');
        if (innerForm.$valid) {
            var len = $scope.dependents[parent].litigations.length;
            var arrLength = (_.filter($scope.dependents[parent].litigations, {
                'courtDate': litigation.courtDate,
                'location': litigation.location
            })).length;
            var dupFieldCheck = (litigation.courtDate || litigation.location);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.dependents[parent].litigations.length - 1;
                $scope.dependents[parent].litigations[index] = ({courtDate: '', location: ''});
                return false;
            } else if (len < 10) {
                $scope.dependents[parent].litigations.push({courtDate: '', location: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };
    $scope.removeLitigation = function (index, parent) {
        $scope.dependents[parent].litigations.splice(index);
        if (index - 1 < 0) {
            $scope.dependents[parent].litigations.push({courtDate: '', location: ''});
        }
    };

    //Add Contributions
    $scope.contributions = [];
    $scope.addContributions = function (contribution, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        var len = $scope.contributions.length;
        if (innerForm.$valid) {
            if (len < 10) {
                $scope.contributions.push({expense: '', amount: '', due: 0});
                return true;
            }else {
                alert('Maximum length reached');
            }
            $scope.totalobconamount();
        }
    };

    $scope.dubContributions = function (contribution, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        var sum = 0;
        if($scope.obligations.length){
            for(var i=0;i<$scope.obligations.length;i++) {
                sum = 0;
                for (var j = 0; j < $scope.contributions.length; j++) {
                    if ($scope.contributions[j].expense === $scope.obligations[i].financialOb) {
                        $scope.contributions[j].contributionObTime=$scope.obligations[i].financialObTime
                        $scope.contributions[j].objamount = $scope.obligations[i].financialObAmount;
                        sum += +$scope.contributions[j].amount;
                        $scope.obligations[i].balancedue = parseFloat($scope.obligations[i].total - sum).toFixed(2)-0 || 0;
                    }
                }
            }
        }
    };
    $scope.dubContandoblication = function (contribution,innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        if ($scope.obligations.length) {
            for (var i = 0; i < $scope.obligations.length; i++) {
                for (var j = 0; j < $scope.contributions.length; j++) {
                    if ($scope.contributions[j].expense === $scope.obligations[i].financialOb) {
                        $scope.contributions[j].contributionObTime = $scope.obligations[i].financialObTime
                        $scope.contributions[j].objamount = $scope.obligations[i].financialObAmount;
                    }
                }
            }
            $scope.checkObligation();
        }
    }
        /*if($scope.contributions.length-1 && contribution.expense){
            var arrLength = 0;
            _.filter($scope.contributions, function (obj) {
                if (contribution.expense.toLowerCase() == obj.expense.toLowerCase()) {
                    arrLength++;
                }
            })
            if (arrLength > 1) {
                innerForm.expense.$setValidity("dublicateContributions", false);
            }else{
                innerForm.expense.$setValidity("dublicateContributions", true);
            }
        }else{
            innerForm.expense.$setValidity("dublicateContributions", true);
        }*/

    /*$scope.dubContributions = function (contribution, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        var sum = 0;
        if($scope.obligations.length){
            for(var i=0;i<$scope.obligations.length;i++) {
                sum = 0;
                for (var j = 0; j < $scope.contributions.length; j++) {
                    if ($scope.contributions[j].expense === $scope.obligations[i].financialOb) {
                        $scope.contributions[j].contributionObTime=$scope.obligations[i].financialObTime
                        $scope.contributions[j].objamount = $scope.obligations[i].financialObAmount;
                        sum += +$scope.contributions[j].amount;
                        $scope.obligations[i].totalobconamount = parseFloat($scope.obligations[i].total - sum);
                    }
                }
            }
        }
        /!*if($scope.contributions.length-1 && contribution.expense){
            var arrLength = 0;
            _.filter($scope.contributions, function (obj) {
                if (contribution.expense.toLowerCase() == obj.expense.toLowerCase()) {
                    arrLength++;
                }
            })
            if (arrLength > 1) {
                innerForm.expense.$setValidity("dublicateContributions", false);
            }else{
                innerForm.expense.$setValidity("dublicateContributions", true);
            }
        }else{
            innerForm.expense.$setValidity("dublicateContributions", true);
        }*!/
    };*/

    $scope.checkObligation=function(){
        if($scope.obligations.length){
            for(var i=0;i<$scope.obligations.length;i++) {
                if($scope.obligations[i].financialOb){
                    $scope.obligations[i].financialOblication=false;
                    for (var j = 0; j < $scope.contributions.length; j++) {
                        if ($scope.contributions[j].expense === $scope.obligations[i].financialOb) {
                            $scope.obligations[i].financialOblication=true;
                            break;
                        }
                        $scope.obligations[i].financialOblication=false;
                    }
                }
            }
        }
    }

    $scope.sampleObligation=[];
    $scope.sampleobj=false;
    $scope.dubObligations = function (obligation, innerForm, index) {
        if($scope.obligations.length-1 && obligation.financialOb){
            var arrLength = 0;
            _.filter($scope.obligations, function (obj) {
                if (obligation.financialOb.toLowerCase() == obj.financialOb.toLowerCase()) {
                    arrLength++;
                }
            })

            if (arrLength > 1) {
                $scope.obligations[index] = {financialOb: ''};
                toaster.pop({
                    type: 'warning',
                    body: "Duplicate not allowed",
                    showCloseButton: true,
                    timeout: 2000
                });
                innerForm.financialOb.$setValidity("dublicateObligations", false);
            }else{
                innerForm.financialOb.$setValidity("dublicateObligations", true);
            }
        }else{
            innerForm.financialOb.$setValidity("dublicateObligations", true);
        }
        if(obligation.financialOb){
            $scope.sampleObligation =  [];
            _.forEach($scope.obligations, function (obligations) {
                if(obligations.financialOb){
                    $scope.sampleObligation.push({financialOb:obligations.financialOb ,financialObTime: obligations.financialObTime,financialObStartDate: obligations.financialObStartDate,financialObEndDate: obligations.financialObEndDate, financialObAmount: obligations.financialObAmount});
                }
            });
        }
    };

    $scope.lists = ["Rent/Housing Costs", "Utilities", "Transportation", "Program Fees", "Probation/Parole Costs", "Court Costs/Fines", "Car Loan", "Childcare", "Personal Debts/Loans", "Other"];
    //Change total
    $scope.changeTotals = function () {
        if($scope.contributions.length){
            for(var i=0;i<$scope.contributions.length;i++){
                var tot=0;
                for(var j=0;j<$scope.obligations.length;j++){
                    if($scope.obligations[j].financialOb.toLowerCase() == $scope.contributions[i].expense.toLowerCase()){
                        tot += $scope.obligations[j].financialObAmount;
                        $scope.contributions[i].due = $filter('currencyFormat')(tot - $scope.contributions[i].amount);
                    }
                }
                if(!tot){
                    $scope.contributions[i].due = $filter('currencyFormat')(-$scope.contributions[i].amount);
                }
            }
        }
    }

    /*$scope.changeInBalance = function (objIndex, contIndex) {
        var objIndexCopy = objIndex;
        if (contIndex !== null) {
            for (var i = 0; i < $scope.obligations.length; i++) {
                if ($scope.obligations[i].financialOb === $scope.contributions[contIndex].expense) {
                    objIndexCopy =  i;
                    break;
                }
            }
        }
        var contAmount = 0;
        for (var i = 0; i < $scope.contributions.length; i++) {
            if ($scope.obligations[objIndexCopy].financialOb === $scope.contributions[i].expense) {
                contAmount += parseFloat($scope.contributions[i].amount);
            }
        }
        $scope.oblitotal = parseFloat(($scope.obligations[objIndexCopy].total || 0)) - parseFloat(contAmount);
        ($scope.obligations[objIndexCopy].totalobconamount) = ($scope.oblitotal).toFixed(2)
    }*/

    $scope.totalobconamount = function () {
        for (var i = 0; i < $scope.obligations.length; i++) {
            var sum = 0;
            for (var j = 0; j < $scope.contributions.length; j++) {
                if ($scope.obligations[i].financialOb === $scope.contributions[j].expense) {
                    sum +=parseFloat($scope.contributions[j].amount);
                }
            }
            $scope.obligations[i].balancedue = parseFloat($scope.obligations[i].total - sum ).toFixed(2)-0 || 0;
        }
    }
    $scope.obconamount = function () {
        for (var i = 0; i < $scope.obligations.length; i++) {
            $scope.obligations[i].balancedue = $scope.obligations[i].total
        }
    }


    //Add Obligations
    $scope.obligations = [];
    $scope.addObligations = function (obligation, innerForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (innerForm.$valid) {
            var len = $scope.obligations.length;
            var arrLength = (_.filter($scope.obligations, {
                'financialOb': obligation.financialOb,
                /*'financialObTime': obligation.financialObTime,
                'financialObAmount': obligation.financialObAmount*/
            })).length;
            var dupFieldCheck = (obligation.financialOb || obligation.financialObAmount);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.obligations.length - 1;
                $scope.obligations[lastItem] = ({financialOb: '', financialObAmount: ''});
                return false;
            } else if (len < 10) {
                $scope.obligations.push({financialOb: '', financialObAmount: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.calculateDateRange = function (form, startdate, enddate) {
        form.financialObEndDate.$setValidity('mismatch', false);
        if (startdate && enddate) {
            var date1 = $rootScope.stringToDateConversion(startdate);
            var date2 = $rootScope.stringToDateConversion(enddate);
            if (date1 <= date2) {
                var diffDays = parseInt((date2 - date1) / (1000 * 60 * 60 * 24));
                if (date1 <= date2) {
                    form.financialObEndDate.$setValidity('mismatch', true);
                } else {
                    form.financialObEndDate.$setValidity('mismatch', false);
                }
            }
        } else if(startdate){
            form.financialObEndDate.$setValidity('mismatch', true);
        }
    }

    // Find Duplicate Contributions
   /* $scope.duplicateContributions = function () {
        var dupStatus = true;
        _.forEach($scope.contributions, function (elem) {
            var arrLength = _.filter($scope.contributions, {
                'expense': elem.expense,
                'amount': elem.amount
            }).length;
            if (arrLength > 1) {
                alert('Duplicate values found in Contributions');
                dupStatus = false;
                return dupStatus;
            }
        });
        return dupStatus;
    };*/

    // Find Duplicate Obligations
    $scope.duplicateObligations = function () {
        var dupStatus = true;
        _.forEach($scope.obligations, function (elem) {
            var arrLength = _.filter($scope.obligations, {
                'financialOb': elem.financialOb,
                'financialObAmount': elem.financialObAmount
            }).length;
            if (arrLength > 1) {
                alert('Duplicate values found in Obligations');
                dupStatus = false;
                return dupStatus;
            }
        });
        return dupStatus;
    };

    // Find Duplicate Litigation
    $scope.duplicateLitigations = function () {
        var dupStatus = true;
        _.forEach($scope.litigations, function (elem) {
            var arrLength = _.filter($scope.litigations, {
                'courtDate': elem.courtDate,
                'location': elem.location
            }).length;
            if (arrLength > 1) {
                alert('Duplicate values found in Litigation');
                dupStatus = false;
                return dupStatus;
            }
        });
        return dupStatus;
    };
// Find Duplicate Dependents
    $scope.duplicateDependents = function () {
        var dupStatus = true;
        _.forEach($scope.dependents, function (elem) {
            var arrLength = _.filter($scope.dependents, {
                'dependentName': elem.dependentName,
                'dependentBirthdate': elem.dependentBirthdate
            }).length;
            if (arrLength > 1) {
                alert('Duplicate values found in Dependents');
                dupStatus = false;
                return dupStatus;
            }
        });
        return dupStatus;
    };
    // Find Duplicate Medical Insurance
    $scope.duplicateMedicalInsurance = function () {
        var dupStatus = true;
        _.forEach($scope.medicalInsurance, function (choice) {
            var arrLength = (_.filter($scope.medicalInsurance, {
                'policyNumber': choice.policyNumber,
                'insuranceCarrier': choice.insuranceCarrier,
                'specifyInsuranceCarrierOther': choice.specifyInsuranceCarrierOther
            })).length;
            if (arrLength > 1) {
                alert('Duplicate values found in Medical Insurance');
                dupStatus = false;
                return dupStatus;
            }
        });
        return dupStatus;
    };
    // Find Duplicate Monthly Income
    $scope.duplicateMonthlyIncome = function () {
        var dupStatus = true;
        _.forEach($scope.incomes, function (income) {
            var arrLength = (_.filter($scope.incomes, {
                'monthlyIncome': income.monthlyIncome,
                'currentIncome': income.currentIncome,
                'currentIncomeOther': income.currentIncomeOther
            })).length;
            if (arrLength > 1) {
                alert('Duplicate values found in Monthly Income');
                dupStatus = false;
                return dupStatus;
            }
        });
        return dupStatus;
    };

    //remove contribution
    $scope.removeContributions = function (index) {
        $scope.contributionByIndex = $scope.contributions[index];
        for (var i = 0; i < $scope.obligations.length; i++) {
            if ($scope.obligations[i].financialOb === $scope.contributionByIndex.expense) {
                $scope.obligations[i].balancedue = parseFloat(($scope.obligations[i].balancedue)) + parseFloat($scope.contributionByIndex.amount);
            }
        }
        $scope.contributions.splice(index, 1);
        if (_.isEmpty($scope.contributions)) {
            $scope.contributions = [{
                expense: "",
                contributionObTime: "",
                objamount: "",
                amount: "",
                paidDate: "",
                due: 0
            }];
        }
        // $scope.changeTotals();
        $scope.checkObligation();
       /* $scope.changeInBalance($scope.contributionByIndex);*/
    };

    $scope.changeObligation = function (obl, index){
        if(obl){
            var hasReference = false;
            for (var i = 0; i < $scope.contributions.length; i++) {
                if ($scope.contributions[i].expense === obl) {
                    hasReference = true;
                    break;
                }
            }
            if (hasReference) {
                alert('Unable to change');
                $scope.obligations[index].financialOb = obl;
            }
        }
    }

    //remove Obligation
    $scope.removeObligations = function (index) {
        var obl = $scope.obligations[index];
        var count = 0;
        for (var j = 0; j < $scope.obligations.length; j++) {
            if($scope.obligations[j].financialOb===obl.financialOb){
                count++;
            }
        }
            var hasReference = false;
            for (var i = 0; i < $scope.contributions.length; i++) {
                if ($scope.contributions[i].expense === obl.financialOb && $scope.contributions[i].expense) {
                    hasReference = true;
                    break;
                }
            }
            if (hasReference && count<=1) {
                $scope.obligations.financialOb = '';
                toaster.pop({
                    type: 'warning',
                    body: 'Unable to delete this Obligation.',
                    showCloseButton: true,
                    timeout: 3000
                });
            } else {
                $scope.obligations.splice(index, 1);
                $scope.sampleObligation =  [];
                _.forEach($scope.obligations, function (obligations) {
                    if(obligations.financialOb){
                        $scope.sampleObligation.push({financialOb:obligations.financialOb ,financialObTime: obligations.financialObTime,financialObStartDate: obligations.financialObStartDate,financialObEndDate: obligations.financialObEndDate, financialObAmount: obligations.financialObAmount});
                    }
                });
                if ($scope.obligations.length === 0) {
                    $scope.obligations.push({
                        financialOb: "",
                        financialObTime: "",
                        financialObStartDate: "",
                        financialObEndDate: "",
                        financialObAmount: ""
                    });
                }
            }
       /* $scope.changeTotals();
        $scope.totalobconamount();*/
    };

    $scope.setFlag = function (id) {
        var redFlag = id.substring(25, 30);
        var message = "Are you sure you want to remove the flag?"
        var msg = "Flag removed for"
        if (redFlag.indexOf('true') > -1) {
            message = "Are you sure you want to raise a flag?";
            msg = "Flag raised against";
        }
        ConfirmOnDelete.confirm(message, function (data) {
            if (data) {
                $http.put('/participants/redflag/' + id).then(function (res) {
                    if (res.data) {
                        toaster.pop({
                            type: 'success',
                            body: msg + " " + res.data.firstname + " " + res.data.lastname,
                            showCloseButton: true,
                            timeout: 3000
                        });
                    }
                    $state.transitionTo($state.current, $stateParams, {
                        reload: true,
                        inherit: false,
                        notify: true
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Something went wrong!',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    }

    $scope.participantedit = {};
    $scope.participanteditPhoto = {};
    $scope.participantedit.gangaffiliation='';

    $scope.partTranferRegion = {};
    $scope.partTranferRegions = [];
    $scope.transferRegionEdit = false;
    $scope.transferRegionView = false;
    //get participant details by id
    $scope.getParticipantByID = function (id) {
        $scope.matchClientID();
        $rootScope.editparticipant=true;
        $scope.isCollapsedtransferRegion = true;
        $scope.isCollapsed = true;
        $scope.isCollapsedDemo = true;
        $scope.isCollapsedDep = true;
        $scope.isCollapsedLegal = true;
        $scope.isCollapsedSupervisor = true;
        $scope.showAttachment = false;
        $scope.contributionadd=true;
        $scope.participanteditPhoto = {};
        $rootScope.viewparticipant=false;
        $http.get('/participants/' + id).then(function (resp) {
            if (!_.isEmpty(resp.data)){
                if (resp.data.serviceRegions.length ==$scope.setRegions.length) {
                    if($scope.regions[0]._id == "All"){
                        $scope.regions.splice(0, 1);
                    }
                    $scope.regions = [];
                    $scope.regions = $scope.actualRegions;
                    if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                        $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                    }
                } else {
                    $scope.regions = [];
                    $scope.regions = $scope.actualRegions;
                    if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                        $scope.regions.pop();
                    }
                    if($scope.regions[0]._id !== "All") {
                        $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
                    }
                }
            }
            $scope.participantedit = resp.data;
            $rootScope.participantID = resp.data._id;
            $rootScope.photo = resp.data.photo || '';
            $scope.transferRegion=$scope.participantedit.transferRegion;
            $scope.checkInsuranceCarrier($scope.participantedit.insuranceCarrier);
            $scope.checkRequiredAssistanceEdit($scope.participantedit.requiredAssistance);

            $scope.participantedit.birthdate = $filter('dateFormat')($scope.participantedit.birthdate);
            $scope.participantedit.age = $filter('age')($scope.participantedit.birthdate);
            $scope.participantedit.admitDate = $filter('dateFormat')($scope.participantedit.admitDate);
            $scope.participantedit.dischargeDate = $filter('dateFormat')($scope.participantedit.dischargeDate);
            $scope.participantedit.nrcdate = $filter('dateFormat')($scope.participantedit.nrcdate);

            $scope.phoneNums = ($scope.participantedit.phone && $scope.participantedit.phone.length > 0) ? $scope.participantedit.phone : [{
                phoneNum: '',
                phoneType: ''
            }];
            $scope.supervisors = ($scope.participantedit.supervisors && $scope.participantedit.supervisors.length > 0) ? $scope.participantedit.supervisors : [{
                typeWhere: '',
                supervisorID: null,
                officerName: '',
                officerNumber:'',
                cellNumber:'',
                email:''
            }];
            $scope.getTransferRegions();
            if (_.isEmpty($scope.participantedit.dependents)) {
                $scope.dependents = [{name: '', birthdate: ''}];
            } else {
                $scope.dependents = $scope.participantedit.dependents;
                _.forEach($scope.dependents, function (dependent) {
                    dependent.dependentBirthdate = $filter('dateFormat')(dependent.dependentBirthdate);
                    if (_.isEmpty(dependent.litigations)) {
                        $scope.litigations = [{courtDate: '', location: ''}];
                    } else {
                        $scope.litigations = dependent.litigations;
                        _.forEach($scope.litigations, function (litigation) {
                            litigation.courtDate = $filter('dateFormat')(litigation.courtDate);
                        })
                    }
                })
            }
            if (_.isEmpty($scope.participantedit.obligations)) {
                $scope.obligations = [{financialOb: "",financialObTime: "",financialObStartDate: "",financialObEndDate: "", financialObAmount: ""}];
            }else {
                $scope.obligations = $scope.participantedit.obligations;
                _.forEach($scope.obligations, function (obligations) {
                    obligations.financialObStartDate = $filter('dateFormat')(obligations.financialObStartDate);
                    obligations.financialObEndDate = $filter('dateFormat')(obligations.financialObEndDate);
                })
                $scope.sampleObligation=$scope.participantedit.obligations;
            }
           /* if($scope.obligations.length){
                $scope.contributions=$scope.participantedit.contributions;
                for(var i=0;i<$scope.obligations.length;i++) {
                    $scope.obligations[i].total = $scope.obligations[i].financialObAmount;
                    for (var j = 0; j < $scope.contributions.length; j++) {
                        if ($scope.contributions[j].expense === $scope.obligations[i].financialOb) {
                            $scope.contributions[j].contributionObTime=$scope.obligations[i].financialObTime;
                            $scope.contributions[j].objamount = $scope.obligations[i].financialObAmount;
                        }
                    }
                }
            }*/
            if (_.isEmpty($scope.participantedit.contributions)) {
                $scope.contributions = [{expense: "",contributionObTime:"", objamount:"",amount: "",paidDate:""}];
            }else {
                $scope.contributions = $scope.participantedit.contributions;
                _.forEach($scope.contributions, function (contributions) {
                    contributions.paidDate = $filter('dateFormat')(contributions.paidDate);
                })
            }


            //check contributions
            $scope.contributions = $scope.participantedit.contributions || [];
            $scope.medicalInsurance = $scope.participantedit.medicalInsurance || [];
            $scope.obligations = $scope.participantedit.obligations || [];
            $scope.incomes = $scope.participantedit.incomes || [];
            $scope.firstname = $scope.participantedit.firstname || [];  // Demographical
            $scope.lastname = $scope.participantedit.lastname || [];
            $scope.birthdate = $scope.participantedit.birthdate || [];
            $scope.gender = $scope.participantedit.gender || [];
            $scope.race = $scope.participantedit.race || [];
            $scope.maritalstatus = $scope.participantedit.maritalStatus || [];
            $scope.nativeLang = $scope.participantedit.nativeLang || [];
            $scope.veteran = $scope.participantedit.veteran || [];
            $scope.hasDependents = $scope.participantedit.hasDependents || [];  // Dependents
            $scope.participantedit.country =  $scope.participantedit.country || "";

            if(!_.isEmpty($scope.contributions) || !_.isEmpty($scope.obligations) || !_.isEmpty($scope.medicalInsurance) || !_.isEmpty($scope.incomes)){
                $scope.changeTotals();
                $scope.totalobconamount();
                $scope.isCollapsed = false;
            }

            if(!_.isEmpty($scope.firstname) || !_.isEmpty($scope.lastname) || !_.isEmpty($scope.birthdate) || !_.isEmpty($scope.gender) || !_.isEmpty($scope.race) || !_.isEmpty($scope.maritalStatus) || !_.isEmpty($scope.nativeLang)|| !_.isEmpty($scope.veteran)){
                $scope.isCollapsedDemo = false;
            }

            if($scope.hasDependents == true || $scope.participantedit.hasActiveMedicalInsurance == true || $scope.participantedit.isQualifyDC == true || $scope.participantedit.haveCurrentIncome == 'Yes' || $scope.participantedit.haveFinancialOb == true || $scope.participantedit.hasContributions == true || $scope.participantedit.eligibleFS == true){
                $scope.isCollapsedDep = false;
            }

            if(!_.isEmpty($scope.transferRegion[0].fromRegion)) {
                $scope.isCollapsedtransferRegion = false;
            }

            if(!_.isEmpty($scope.participantedit.currentLegalStatus) || $scope.participantedit.underSupervision == true){
                $scope.isCollapsedLegal = false;
            }
            if($scope.participantedit.supervisors && $scope.participantedit.supervisors.length >= 1) {
                $scope.isCollapsedSupervisor = false;
            }
            //get participant photo
            if ($scope.participantedit.photo) {
                $http.get('/participants/photo/' + $scope.participantedit.photo).then(function (resp) {
                    $scope.participanteditPhoto.photo = resp.data.photo;
                    $scope.participantedit.photo = null;
                    $state.go("participants.edit_participant");
                }, function (err) {

                });
            } else {
                $scope.participanteditPhoto = {};
                $state.go("participants.edit_participant");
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

    $scope.changePhoto = function (val) {
        $scope.photoChanged = true;
        $scope.rmPhoto = false;
    }
    $scope.removePhoto = function () {
        $scope.photoChanged = false;
        $scope.participantedit.photo = null;
    };

    $scope.rmPhoto = false;
    $scope.deletePhoto = $rootScope.photo;
    $scope.photoDelete = function (id) {
        $scope.photoChanged = $scope.participantedit.rmPhoto;
        $scope.deletePhoto = $rootScope.photo;
        $scope.rmPhoto = $scope.participantedit.rmPhoto;
    };

    $scope.updateParticipant = function (editParticipantForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (editParticipantForm.$valid && $scope.duplicateLitigations() && $scope.duplicateDependents() && $scope.duplicateMedicalInsurance() && $scope.duplicateObligations() && $scope.duplicateMonthlyIncome()) {
            if ($scope.phoneNums[0].phoneNum) {
                $scope.participantedit.phone = $scope.phoneNums;
            }
            let tempSupervisor =[];
            _.forEach($scope.supervisors, function (supervisor, index) {
                if (supervisor.supervisorID != null || supervisor.typeWhere != '' || supervisor.officerName != '' || supervisor.officerNumber != '' || supervisor.cellNumber != ''
                    || supervisor.email != '') {
                    tempSupervisor.push(supervisor);
                }
            })
            $scope.participantedit.supervisors = tempSupervisor;
            $scope.participantedit.medicalInsurance = $scope.medicalInsurance;
            $scope.participantedit.incomes = $scope.incomes;
            $scope.participantedit.obligations = $scope.obligations;
            $scope.participantedit.dependents = $scope.dependents;
            $scope.participantedit.contributions = $scope.contributions;
            $scope.participanteditPhoto.photo = $scope.participantedit.photo;
            $http.put('/participants', $scope.participantedit).then(function (res) {
                if (res.data.message == 'success') {
                    $scope.participanteditPhoto.participantID = res.data.participantID;
                    if ($scope.photoChanged) {
                        Upload.upload({
                            url: '/' + res.data.participantID + '/participants/' + $scope.deletePhoto + '/' + $scope.rmPhoto,
                            method: 'PUT',
                            headers: {'Content-Type': 'multipart/form-data'},
                            data: $scope.participanteditPhoto
                        }).then(function (resp) {

                        }, function (err) {

                        });
                    } else {

                    }
                    $scope.participanteditPhoto = {};
                    toaster.pop({
                        type: 'success',
                        body: 'Client updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    if (res.data.sameRegion) {
                        $state.go("participants.participant_addresses", {participantID: res.data.participantID});
                    } else {
                        $state.go("participants.view_participants");
                    }
                } else if (res.data.message == 'Already exists') {
                    toaster.pop({
                        type: 'warning',
                        body: 'Participant already exists with same First Name, Middle Name, Last Name and Birth Date.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                }else if (res.data.message == 'Already state federal exists' || res.data.message == 'Already client ID exists') {
                    if (res.data.message == 'Already state federal exists') {
                        toaster.pop({
                            type: 'warning',
                            body: 'Client already exists with same State/Federal ID Number.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    } else {
                        toaster.pop({
                            type: 'warning',
                            body: 'Client already exists with same Client ID Number.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    }
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Client update failed',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $rootScope.backPage = function () {

        if ($rootScope.currentUser.user.roles.indexOf('demographic_info.write') >= 0 && $rootScope.editparticipant==true) {
            return true;
        } else {
            return false;
        }
    };

    //participant sub module next and back button changes
    $rootScope.nextPage = function (pages) {
        _.some(pages, function (page) {
            if ($rootScope.currentUser.user.roles.indexOf(page) >= 0) {

                if ((page == 'residential_info.write') || (page == 'residential_info.read')) {
                    $state.go("participants.participant_addresses", {participantID: $rootScope.participantID});
                    return true;
                }

                if ((page == 'education.write') || (page == 'education.read')) {
                    $state.go("participants.participant_education", {participantID: $rootScope.participantID});
                    return true;
                }

                if ((page == 'employment.write') || (page == 'employment.read')) {
                    $state.go("participants.participant_employment", {participantID: $rootScope.participantID});
                    return true;
                }

                if ((page == 'medical_mental_health.write') || (page == 'medical_mental_health.read')) {
                    $state.go("participants.participant_health", {participantID: $rootScope.participantID});
                    return true;
                }

                if ((page == 'criminal_justice.write') || (page == 'criminal_justice.read')) {
                    $state.go("participants.participant_criminaljustice", {participantID: $rootScope.participantID});
                    return true;
                }

                if ((page == 'prerelease_contact.write') || (page == 'prerelease_contact.read')) {
                    $state.go("participants.participant_prerelease", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'new_participant.write') || (page == 'new_participant.read')) {
                    $state.go("participants.new_participant_demographics", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'emp_edu_public_assistance.write') || (page == 'emp_edu_public_assistance.read')) {
                    $state.go("participants.participant_emp_edu_public_assistance", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'WIOA_criminal_justice.write') || (page == 'WIOA_criminal_justice.read')) {
                    $state.go("participants.participant_wioa_criminaljustice", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'core_services.write') || (page == 'core_services.read')) {
                    $state.go("participants.participant_core_services", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'training_services.write') || (page == 'training_services.read')) {
                    $state.go("participants.participant_training_services", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'emp_edu_credentials.write') || (page == 'emp_edu_credentials.read')) {
                    $state.go("participants.participant_emp_edu_credentials", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'outcome_exit.write') || (page == 'outcome_exit.read')) {
                    $state.go("participants.participant_outcomexit", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'followup.write') || (page == 'followup.read')) {
                    $state.go("participants.partcipant_followup", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'part_assessments.write') || (page == 'part_assessments.read')) {
                    $state.go("participants.participant_customassessment", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'part_cbi_program.write') || (page == 'part_cbi_program.read')) {
                    $state.go("participants.participant_cbiprogram", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'part_liteyouth.write') || (page == 'part_liteyouth.read')) {
                    $state.go("participants.participant_liteyouth", {participantID: $rootScope.participantID});
                    return true;
                }
                if ((page == 'notes.write') || (page == 'notes.read')) {
                    $state.go("participants.participant_notes", {participantID: $rootScope.participantID});
                    return true;
                }
            }
        });
    }

    $scope.resetParticipantForm = function () {
      $rootScope.editparticipant=true;
        $scope.participant = {};
        $scope.participantPhoto = {};
        $scope.obligations=[];
        $scope.contributions=[];
        if (!_.isEmpty($scope.regions)) {
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                $scope.regions.pop();
            }
            if($scope.regions[0]._id !== "All"){
                $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            $scope.regions = [];
        }
    };


    $scope.getAllRegionUsers = function () {
        $http.get('/admin/rolesAndUsers').then(function (res) {
            $scope.rolesAndUsers = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data,
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    //To view participant by participantID
    $scope.participantview = {};
    $scope.participantview.dependents = [];
    $scope.participantview.medicalInsurance = [];
    $scope.participantview.incomes = [];
    $scope.participantview.obligations = [];
    $scope.participantview.contributions = [];
    $scope.participantviewPhoto = {};
    $scope.participantview.gangaffiliation = '';

    $scope.viewParticipant = function (id) {
        $http.get('/participants/info/' + id).then(function (response) {
            $rootScope.editparticipant=false;
            $rootScope.viewparticipant=true;
            $scope.participantview = response.data;
            $rootScope.participantID = response.data._id;
            /*$scope.participantview.birthdate = $filter('dateFormat')($scope.participantview.birthdate);*/
            $scope.participantview.admitDate = $filter('dateFormat')($scope.participantview.admitDate);
             $scope.participantview.age = $filter('age')($scope.participantview.birthdate);
            $scope.participantview.dischargeDate = $filter('dateFormat')($scope.participantview.dischargeDate);
            if (_.isEmpty($scope.participantview.dependents)) {
                $scope.dependents = [{name: '', birthdate: ''}];
            } else {
                $scope.dependents = $scope.participantview.dependents;
                _.forEach($scope.dependents, function (dependent) {
                    dependent.dependentBirthdate = $filter('dateFormat')(dependent.dependentBirthdate);
                    if (_.isEmpty(dependent.litigations)) {
                        $scope.litigations = [{courtDate: '', location: ''}];
                    } else {
                        $scope.litigations = dependent.litigations;
                        _.forEach($scope.litigations, function (litigation) {
                            litigation.courtDate = $filter('dateFormat')(litigation.courtDate);
                        })
                    }
                })
            }

            $scope.contributions = [];
            $scope.contributions = $scope.participantview.contributions;
            $scope.medicalInsurance = [];
            $scope.medicalInsurance = $scope.participantview.medicalInsurance;
            $scope.incomes = [];
            $scope.incomes = $scope.participantview.incomes;
            $scope.obligations = [];
            $scope.obligations = $scope.participantview.obligations;
            $scope.supervisors = $scope.participantview.supervisors;

            if ($scope.participantview.photo) {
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
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Something went wrong. Not able to retrive client information',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.getTransferRegions = function () {
        $http.get('/participants/transfersRegion/'+ $rootScope.participantID).then(function (res) {
            $scope.partTranferRegions=res.data;
        });
    }

    $scope.addTransferRegion = function (form,editParticipantForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.partTranferRegion.fromRegion !== $scope.partTranferRegion.toRegion) {
                $http.post($rootScope.participantID + '/participants/transferRegion', $scope.partTranferRegion).then(function (res) {
                    if (res.data.message == 'success') {
                        $scope.partTranferRegion = {};
                        $scope.transferRegionEdit = false;
                        $scope.transferRegionView = false;
                        $scope.getTransferRegions();
                        editParticipantForm.$setPristine();
                        $scope.$broadcast('show-errors-reset');
                        toaster.pop({
                            type: 'success',
                            body: 'Transfer Region added successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.cancelTransferRegion();
                    }
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data.message || 'Error occurred during transfer region insertion',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'From Region  and To Region are Same.',
                    showCloseButton: true,
                    timeout: 2000
                });

            }
        }
    }

    $scope.getTransferRegionID = function (id,mode) {
        $http.get('/participants/transferRegion/' + id).then(function(res){
            $scope.partTranferRegion = res.data.transferRegion[0];
            if($scope.partTranferRegion.transferDate){
                $scope.partTranferRegion.transferDate = $filter('dateFormat')($scope.partTranferRegion.transferDate);
            }
            if(mode=='edit') {
                $scope.transferRegionEdit = true;
            } else {
                $scope.regionView=true;
                $scope.transferRegionView = true;
            }
        });
    };

    $scope.updateTransferRegion = function (form,editParticipantForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
                if ($scope.partTranferRegion.fromRegion !== $scope.partTranferRegion.toRegion) {
                    $http.put('/participants/transferRegion/' + $scope.partTranferRegion._id, $scope.partTranferRegion).then(function (res) {
                        $scope.partTranferRegion = {};
                        $scope.getTransferRegions();
                        $scope.transferRegionEdit = false;
                        editParticipantForm.$setPristine();
                        $scope.$broadcast('show-errors-reset');
                        toaster.pop({
                            type: 'success',
                            body: 'Transfer Region updated successfully.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.cancelTransferRegion();
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Error occurred during Transfer Region updation',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                } else {
                    toaster.pop({
                        type: 'error',
                        body: 'From Region  and To Region are Same.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
        }
    }

    $scope.deleteTransferRegion = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this region?", function (data) {
            if (data) {
                $http.delete('/participants/transfersRegion/' + id).then(function(res){
                    $scope.getTransferRegions();
                    $scope.transferRegionEdit = false;
                    $scope.transferRegionView=false;
                    toaster.pop({
                        type: 'success',
                        body: 'Transfer Region deleted successfully.',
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

    //cancel upload demographic document
    $scope.cancelTransferRegion = function () {
        $scope.transferRegionEdit = false;
        $scope.transferRegionView=false;
        $scope.regionView=false;
        $scope.partTranferRegion = {};
        $scope.$broadcast('show-errors-reset');
    }


    $scope.dtOptionsTrRegion = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
       .withButtons([])
        .withOption('search',{
            smart: false
        }).withOption('order', [0, 'desc']);

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];
    //upload participant's demographic documents
    $scope.demogDoc = {};
    $scope.uploadDemogDocument = function (form, participantEditForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            Upload.upload({
                url: $rootScope.participantID + '/participants/document/demographic',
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
    $scope.cancelDemogDocUpload = function () {
        $scope.demogDoc = {};
        $scope.showAttachment = !$scope.showAttachment;
        $scope.$broadcast('show-errors-reset');
    }

    //used to get participant's demographic documents
    $scope.demogDocs = [];
    $scope.getDemogDocs = function () {
        // $scope.showAttachment = true;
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
    };

   /* $scope.assignRegionOfParticipant = function() {
        if ($rootScope.currentUser.user.choosedRegion != 'All') {
            $scope.participant.region = $rootScope.currentUser.user.choosedRegion;
            /!*$scope.regionDisabled = true;*!/
            $scope.regionDisabled = false;
        }
        else {
            $scope.rolesAndUsers = [];
            $scope.regionDisabled = false;
        }
        if($scope.participant.region || $scope.participantedit.region) {
            $scope.participant.assignedTo = '';
            /!*$scope.participantedit.assignedTo = '';
            $scope.rolesAndUsers = [];*!/
            $scope.regionField = $scope.participantedit.region ? $scope.participantedit.region : $scope.participant.region;
            $http.get('/admin/rolesAndUsers/' + $scope.regionField).then(function (res) {
                $scope.rolesAndUsers = res.data;
            }, function (err) {
                if (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.data,
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            });
        }else{
            $scope.participant.assignedTo = '';
            /!*$scope.participantedit.assignedTo = '';
            $scope.rolesAndUsers = [];*!/
        }
    }*/

    $scope.getRegionByreferrals = function (referralID, type) {
        if (referralID) {
            $scope.referralRegion = _.find($scope.referralSources, {_id: referralID});
            if (type === 'add') {
                $scope.participant.region = $scope.referralRegion.regionID;
            } else if (type === 'edit') {
                $scope.participantedit.region = $scope.referralRegion.regionID;
            } else {
                $scope.participant.region = '';
                $scope.participantedit.region = '';
            }
            $scope.assignRegionOfParticipant();
        }
    }

    $scope.calculateTotal = function (index) {
        let amount = $scope.obligations[index].financialObAmount || 0;
        if ($scope.obligations[index].financialObTime && $scope.obligations[index].financialObStartDate &&
            $scope.obligations[index].financialObAmount) {
            if (amount) {
                let startDate = $rootScope.stringToDateConversion($scope.obligations[index].financialObStartDate);
                let endDate = $scope.obligations[index].financialObEndDate ? $rootScope.stringToDateConversion($scope.obligations[index].financialObEndDate) : new Date();
                let currentDate = new Date();
                let totalDue = 0;
                if (endDate > currentDate) {
                    endDate = currentDate;
                }
                if ($scope.obligations[index].financialObTime === "Monthly") {
                    totalDue = (endDate.getMonth() - startDate.getMonth()) +
                        (12 * (endDate.getFullYear() - startDate.getFullYear()))

                } else {
                    let diff = (endDate.getTime() - startDate.getTime()) / 1000;
                    diff /= (60 * 60 * 24 * 7);
                    if ($scope.obligations[index].financialObTime === "Biweekly") {
                        diff /= 2;
                    }
                    totalDue = Math.abs(Math.round(diff));
                }
                $scope.obligations[index].total = parseFloat(amount * (totalDue || 1)).toFixed(2);
            } else {
                $scope.obligations[index].total = 0;
            }
            $scope.totalobconamount();
        } else {
            $scope.obligations[index].total = amount;
        }
    }

    $scope.getServiceParticipantsList = function () {
        ParticipantService.getActiveServiceParticipants().then(function (res) {
            $scope.serviceparticipants = res.data;
        }, function (err) {
            toaster.pop({
                type: err.data.status || 'error',
                body: err.data.message || 'Something went wrong while loading client list!',
                showCloseButton: true,
                timeout: 5000
            });
        });
    };
    $scope.getServiceParticipantsList();

    $scope.mcform = {};

    $scope.formSubmitted = false;

    $scope.submitMSForm = function(form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.formSubmitted = true;
            $scope.getFormUrl();
            $scope.mcform = {};
            $scope.formUrl = '';
            $scope.formUrlGenerated = false;
            form.$setPristine();
            $scope.$broadcast('show-errors-reset');
            // You could also call getFormUrl() here directly to ensure it generates the URL properly
        } else {
            $scope.formSubmitted = false;
        }
    };

    $scope.getFormUrl = function () {
        if ($scope.formUrlGenerated) return $scope.formUrl;

        let clientName = $scope.mcform.participantID.firstname + " " + $scope.mcform.participantID.lastname;
        let participantIDNumber = $scope.mcform.participantID.state_federal;
        let baseUrl = "https://forms.office.com/Pages/ResponsePage.aspx";

        const userFormMap = {
            "bsaswnb_advocates@cjinstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUMlEzUDBDMENDRk82VFJUTzRRS1U1TzJERiQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUNjRKNzk5RU5DWTg2MUw1MVdHSDNNSjdGUCQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "BSASWNB_NSUFFOLK@cjinstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NURDZQUElWMFZWNFBMNTlaOEZQWVhCRzBGSiQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUMFBJMUNQRU9QU1ZPU0RXUjBXMlJEQlIwRiQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "BSASWNB_GLLH@cjinstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUQlk3RzA3NlVETzZMVkxCTEJETlkyRE1NTCQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUNzhRWDdDOTVESk5LVFhLWVFVNVNKQTM5RSQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "bsaswnb_NNCC@cjinstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUQkdMMkRLSlBUMURFTTBTMTlPMEZQTTFSWCQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUNUUxQ1hRVDM2SEtDRUdBWFJKMzc3OEgxWCQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "BSASWNB_NEWBEGIN@cjinstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUNzBVR0FXMFA5OU1LNFpGV1hTMUFDVDdRSiQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUQ0g1MEFINElaNzM0T0cwM1VUVDROUDFCOSQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "BSASEVAL_CE@CJInstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUOVFHVEw2SENaN1pET0JSVkg2Q1I3TkxGSSQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUNkJWMkhWWVlVSzhRWUxJWkpBRVI5NE4yQiQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "BSASEVAL_GLL@CJInstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUNDkxWEk0UEZZTEowQkZEQ0Q0V1laWlE1WSQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NURUdCTFRFNDNKN0NTOFgzMjZCUTk3TUUwQiQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            },
            "BSASEVAL_NNCC@CJInstitute.org": {
                Intake: {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUOFlYVlcwNjJDTUlTUEM0QTY4NUhEUlpFWSQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                },
                "6-months": {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUQVRERkRITVhFRUQ3V1lUTU40RU9ENVZFNSQlQCN0PWcu",
                    Name: "rd1b968fd5cac4ea8a735ba88a34fda06",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                }
            }
        };

        let currentUserEmail = $rootScope.user.username?.trim();
        let userForms = Object.keys(userFormMap).find(
            key => key.toLowerCase() === currentUserEmail?.toLowerCase()
        );
        userForms = userFormMap[userForms];
        let formConfig;

        if (!userForms) {
            if($scope.mcform.formType == 'Intake'){
                formConfig = {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NUMjA3RzROWEVKR01IOFdHOVkwR1hDWktKRiQlQCN0PWcu", // Replace with actual form ID
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                };
            } else{
                formConfig = {
                    formId: "3YOJkde170qMbWC15fr3lA9pz5ZlHLNLpxSJkWiIg-NURFRTWUFQTThGUDlLS1lYU1NGRjNUNktURCQlQCN0PWcu",
                    Name: "r470296f999d746db8285e47972bde42b",
                    participantID: "r718adc49e17d418fbbdd792f47019f28"
                };
            }
        } else {
            // mapped config
            formConfig = userForms[$scope.mcform.formType];
        }

        // formConfig = userForms[$scope.mcform.formType];
        let prefilledUrl = `${baseUrl}?id=${formConfig.formId}` +
            `&${formConfig.Name}=${encodeURIComponent(clientName)}` +
            `&${formConfig.participantID}=${encodeURIComponent(participantIDNumber ? participantIDNumber : '')}`;

        $scope.formUrl = prefilledUrl;
        $scope.formUrlGenerated = true;

        var popup_window = $window.open(prefilledUrl);

        if (!popup_window) {
            toaster.pop({
                type: 'error',
                body: 'Pop-up Blocker is enabled!',
                showCloseButton: true,
                timeout: 5000
            });
        }

        return prefilledUrl;
    };

    $scope.resetForm = function (){
        $scope.mcform = {};
    }

    /*****************************************************************Participant Demographic End************************************************************************/
}

angular
    .module('reentry')
    .controller('participantCtrl', participantCtrl);

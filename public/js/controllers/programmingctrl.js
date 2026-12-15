function programmingCtrl($rootScope, $state, $stateParams, $scope, $compile, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, $http, $filter, toaster, LookupService, $modal, ConfirmOnDelete,ParticipantService,Upload, $controller, ExportService) {

    $controller('documentCtrl', {$scope: $scope});
    $scope.initiative = {};
    $scope.initiative.ASAMLevels = [];
    $scope.initiatives = {};
    $scope.initiativeedit = {};
    $scope.initiativeedit.ASAMLevels = [];
    $scope.participants = []; //active participants only
    $scope.allParticipants = [];
    $scope.serviceAllParticipants = [];
    $scope.multipleParticipants = [];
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
    $scope.assign = {};
    $scope.rolesAndUsers=[];


    $scope.adhocServices = {};
    $scope.serviceRegions = [];
    $scope.actualserviceRegions = [];
    $scope.setserviceRegions = [];
    $scope.rolesAndUsers = [];

    $scope.getAllUsers = function () {
        $http.get('/admin/userroles').success(function (res) {
            $scope.rolesAndUsers = res;
        });
    }
    $scope.getAllUsers();

    $scope.userTypes = [];
    $scope.getAllUserType = function () {
        $http.get('/admin/userType').success(function (res) {
            $scope.userTypes = res;
        });
    };
    $scope.getAllUserType();

    LookupService.getRegions().then(function(res){
        if(!_.isEmpty(res.data)){
            _.forEach(res.data, function (regions) {
                $scope.setserviceRegions.push(regions._id);
                $scope.actualserviceRegions.push(regions);
            })
            $scope.serviceRegions = res.data;
            $scope.serviceRegions.unshift({_id: "All", regionDesc: "All Regions"});
        }else{
            $scope.serviceRegions = [];
        }
    });

    $scope.selectAll = function (mode) {
        var participant=[];
        if (mode == "add") {
            participant = $scope.adhocServices.serviceRegions ? $scope.adhocServices.serviceRegions : [];
        } else if (mode == "edit") {
            participant = $scope.editAdhocServiceedit.serviceRegions ? $scope.editAdhocServiceedit.serviceRegions : [];
        }
        if (participant.indexOf("All") >= 0) {
            participant = [];
            $scope.serviceRegions.splice(0, 1);
            $scope.serviceRegions = [];
            $scope.serviceRegions = $scope.actualserviceRegions;
            if ($scope.serviceRegions[$scope.serviceRegions.length - 1]._id !== "Remove All") {
                $scope.serviceRegions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
            }
            participant = $scope.setserviceRegions;
        } else if (participant.indexOf("Remove All") >= 0) {
            participant = [];
            $scope.serviceRegions = [];
            $scope.serviceRegions = $scope.actualserviceRegions;
            if ($scope.serviceRegions[$scope.serviceRegions.length - 1]._id == "Remove All") {
                $scope.serviceRegions.pop();
            }
            if($scope.serviceRegions[0]._id !== "All"){
                $scope.serviceRegions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            if (participant.length == $scope.setserviceRegions.length) {
                $scope.serviceRegions.splice(0, 1);
                $scope.serviceRegions = [];
                $scope.serviceRegions = $scope.actualserviceRegions;
                if ($scope.serviceRegions[$scope.serviceRegions.length - 1]._id !== "Remove All") {
                    $scope.serviceRegions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                }
            } else {
                $scope.serviceRegions = [];
                $scope.serviceRegions = $scope.actualserviceRegions;
                if ($scope.serviceRegions[$scope.serviceRegions.length - 1]._id == "Remove All") {
                    $scope.serviceRegions.pop();
                }
                if($scope.serviceRegions[0]._id !== "All"){
                    $scope.serviceRegions.unshift({_id: "All", regionDesc: "All Regions"});
                }
            }
        }
        if (mode == "add") {
            $scope.adhocServices.serviceRegions = participant;
        } else  {
            $scope.editAdhocServiceedit.serviceRegions = participant;
        }
    }


    $scope.task = {};
    $scope.taskEdit = false;
    $scope.taskView = false;
    $scope.tasks=[];
    $scope.viewTask=false;
    var vm = this;
    vm.edit = $scope.editAttendance;
    vm.dtInstance = {};

    vm.dtColumns = [
        DTColumnBuilder.newColumn('firstname').withTitle('First Name').withOption('name', 'firstname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('lastname').withTitle('Last Name').withOption('name', 'lastname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativename').withTitle('Initiative').withOption('name', 'initiativename').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('suppliers').withTitle('Partner').withOption('name', 'suppliers').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('name', 'track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('name', 'region').withOption('defaultContent', ' '),
        // DTColumnBuilder.newColumn('course').withTitle('Course Title').withOption('name', 'course').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('startDate').withTitle('Start Date').withOption('name', 'startDate').withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn('endDate').withTitle('End Date').withOption('name', 'endDate').withOption('defaultContent', '  '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('name', 'status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('recordedBy').withTitle('Recorded By').withOption('name', 'status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').withOption('width', '160px').notSortable().renderWith(function (data) {
            return '<a tooltip-placement="top" tooltip="Go to Attendances" class="btn btn-warning" ng-click="showCase.edit(\'' + data._id + '\');"> Go</a>';
        })
    ];

    function createdRow(row, data, dataIndex) {
        $compile(angular.element(row).contents())($scope);
    }

    vm.dataTableURLParams = {};
    vm.dataTableURLParams.isExcel = false;
    vm.dtOptions = DTOptionsBuilder.newOptions().withOption('ajax', {
        url: '/attendance/participant/',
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
                d.sort = {"initiativename": -1}
            }
            if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                d.sort = {"initiativename": 1}
            }
            if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                d.sort = {"suppliers": -1}
            }
            if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                d.sort = {"suppliers": 1}
            }
            if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                d.sort = {"track": -1}
            }
            if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                d.sort = {"track": 1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                d.sort = {"region": -1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                d.sort = {"region": 1}
            }
            /*if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                d.sort = {"course": -1}
            }
            if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                d.sort = {"course": 1}
            }*/
            if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                d.sort = {"startDate": -1}
            }
            if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                d.sort = {"startDate": 1}
            }
            if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                d.sort = {"endDate": -1}
            }
            if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                d.sort = {"endDate": 1}
            }
            if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                d.sort = {"status": -1}
            }
            if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                d.sort = {"status": 1}
            }
            if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                d.sort = {"recordedBy": -1}
            }
            if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                d.sort = {"recordedBy": 1}
            }
            if (_.isEmpty(d.sort)) {
                d.sort = {"firstname": 1}
            }

            vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
            api.ajax.url('/attendance/participant/'+ false + '/' + vm.dataTableURLParams);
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
                type: 'text'
            }
        })
        .withButtons([
            /*{
                text: "PDF", title: 'Reentry Clients',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/participants_info/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Attendance', '', '', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Attendance',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/attendance/participant/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Attendance', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Attendance',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/attendance/participant/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Attendance', '', '', 'Excel', data);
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
        .withOption('createdRow', createdRow);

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
            {extend: 'csv', title: 'Reentry Pre-Admit Programs',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Reentry Pre-Admit Programs',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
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
    $scope.dtColumnsIP = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) { return data.firstname+" "+data.lastname; }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('program').withTitle('Pre-Admit Service Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('completedAt').withTitle('Facility Completed At').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Dates of Completion').renderWith(function (data) { return $filter('dateFormat')(data.dateCompleted); }).withOption('defaultContent', ' '),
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
            {extend: 'csv', title: 'Reentry Initiatives',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Reentry Initiatives',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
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
    $scope.dtColumnsRI = [
        DTColumnBuilder.newColumn('programname').withTitle('Service Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativename').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('suppliername').withTitle('Partner').withOption('defaultContent', ' '),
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
        DTColumnBuilder.newColumn(null).withTitle('Service Regions').renderWith(function(data) {
            return data.regions.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('cost').withTitle('Cost per Client').withOption('defaultContent', ' ').renderWith(function(data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withOption('defaultContent', ' '),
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
    vm.view = $scope.viewAssignmentDetailsById;
    vm.editAssignment = $scope.editAssignment;
    vm.delete = deleteAssignment;
    vm.dtInstanceRA = {};
    vm.dtOptionsRA = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/assignedinitiatives/',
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
                    d.sort = {"clientname": -1}
                }
                if (d.order[0].column == 0 && d.order[0].dir == 'asc') {
                    d.sort = {"clientname": 1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'desc') {
                    d.sort = {"initiativeName": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"initiativeName": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"supplierName": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"supplierName": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"track": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"track": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"region": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"region": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"enrolldate": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"enrolldate": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"enddate": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"enddate": 1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                    d.sort = {"disenrolldate": -1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                    d.sort = {"disenrolldate": 1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                    d.sort = {"assignmentStatus": -1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                    d.sort = {"assignmentStatus": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/assignedinitiatives/'+ false + '/' + vm.dataTableURLParams);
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: 'CSV', title: 'Reentry Assignments',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/assignedinitiatives/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Assignments', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Assignments',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/assignedinitiatives/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Assignments', '', '', 'Excel', data);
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
            json.draw = vm.dtDraw;
            json.recordsTotal = json.list.length;
            json.recordsFiltered = json.list.length;
            return json.list;
        })
        .withDataProp('data')
        .withOption('processing', true)
        .withOption('serverSide', true)
        .withPaginationType('full_numbers')
        .withOption('createdRow', createdRow);

    vm.dtColumnsRA = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativeName').withTitle('Initiative').withOption('name', 'initiativeName').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplierName').withTitle('Partner').withOption('name', 'supplierName').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('name', 'track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('name', 'region').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('enrolldate').withTitle('Enrollment Date').withOption('name', 'enrolldate').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('enddate').withTitle('Completion Date').withOption('name', 'enddate').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('disenrolldate').withTitle('Disenroll Date').withOption('name', 'disenrolldate').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assignmentStatus').withTitle('Status').withOption('name', 'assignmentStatus').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Actions').notSortable().renderWith(function(data) {
            return '<button type="button" class="btn btn-default btn-circle" tooltip-placement="top" tooltip="View Reentry Assignment" ng-click="showCase.view(\'' + data._id + '\');"><i class="glyphicon glyphicon-eye-open"></i> </button>'+
                '<button type="button" ng-show="'+data.isActive+'" access="assignments.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Edit View Reentry Assignment" ng-click="showCase.editAssignment(\'' + data._id+ '\');"><i class="glyphicon glyphicon-edit"> </i></button>' +
                '<button type="button" access="assignments.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Delete View Reentry Assignment" ng-click="showCase.delete(\'' + data._id+ '\');"><i class="glyphicon glyphicon-remove"></i> </button>';
        })
    ];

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
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    LookupService.getAllProgramNames().then(function(res){
        $scope.allprograms=res.data;
    });

    LookupService.getAllInternalProgramNames().then(function(res){
        $scope.internalprogramnames = res.data;
    });

    //dtoptions for Reentry Intiative Attachment
    $scope.dtOptionsRia = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry Attachment',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Reentry Attachment',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search',{
            smart: false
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
                    body: 'Client Not Selected',
                    showCloseButton: true,
                    timeout: 3000
                });
            }else {
                $http.post('/' + $scope.inmateProgram.participantID + '/participants/inmateprogram', $scope.inmateProgram).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Pre-Admit Program added successfully.',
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
                        body: 'Client Pre-Admit Program updated successfully.',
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
                $scope.inmatePrograme.dateCompleted = $filter('dateFormat')($scope.inmatePrograme.dateCompleted);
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
                $scope.inmateProgrameview.dateCompleted = $filter('dateFormat')($scope.inmateProgrameview.dateCompleted);
                $state.go('programming.view_inmateprogram_info');
            }
        });
    };

    //Delete Pre-Admit program of Participant
    $scope.deleteInmateProgram = function (id, form) {
        ConfirmOnDelete.confirm("Are you sure want to delete client Pre-Admit Program?", function (data) {
            if(data){
                $http.delete('/participants/inmateprogram/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client Pre-Admit Program deleted successfully.',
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
    $scope.actualRegions  = [];
    $scope.setRegions = [];
    $scope.getRegions = function () {
        /*LookupService.getRegions().then(function(res){
            $scope.regions = res.data;
        });*/
    };

    $scope.getRegionBySupplier = function (supplierID, callback) {
        $scope.initiative.regions =[];
        $scope.regions=[];
        $scope.actualRegions = [];
        $scope.setRegions = [];
        if(supplierID) {
            $http.get('/supplier/regions/' + supplierID).then(function (res) {
                if (res.data._id) {
                    _.forEach(res.data.common, function (regions) {
                        $scope.setRegions.push(regions._id);
                        $scope.actualRegions.push(regions);
                    })
                }

                $scope.regions = res.data.common;
                if (!_.isEmpty($scope.regions)) {
                    if ($scope.regions[0]._id !== "All") {
                        $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
                    }
                }
                if (callback) {
                    callback(res.data.common)
                }

            })
        } else {
            $scope.regions =[];
           //callback([])
        }
    };

    $scope.selectAllRegions = function (obj, mode) {
        var initiative = [];
        if (obj == "initiative" && mode == "add") {
            initiative = $scope.initiative.regions ? $scope.initiative.regions : [];
        } else if (obj == "initiative" && mode == "edit") {
            initiative = $scope.initiativeedit.regions ? $scope.initiativeedit.regions : [];
        }
        if (obj == "event" && mode == "add") {
            initiative = $scope.onetimeEvent.regions ? $scope.onetimeEvent.regions : [];
        } else if (obj == "event" && mode == "edit") {
            initiative = $scope.onetimeeventedit.regions ? $scope.onetimeeventedit.regions : [];
        }
        if (initiative.indexOf("All") >= 0) {
            initiative = [];
            $scope.regions.splice(0, 1);
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
            }
            initiative = $scope.setRegions;
        } else if (initiative.indexOf("Remove All") >= 0) {
            initiative = [];
            if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                $scope.regions.pop();
            }
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[0]._id !== "All") {
                $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            if (initiative.length == $scope.setRegions.length) {
                $scope.regions.splice(0, 1);
                $scope.regions = [];
                $scope.regions = $scope.actualRegions;
                if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                    $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                }
            } else {
                if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                    $scope.regions.pop();
                }
                $scope.regions = [];
                $scope.regions = $scope.actualRegions;

                if ($scope.regions[0]._id !== "All") {
                    $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
                }
            }
        }

        if (obj == "initiative" && mode == "add") {
            $scope.initiative.regions = initiative;
        } else if (obj == "initiative" && mode == "edit") {
            $scope.initiativeedit.regions = initiative;
        }
        if (obj == "event" && mode == "add") {
            $scope.onetimeEvent.regions = initiative;
        } else if (obj == "event" && mode == "edit") {
            $scope.onetimeeventedit.regions = initiative;
        }
    };

    $scope.suppliers = [];
    $scope.initiativelookups = [];
    $scope.getInitiativeLookupByProgram = function (id, callback) {
        if(id){
            $scope.initiative.initiativename = '';
            $scope.initiative.supplier = '';
            $scope.initiative.regions =[];
            $scope.onetimeEvent.initiativename = '';
            $scope.onetimeEvent.supplier = '';
            $scope.onetimeEvent.regions =[];
            $http.get('/supplier/supplierByService/' + id).then(function (res) {
                $scope.suppliers = res.data;
                // $scope.regiondisableFields = false;
                //$scope.getRegionBySupplier($scope.initiativeedit.supplier);
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting partner',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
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
        } else {
            $scope.initiative.initiativename = '';
            $scope.initiative.supplier = '';
            $scope.initiative.track = '';
            $scope.initiativelookups = [];
            $scope.onetimeEvent.initiativename = '';
            $scope.onetimeEvent.supplier = '';
            $scope.onetimeEvent.regions =[];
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
            start :null,
            end : null,
            duration : '',
            isActive : false
        },
        {
            day : 'Monday',
            start :null,
            end : null,
            duration : '',
            isActive : false
        },
        {
            day : 'Tuesday',
            start :null,
            end : null,
            duration : '',
            isActive : false
        },
        {
            day : 'Wednesday',
            start :null,
            end : null,
            duration : '',
            isActive : false
        },
        {
            day : 'Thursday',
            start :null,
            end : null,
            duration : '',
            isActive : false
        },
        {
            day : 'Friday',
            start :null,
            end : null,
            duration : '',
            isActive : false
        },
        {
            day : 'Saturday',
            start :null,
            end : null,
            duration : '',
            isActive : false
        }
    ];

    $scope.occurancesadd = [];
    $scope.occurancesadd = angular.copy($scope.occurances);

    $scope.timeOptionsList = [
        '01:00AM','01:30AM','02:00AM','02:30AM','03:00AM','03:30AM','04:00AM','04:30AM','05:00AM','05:30AM','06:00AM','06:30AM'
        ,'07:00AM','07:30AM','08:00AM','08:30AM','09:00AM','09:30AM','10:00AM','10:30AM','11:00AM','11:30AM','12:00AM','12:30AM',
        '01:00PM','01:30PM','02:00PM','02:30PM','03:00PM','03:30PM','04:00PM','04:30PM','05:00PM','05:30PM','06:00PM','06:30PM'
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

    $scope.startendDateEvaluate = function (fTime, cTime, flag) {
        var Time = '';
        if (flag == 'start' && fTime && !cTime) {
            _.forEach($scope.timeOptionsList, function (time, index) {
                if (fTime == time && index < 47) {
                    Time = $scope.timeOptionsList[index + 1];
                } else if (fTime == time && index == 47) {
                    Time = $scope.timeOptionsList[0];
                }
            })
            return Time;
        } else if (flag == 'end' && fTime && !cTime) {
            _.forEach($scope.timeOptionsList, function (time, index) {
                if (fTime == time && index > 0) {
                    Time = $scope.timeOptionsList[index - 1];
                } else if (fTime == time && index == 0) {
                    Time = $scope.timeOptionsList[47];
                }
            })
            return Time;
        } else {
            var index1 = 0;
            var index2 = 0;
            _.forEach($scope.timeOptionsList, function (time, index) {
                if (fTime == time) {
                    index1 = index;
                } else if (cTime == time) {
                    index2 = index;
                }
            })
            if (flag == 'start' && cTime) {
                if (index1 < index2) {
                    Time = cTime
                } else {
                    if (index1 == 47) {
                        Time = $scope.timeOptionsList[0];
                    } else {
                        Time = $scope.timeOptionsList[index1 + 1];
                    }
                }
            } else if (flag == 'end' && cTime) {
                if (index1 > index2 && fTime != cTime) {
                    Time = cTime
                } else {
                    if (index1 == 0) {
                        Time = $scope.timeOptionsList[47];
                    } else {
                        Time = $scope.timeOptionsList[index1 - 1];
                    }
                }
            }
            return Time;
        }
    };

    // $scope.initiative.occurance = [];
    // $scope.initiative.programComponents = [];

    $scope.clearTimeLineRequired= function (type) {
        if (type==true) {
            $scope.initiative.dayOfMonth="First";
            $scope.initiativeedit.dayOfMonth="First";
            $scope.initiative.reloadData();
        }
        $scope.initiative.dayOfMonth="";
        $scope.initiativeedit.dayOfMonth="";
    }

    $scope.isInitiativeMonths= function (month) {
        if (month) {
            $scope.initiative.ismonthly=true;
            $scope.initiativeedit.ismonthly=true;
            $scope.initiative.reloadData();
        }
        $scope.initiative.ismonthly="";
        $scope.initiativeedit.ismonthly="";
    }

    $scope.addInitiative = function (form) {
        /*$scope.initiative.createddate = $filter('dateFormat')(new Date());*/
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.initiative.occurrence = [];
            $scope.initiative.phone = [];
            // $scope.initiative.programComponents = [];
            $scope.initiative.occurrence = $scope.occurancesadd;
            // $scope.initiative.programComponents = $scope.programComponents;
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
        $scope.phoneNums = [{phoneNum: '', phoneType: ''}];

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
            $scope.initiativeview.startDate=$filter('dateFormat')($scope.initiativeview.startDate);
            $scope.initiativeview.endDate=$filter('dateFormat')($scope.initiativeview.endDate);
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
            $scope.initiativeedit.startDate=$filter('dateFormat')($scope.initiativeedit.startDate);
            $scope.initiativeedit.endDate=$filter('dateFormat')($scope.initiativeedit.endDate);
            $scope.initiativeedit.aStartDate=$filter('dateFormat')($scope.initiativeedit.aStartDate);
            $scope.initiativeedit.aEndDate=$filter('dateFormat')($scope.initiativeedit.aEndDate);
            $scope.phoneNums = $scope.initiativeedit.phone;
            // $scope.programComponents = $scope.initiativeedit.programComponents;
            $scope.getRegionBySupplier($scope.initiativeedit.supplier, function (regions) {
                if($scope.initiativeedit.regions.length == $scope.setRegions.length){
                       $scope.regions.splice(0, 1);
                       $scope.regions = [];
                       $scope.regions = $scope.actualRegions;
                       if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                           $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                       }
                   }
                if(regions){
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
    //Clear "Additional Cost" Populated Fields
    $scope.clearAdditionalCost=function(pageType){
        if(pageType === 'add') {
            $scope.initiative.additionalCost = null;
        }
         else if (pageType === 'edit'){
            $scope.initiativeedit.additionalCost=null;
        }
    };

    /*// Course components Start
    $scope.clearComponent = function(com){
        if(com){
            $scope.programComponents = [{ "courseTitle": '', "hoursRequired": ''}]
        } else if(!com){
            $scope.programComponents = [];
        }
    };

    $scope.programComponents = [{ "courseTitle":'', "hoursRequired":''}];
    $scope.addProgramComponent = function(programComp,programComponentForm) {
        $scope.$broadcast('show-errors-check-validity');
        if (programComponentForm.$valid) {
            var len = $scope.programComponents.length;
            var arrLength = (_.filter($scope.programComponents, {
                'courseTitle': programComp.courseTitle,
                'hoursRequired': programComp.hoursRequired
            })).length;

            var dupFieldCheck = (programComp.courseTitle || programComp.hoursRequired);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert("Duplicate Not Allowed");
                var lastItem = $scope.programComponents.length - 1;
                $scope.programComponents[lastItem] = ({"courseTitle": '', "hoursRequired": ''});
                return false;
            } else if (len < 10) {
                $scope.programComponents.push({"courseTitle": '', "hoursRequired": ''});
                return true;
            } else {
                alert("Maximum Length Reached");
            }
        }
    };

    $scope.removeProgramComponent = function(type){
        var lastItem = $scope.programComponents.length -1;
        if(type == 'edit' && $scope.programComponents[lastItem]._id){
            $http.get('initiatives/coursesInfo/' + $scope.programComponents[lastItem]._id).then(function (res) {
                if(res.data.length){
                    toaster.pop({
                        type: 'error',
                        body: 'Course components not removed',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }else{
                    $scope.programComponents.splice(lastItem);
                }
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred while remove course components details',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }else{
            $scope.programComponents.splice(lastItem);
        }
        if($scope.programComponents.length -1 < 0){
            $scope.programComponents.push({"courseTitle": '', "hoursRequired": ''});
        }
    };
    // Course components End*/

    $scope.updateInitiative = function (form) {
        /*$scope.initiativeedit.updateddate = $filter('dateFormat')(new Date());*/
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            // $scope.initiativeedit.occurance = [];
            // $scope.initiativeedit.occurance = $scope.occurancesedit;
            $scope.initiativeedit.phone = [];
            $scope.initiativeedit.phone = $scope.phoneNums;
            /*$scope.initiativeedit.programComponents = [];
            $scope.initiativeedit.programComponents = $scope.programComponents;*/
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
    };
    $scope.getActiveParticipants();

    $scope.getAttendanceParticipants = function () {
        ParticipantService.getAttendanceParticipants().then(function(res){
            $scope.participantsAttendance = res.data;
        });
    };
    $scope.getAttendanceParticipants();

    $scope.getParticipants = function () {
        ParticipantService.getParticipants().then(function(res){
            $scope.allParticipants = res.data;
            $scope.serviceAllParticipants = res.data;
        });
    }
    $scope.getParticipants();

    LookupService.getAllAssignmentStatus().then(function (res) {
        $scope.assignmentstatus = res.data;
    });
    $scope.assessmentfrequency=[];
    LookupService.getAllAssessmentFrequency().then(function (res) {
        $scope.assessmentfrequency = res.data;
    });

    $scope.assignment_regions = [];
    $scope.getRegionsForAssignments = function () {
        LookupService.getUserRegions().then(function (res) {
            $scope.assignment_regions = res.data;
        });
    };

    $scope.assignment_initiatives = [];
    $scope.getInitiativesForAssignments = function (regionID) {
        $scope.assignment.initiative = '';
        $scope.assignment.supplier = '';
        $scope.assignment.track = '';
        $scope.assignment.program= '';
        $http.get('/initiativesForAssignments/'+regionID).success(function (res) {
            const sortedData = res.sort((a, b) => {
                const nameA = (a.initiativename || '').toUpperCase(); // Convert names to uppercase for case-insensitive sorting
                const nameB = (b.initiativename || '').toUpperCase();

                if (nameA < nameB) {
                    return -1; // If nameA should come before nameB, return -1
                }
                if (nameA > nameB) {
                    return 1; // If nameA should come after nameB, return 1
                }
                return 0; // If names are equal, return 0
            });
            $scope.assignment_initiatives = res;
        });
    };
    /*$scope.getInitiativesForAssignments();*/

    $scope.assignment_suppliers = [];
    $scope.getSupplierByInitiative = function (initiativeID, regionID) {
        $scope.assignment.program = '';
        if(initiativeID){
            $http.get('/supplierByInitiative/'+ initiativeID + '/' + regionID).success(function (res) {
                $scope.assignment_suppliers = res.supplier;
                $scope.assignment.program = res.service;
            });
        } else {
            $scope.assignment_suppliers = [];
        }
    };

    $scope.tracks = [];

    //Get tracks for assignments by initiative and supplier
    $scope.getTrackByInitSupplier = function (initiativeID, supplierID, regionID) {
        $scope.assignment.track = '';
        if(initiativeID && supplierID){
            $http.get('/initiatives/track/'+ initiativeID + '/' + supplierID+ '/' + regionID).then(function (res) {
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
            $http.get('/programCostBySupplier/'+ encodeURIComponent(JSON.stringify({
                    noOfParticipants: $scope.assignment.participant.length,
                    initiative: $scope.assignment.initiative,
                    supplier: $scope.assignment.supplier,
                    track: $scope.assignment.track
                }))).success(function (res) {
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
                $http.get('/participants/assignments/participantslist/' + encodeURIComponent(JSON.stringify({
                        noOfParticipants: $scope.assignment.participant.length,
                        initiative: $scope.assignment.initiative,
                        supplier: $scope.assignment.supplier,
                        track: $scope.assignment.track,
                        region: $scope.assignment.region
                    }))).then(function (res) {
                    $scope.participantsByInitSupplier = res.data;
                },function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Error occurred during getting clients.',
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

    $scope.onSelect = function($select) {
        // This function will be triggered when an item is selected
        // Clear the search input
        $select.search = '';
        $scope.getProgramCostDetails();
    };

    $scope.getProgramCostDetails = function () {
        if(!_.isEmpty($scope.assignment.supplier) &&  !_.isEmpty($scope.assignment.initiative) && (!_.isEmpty($scope.assignment.participant)) ) {
            $http.get('/programCostBySupplier/'+ encodeURIComponent(JSON.stringify({
                    noOfParticipants: $scope.assignment.participant.length,
                    initiative: $scope.assignment.initiative,
                    supplier: $scope.assignment.supplier,
                    track: $scope.assignment.track
                }))).success(function (res) {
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
                    body: 'Program Assigned to Client successfully.',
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

    //To check Frequency is Other or not
    $scope.assessmentfreqDesc = '';
    $scope.checkFrequency = function (frcid) {
        if (frcid) {

            _.find($scope.assessmentfrequency, function (stat) {
                if (stat._id == frcid) {
                    $scope.assessmentfreqDesc = stat.assessmentfrequencyDesc;
                }
            })
        } else {
            $scope.assessmentfreqDesc = '';
        }
        if ($scope.assessmentfreqDesc == 'Other') {
            return true;
        }
    };

    $scope.checkEnrollDate = function (form) {
        var startDt = $scope.program_detail.startDate? $filter('dateFormat')($scope.program_detail.startDate): '';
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
                $http.get('/programCostBySupplier/'+ encodeURIComponent(JSON.stringify({
                        noOfParticipants: $scope.assignment.participant.length,
                        initiative: $scope.assignment.initiative,
                        supplier: $scope.assignment.supplier,
                        track: $scope.assignment.track
                    }))).success(function (res) {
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
            else if($scope.assignmentedit.assignments.customdate == null){
                $scope.assignmentedit.assignments.customdate = '';
            }
            $scope.assignmentedit.assignments.enrolldate = $filter('dateFormat')($scope.assignmentedit.assignments.enrolldate);
            $scope.assignmentedit.assignments.enddate = $filter('dateFormat')($scope.assignmentedit.assignments.enddate);
            $scope.assignmentedit.assignments.disenrolldate = $filter('dateFormat')($scope.assignmentedit.assignments.disenrolldate);
            $scope.assignmentedit.assignments.customdate = $filter('dateFormat')($scope.assignmentedit.assignments.customdate);
            $state.go("programming.edit_assignment");
        });
    };

    $scope.assignmentview = {};
    $scope.viewAssignmentDetailsById = function (id) {
        $http.get('/assignments/getAssignmentforview/' + id).success(function (response) {
            $scope.assignmentview = response;
            $scope.assignmentview.name = $scope.assignmentview.firstname + ' '+ $scope.assignmentview.lastname;
            $scope.assignmentview.assignments.enrolldate = $filter('dateFormat')($scope.assignmentview.assignments.enrolldate);
            $scope.assignmentview.assignments.enddate = $filter('dateFormat')($scope.assignmentview.assignments.enddate);
            $scope.assignmentview.assignments.disenrolldate = $filter('dateFormat')($scope.assignmentview.assignments.disenrolldate);
            $scope.assignmentview.assignments.customdate = $filter('dateFormat')($scope.assignmentview.assignments.customdate);
            $state.go("programming.view_assignment");
        });
    };

    $scope.editCheckEnrollDate = function (form) {
        var startDt = $scope.programDates.startDate? $filter('dateFormat')($scope.programDates.startDate): '';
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

    $scope.getAssignedInitiativesForAtnce = function (regionID) {
        $http.get('/participants/assignments/initiativeforattendance/'+regionID).then(function (res) {
            $scope.attendance.initiative = '';
            $scope.attendance.supplier = '';
            $scope.attendance.track = '';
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
        $state.go("programming.view_attendances");
    };

    $scope.attendanceSuppliers = [];
    $scope.getSupplierByAssignInit = function (regionID, id) {
        if(id) {
            $http.get('/participants/assignments/supplierbyinitiative/' + id + '/'+ regionID).then(function (res) {
                $scope.attendanceSuppliers = res.data;
                $scope.attendance.supplier = '';
                $scope.attendanceTracks = [];
                $scope.attendance.track = '';
                $scope.attendanceInfo = [];
                // $scope.attendanceCourse = '';
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting partner details',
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
            // $scope.attendanceCourse = '';
        }
    };

    $scope.attendanceTracks = [];

    //Get tracks for attendance by initiative and supplier
    $scope.getAttendanceTracks = function (regionID, initiativeID, supplierID) {
        $scope.attendance.track = '';
        if(initiativeID && supplierID) {
            $http.get('/participants/assignments/attendancetracks/' + initiativeID + '/' + supplierID+ '/' + regionID).then(function (res) {
                $scope.attendanceTracks = res.data;
                $scope.attendanceInfo = [];
            }, function (err) {
                $scope.attendanceInfo = [];
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting partner details',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }else {
            $scope.attendanceTracks = [];
            $scope.attendanceInfo = [];
        }
    };

    /*//get courses from initiatives
    $scope.attendanceCourse = [];
    $scope.getCourseComp = function(initiativeID, supplierID, track){
        $scope.attendanceCourse = '';
        if(initiativeID && supplierID && track){
            $http.get('/initiatives/courses/' + initiativeID + '/' + supplierID + '/' + track).then(function (res) {
                $scope.attendanceCourse = res.data.programComponents;
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting Track details',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }
    };*/

    $scope.resetAttendanceForm = function () {
        $scope.attendanceSuppliers = [];
        $scope.attendance.supplier = '';
        $scope.attendance.startDate = '';
        $scope.attendance.endDate = '';
        $scope.attendanceInfo = [];
        $scope.attendances = [];
        // $scope.attendanceCourse = '';
        /*$scope.attendaceDate = {};*/
        /*$scope.caseNotes=[];*/
    }

    $scope.calculateDateRange = function (form, startdate, enddate) {
        if (startdate && enddate) {
            var date1 = $rootScope.stringToDateConversion(startdate);
            var date2 = $rootScope.stringToDateConversion(enddate);
            if(date1 <= date2){

                var diffDays = parseInt((date2 - date1) / (1000 * 60 * 60 * 24));
                form.startDate.$setValidity('mismatch', true);
                form.endDate.$setValidity('mismatch', true);
                /*if(diffDays >= 7){

                    form.endDate.$setValidity('invaliddates', false);
                }else {

                    form.endDate.$setValidity('invaliddates', true);
                }*/
            } else {
                form.endDate.$setValidity('mismatch', false);
            }
        }
    }

    // View attendance validation checking
    $scope.dataRangeFromTo = function (form, startdate, enddate) {
        if (startdate && enddate) {
            var date1 = $rootScope.stringToDateConversion(startdate);
            var date2 = $rootScope.stringToDateConversion(enddate);
            if(date1 <= date2){
                form.startDate.$setValidity('mismatch', true);
                form.endDate.$setValidity('mismatch', true);

            } else {
                form.endDate.$setValidity('mismatch', false);
            }
        }
    }


    $scope.attendanceLogs = [];
    $scope.pageLength = 1;
    $scope.currentPage = 1;
    $scope.attendance_range = [];
    $scope.genAttndnce = [];
    $scope.attendanceInfo = [];
    $scope.generateAttendance = function (form) {
        /*$scope.calculateDateRange(form, $scope.attendance.startDate, $scope.attendance.endDate);*/
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.currentPage = 1;
            /*if(!$scope.attendance.course){
                $scope.attendance.course = '';
            }*/
            $http.get('/attendance/generate/' + $scope.attendance.startDate + '/' + $scope.attendance.endDate + '/' + $scope.attendance.initiative + '/' + $scope.attendance.supplier + '/' + encodeURIComponent(JSON.stringify($scope.attendance.track))+ '/' + $scope.attendance.region).then(function (res) {//+ '/' + encodeURIComponent(JSON.stringify($scope.attendance.course))
                $scope.genAttndnce = res.data;
                if (_.isEmpty($scope.genAttndnce)) {
                    toaster.pop({
                        type: 'warning',
                        body: 'Client List empty',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
                else{
                $scope.attendance_range = [];
                var date1 = $rootScope.stringToDateConversion($scope.attendance.startDate);
                var date2 = $rootScope.stringToDateConversion($scope.attendance.endDate);

                while (date1 <= date2) {
                    $scope.attendance_range.push(moment(date1).set({
                        hour: 0,
                        minute: 0,
                        second: 0,
                        millisecond: 0
                    }).format("YYYY-MM-DD[T]HH:mm:ss"));
                    date1.setDate(date1.getDate() + 1);
                }
                    let isOccurrence = true;
                $scope.attendanceInfo = [];
                    var count=0;
                angular.forEach($scope.genAttndnce, function (attndnceDetail) {
                    var obj = {};
                    obj._id = attndnceDetail._id;
                    obj.firstname = attndnceDetail.firstname;
                    obj.lastname = attndnceDetail.lastname;
                    obj.state_federal = attndnceDetail.state_federal;
                    obj.enrolldate = attndnceDetail.enrolldate;
                    obj.enddate = attndnceDetail.enddate;
                    obj.disenrolldate = attndnceDetail.disenrolldate;
                    obj.assignmentID = attndnceDetail.assignmentID;
                    obj.initiativeID = attndnceDetail.initiativeID;
                    // obj.course = _.isArray(attndnceDetail.course) ? attndnceDetail.course.length ? attndnceDetail.course[0].courseTitle:  '' : attndnceDetail.course;
                    obj.caseNotes = '';
                    obj.caseNotesNA = true;
                    obj.log = [];
                        let weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                        let days = []
                        count++;
                        angular.forEach(attndnceDetail.occurrence, function(occurr){
                            days.push(occurr.day);
                        });
                   angular.forEach($scope.attendance_range, function (genrtedDate) {
                            let today = new Date(genrtedDate);
                            let day = today.getDay();
                            let dayName = weekdays[day];
                    if(days.indexOf(dayName) >= 0 || days.length == 0) {
                        var isPushed = false;
                        angular.forEach(attndnceDetail.log, function (attndnceDate) {
                            if (genrtedDate.substring(0, 10) === attndnceDate.date.substring(0, 10)) {
                                var logTemp = {};
                                logTemp.date = attndnceDate.date.substring(0, 10);
                                logTemp.status = attndnceDate.status;
                                logTemp.disabled = true;
                                isPushed = true;
                                obj.log.push(logTemp);
                            }
                        });
                        if (!isPushed) {
                            var logTemp = {};
                            logTemp.date = genrtedDate;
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
                            logTemp.status = logTemp.status || "NIL";
                            logTemp.disabled = false;
                            obj.log.push(logTemp);
                        }
                    }
                 });

                        if(isOccurrence) {
                            $scope.pageLength = Math.ceil(obj.log.length/5);
                            if (_.isEmpty(obj.log)) {
                                if (count <= 1) {
                                    toaster.pop({
                                        type: 'warning',
                                        body: 'Occurrence not found!',
                                        showCloseButton: true,
                                        timeout: 2000
                                    });
                                }
                                $scope.attendanceInfo = [];
                            } else {
                                $scope.attendanceInfo.push(obj);
                            }
                        }
                });
                if($scope.attendanceInfo.length){
                    $scope.attendanceLogs = $scope.attendanceInfo[0].log.slice(0, 5);
                }
            }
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

    $scope.viewAttendanceDates = function (type) {
        if (type == 'previous') {
            $scope.currentPage--;
        } else {
            $scope.currentPage++;
        }

        $scope.attendanceLogs = $scope.attendanceInfo[0].log.slice(5 * ($scope.currentPage - 1), 5 * $scope.currentPage);
    }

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
                // tempPart.generateAttendance=prcntDetail.courseID;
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
                $scope.viewattendance_range.push(moment(date1).set({hour:0,minute:0,second:0,millisecond:0}).format("YYYY-MM-DD[T]HH:mm:ss"));//remove timezone and set default values
                date1.setDate(date1.getDate() + 1);
            }
            $http.get('/attendance/' +$scope.viewAttendance.startDate +'/'+$scope.viewAttendance.endDate+'/'+$scope.viewAttendance.initiative +'/'+$scope.viewAttendance.supplier+'/'+encodeURIComponent(JSON.stringify($scope.viewAttendance.track))).then(function (res) {
                $scope.viewAttendances = res.data;
                $scope.viewallattends = [];
                if (_.isEmpty($scope.viewAttendances)) {
                    toaster.pop({
                        type: 'warning',
                        body: 'Client List empty',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
                else {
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
                                if (attenddate.substring(0, 10) === attends.date.substring(0, 10)) {
                                    pushindex = 1;
                                    var tempAttendObj = {};
                                    tempAttendObj.date = attends.date;
                                    tempAttendObj.status = attends.status;
                                    tempObj.log.push(tempAttendObj);
                                }
                            })
                            if (pushindex != 1) {
                                var tempAttendObj = {};
                                tempAttendObj.date = attenddate;
                                tempAttendObj.status = 'NA';
                                tempObj.log.push(tempAttendObj);
                            }
                        })
                        $scope.viewallattends.push(tempObj);
                    });
                }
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
        $scope.showAttendanceDeleteOptions();
        $http.get('/attendance/'+$scope.getAttendance._id).then(function (res) {
            $scope.editAttendanceData = res.data;
            //remove timezone GMT for date views
            for(var i = 0 ; i < $scope.editAttendanceData.log.length ; i++)
            {
                $scope.editAttendanceData.log[i].date = $scope.editAttendanceData.log[i].date.substring(0,10);
            }
            $scope.viewAttendance.startDate= $scope.editAttendanceData.attendMinDate;
            $scope.viewAttendance.endDate= $scope.editAttendanceData.attendMaxDate;
            $scope.viewAttendance.track=$scope.editAttendanceData.track;
            $scope.viewAttendance.region=$scope.editAttendanceData.region;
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

    $scope.chooseAction = function (type) {
        if (type === 'update' && $scope.editAttendanceData.log.length) {
            $scope.update = true;
            $scope.delete = false;
            $scope.deleteAll = false;
        } else if (type === 'delete' && $scope.editAttendanceData.log.length) {
            $scope.update = false;
            $scope.delete = true;
            $scope.deleteAll = false;
        } else if (type === 'deleteAll' && $scope.editAttendanceData._id) {
            $scope.update = false;
            $scope.delete = false;
            $scope.deleteAll = true;
        }
    }

    $scope.showAttendanceDeleteOptions = function () {
        $http.get('/attendance/administrator').then(function (res) {
            $scope.administratorDelete = res.data.administratorDelete;
        })
    }


    $scope.deleteAttendance = function () {
        var arr = [];
        arr = $scope.editAttendanceData.log.filter(function (logObj) {
            if (logObj.selected) {
                return logObj._id;
            }
        });
        if (arr.length) {
            ConfirmOnDelete.confirm("Are you sure want to remove the selected attendance?", function (data) {
                if(data) {
                    $http.delete('/log/attendance/' + $scope.editAttendanceData._id + '/' + JSON.stringify(arr)).then(function (res) {
                        $scope.editAttendanceData = {};
                        toaster.pop({
                            type: 'success',
                            body: 'Attendance deleted successfully!',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.viewallattends = [];
                        $scope.viewAttendance = {};
                        $scope.viewattendance_range = [];
                        $scope.viewAttendanceSuppliers = [];
                        $scope.viewTracks = [];
                        $state.go('programming.view_attendances');
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Error occurred during attendance delete.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
                }
            });
        } else {
            toaster.pop({
                type: 'error',
                body: 'Please select atleast one log date',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.deleteAllAttendance = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to remove all attendance ?", function (data) {
            if (data) {
                if (id) {
                    $http.delete('/attendance/' + id).then(function (res) {
                        $scope.editAttendanceData = {};
                        toaster.pop({
                            type: 'success',
                            body: 'Attendance deleted successfully!',
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $scope.viewallattends = [];
                        $scope.viewAttendance = {};
                        $scope.viewattendance_range = [];
                        $scope.viewAttendanceSuppliers = [];
                        $scope.viewTracks = [];
                        $state.go('programming.view_attendances');
                    }, function (err) {
                        toaster.pop({
                            type: 'error',
                            body: err.data.message || 'Error occurred during attendance delete.',
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });

                }
                else {
                    toaster.pop({
                        type: 'error',
                        body: 'Please select atleast one log date',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
        });
    }

    $scope.resetValues=function(){
        $scope.update = false;
        $scope.delete = false;
        $scope.deleteAll = false;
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
    };

    $scope.prcntAttenSmry = {};
    $scope.prcntAttenSmry.participantID='empty';

    function deleteAssignment(id){
        ConfirmOnDelete.confirm("Are you sure want to delete assignment?", function (data) {
            if(data){
                $http.delete('/assignments/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Reentry Assignment deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    vm.dtInstanceRA.reloadData();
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

/*Add task starts*/
    $scope.users = [];
    $scope.getAllUsers = function () {
        $http.get('/admin/users').success(function (res) {
            $scope.users = res;
        });
    }
    $scope.getAllUsers();

    $scope.addNewTask = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.post('/taskAllocate',$scope.task).then(function (res) {
                if(res.data.message == 'success'){
                    $scope.task = {};
                    $scope.taskEdit = false;
                    $scope.taskView = false;
                    $scope.getTask();
                    toaster.pop({
                        type: 'success',
                        body: 'Task added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during task insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }

    $scope.getTask = function () {
        $http.get('/allTask').then(function (res) {
            $scope.tasks=res.data;
        });
    }

    $scope.setStatus=function() {
        if ($scope.taskMode != "edit") {
            if (!_.isEmpty($scope.task.taskName)) {
                if (!_.isEmpty($scope.assignmentstatus)) {
                    _.forEach($scope.assignmentstatus, function (status) {
                        if (status.assignmentstatusDesc == "Assigned") {
                            $scope.task.status = status._id;
                        }
                    })
                }
            } else {
                $scope.task.status = "";
            }
    }
    }

    $scope.taskMode="";
    $scope.getTaskByID = function (id,mode) {
        $http.get('/viewTask/' + id).then(function(res){
            $scope.task = res.data;
            if(res.data.dueByDate){
                $scope.task.dueByDate = $filter('dateFormat')($scope.task.dueByDate);
            } if(mode=='edit') {
                $scope.taskMode = "edit";
                $scope.taskEdit = true;
            } else {
                $scope.viewTask=true;
                $scope.taskView = true;
            }
        });
    };

    $scope.updateTask = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.put('/taskAllocate/'+$scope.task._id,$scope.task).then(function (res) {
                if(res.data.message == 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.task + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                } else {
                    $scope.task = {};
                    $scope.getTask();
                    $scope.taskEdit = false;
                    $scope.taskMode="";
                    toaster.pop({
                        type: 'success',
                        body: 'Task updated successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.$broadcast('show-errors-reset');
                }
            },  function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during Task updation',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        };
    }

    $scope.updateTaskNotificationCount = function () {
        $http.put('/users/taskNotificationCount').then(function (response) {
        });
    };

    $scope.deleteNewTask = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete this task?", function (data) {
            if (data) {
                $http.delete('/taskAllocate/' + id).then(function(res){
                    $scope.updateTaskNotificationCount();
                    $scope.getTask();
                    $scope.taskEdit = false;
                    $scope.taskView=false;
                    toaster.pop({
                        type: 'success',
                        body: 'Task deleted successfully.',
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

    $scope.cancelTaskUpdate = function () {
        $scope.taskEdit = false;
        $scope.taskView = false;
        $scope.viewTask=false;
        $scope.task = {};
        $scope.taskMode="";
        $scope.$broadcast('show-errors-reset');
    };

    $scope.checkDueBydateValid = function (form) {
        $scope.dueDate = $rootScope.stringToDateConversion($scope.task.dueByDate);
        $scope.todayDate =new Date();
        $scope.todayDate.setHours(0,0,0,0);
        form.dueByDate.$setValidity("taskStartDate", true);
        if($scope.dueDate && $scope.todayDate){
            if($scope.todayDate <= $scope.dueDate ){
                form.dueByDate.$setValidity("taskStartDate", true);
            }else{
                form.dueByDate.$setValidity("taskStartDate", false);
            }
        }
    };

    $scope.dtOptionsTask = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry Task Allocation',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Reentry Task Allocation',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('search',{
            smart: false
        }).withOption('order', [0, 'desc']);

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    /*Add task End*/

    $scope.dtOptionsOTE = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/onetimeevent',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                _.forEach(res, function (response) {
                    response.startTime = {
                        hour: new Date(response.startTime).getHours(),
                        min: new Date(response.startTime).getMinutes()
                    };
                    response.startTime = (response.startTime.hour >= 13 ? (response.startTime.hour - 12) : (response.startTime.hour)) + ":" + (response.startTime.min < 10 ? '0' : '') + response.startTime.min + (response.startTime.hour > 11 ? 'pm' : 'am')
                    response.endTime = {
                        hour: new Date(response.endTime).getHours(),
                        min: new Date(response.endTime).getMinutes()
                    };
                    response.endTime = (response.endTime.hour >= 13 ? (response.endTime.hour - 12) : (response.endTime.hour)) + ":" + (response.endTime.min < 10 ? '0' : '') + response.endTime.min + (response.endTime.hour > 11 ? 'pm' : 'am')
                })
                return res;
            },
            error: function (res) {
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry One Time Event',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry One Time Event',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])

        .withOption('order', [])
        .withOption('search', {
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
    $scope.dtColumnsOTE = [
        DTColumnBuilder.newColumn('title').withTitle('Event Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Date').renderWith(function (data) {
            return data.startDate;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Date').renderWith(function (data) {
            return data.endDate;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Time').renderWith(function (data) {
         return data.startTime;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Time').renderWith(function (data) {
            return data.endTime;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var event = data.cancelEvent;
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Event' onclick='angular.element(this).scope().viewOneTimeEvent(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button>" +
                "<button type='button'  access='one_time_event.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Event' onclick='angular.element(this).scope().editOneTimeEvent(this.value)' value='" + data.start + "/" + data._id + "/" + event + "'><i class='glyphicon glyphicon-edit'></i></button>" +
                "<button type='button'  access='one_time_event.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Cancel Event' onclick='angular.element(this).scope().cancelOneTimeEvent(this.value)' value='" + data.start + "/" + data._id + "/" + event + "'><i class='glyphicon glyphicon-remove'></i> </button>";

        })
    ];

    $scope.dtInstanceOTE = {};
    $scope.dtInstanceOTECall = function (instance) {
        $scope.dtInstanceOTE = instance;
    }

    $scope.onParticipantSelect = function (participant) {
        var part = _.find(participant.addresses, {isCurrent: true});
        if ($scope.prcntsList) {
            _.forEach($scope.prcntsList, function (prnt, key) {
                if (prnt.prcntID == participant._id && participant.addresses.length > 0) {
                    prnt.prcntEmail = part.email;
                }
            })
        }
    };

    $scope.addEvent = function () {
        $scope.event = {};
        $scope.event = [];
        $scope.checkValidation = false;
        $scope.checkSupplierValidation = false;
        $scope.checkInitiativeValidation = false;
        $scope.onetimeEvent = {};
        $scope.initiativelookups =[];
        $scope.suppliers = [];
        $scope.regions = [];
        $scope.RecipientList = [{recipientName: '', recipientEmail: ''}];
        $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
        $state.go("programming.add_one_time_event");
    };

    $scope.getTimeZone = function () {
        var offset = new Date().getTimezoneOffset(),
            o = Math.abs(offset);
        return ((offset < 0 ? "+" : "-") + o);
    };

    $scope.receiptValidation = false;
    $scope.resetNftnEmail = function (form, mode) {
        if (mode == true) {
            $scope.receiptValidation = true;
            //    $scope.RecipientList =[{recipientName: '', recipientEmail: ''}];
        } else if (mode == false) {
            $scope.RecipientList = [{recipientName: '', recipientEmail: ''}];
            $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
            $scope.receiptValidation = false;
        }
    };

    $scope.RecipientList = [{recipientName: '', recipientEmail: ''}];
    $scope.addNewRecipients = function (choice, innerForm) {
        if(_.isEmpty(choice.recipientName) || _.isEmpty(choice.recipientEmail)){
            $scope.receiptValidation = true;
        }
        if (innerForm.$valid) {
            var len = $scope.RecipientList.length;
            var arrLength = (_.filter($scope.RecipientList, {
                'recipientName': choice.recipientName,
                'recipientEmail': choice.recipientEmail
            })).length;
            var dupFieldCheck = (choice.recipientName || choice.recipientEmail);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.RecipientList.length - 1;
                $scope.RecipientList[lastItem] = ({recipientName: '', recipientEmail: ''});
                return false;
            } else if (len < 10) {
                $scope.RecipientList.push({recipientName: '', recipientEmail: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
        }
    };

    $scope.removeRecipients = function () {
        var lastItem = $scope.RecipientList.length - 1;
        $scope.RecipientList.splice(lastItem);
        if ($scope.RecipientList.length - 1 < 0) {
            $scope.RecipientList.push({recipientName: '', recipientEmail: ''});
        }
    };

    /*$scope.prcntsList = [{prcntID: '', prcntEmail: ''}];
     $scope.addNewPrcnt = function(choice,innerForm) {
     // $scope.$broadcast('show-errors-check-validity');
     //if (innerForm.$valid) {
     var len = $scope.prcntsList.length;
     var arrLength = (_.filter($scope.prcntsList, {
     'prcntID': choice.prcntID,
     'prcntEmail': choice.prcntEmail,
     })).length;
     var dupFieldCheck = (choice.prcntID || choice.prcntEmail);
     if (!dupFieldCheck) {
     return false;
     } else if (arrLength > 1) {
     alert('Duplicate not allowed');
     var lastItem = $scope.prcntsList.length - 1;
     $scope.prcntsList[lastItem] = ({prcntID: '', prcntEmail: ''});
     return false;
     } else if (len < 10) {
     $scope.prcntsList.push({prcntID: '', prcntEmail: ''});
     return true;
     } else {
     alert('Maximum length reached');
     }
     // }
     };

     $scope.removePrcnt = function() {
     var lastItem = $scope.prcntsList.length - 1;
     $scope.prcntsList.splice(lastItem);
     if ($scope.prcntsList.length - 1 < 0) {
     $scope.prcntsList.push({prcntID: '', prcntEmail: ''});
     }
     };*/

    $scope.prcntsList = [{prcntID: '', prcntEmail: ''}];

    $scope.addNewPrcnt = function () {
        var prcntCntObj = {prcntID: '', prcntEmail: ''};
        var len = $scope.prcntsList.length;
        if (len < 10) {
            $scope.prcntsList.push(prcntCntObj);
        }else {
            alert('Maximum length reached');
        }
    };

    $scope.removePrcnt = function () {
        var lastItem = $scope.prcntsList.length - 1;
        $scope.prcntsList.splice(lastItem);
        if ($scope.prcntsList.length - 1 < 0) {
            $scope.prcntsList.push({prcntID: '', prcntEmail: ''});
        }
    };

    $scope.clearValidation = function (mode, form) {
        var event = {};
        if (mode == "add") {
            event = $scope.onetimeEvent;
        } else {
            event = $scope.onetimeeventedit;
        }
        if (!_.isEmpty(event.initiativename)) {
            $scope.checkInitiativeValidation = false;
        }
        if (!_.isEmpty(event.supplier)) {
            $scope.checkSupplierValidation = false;
        }

        if (!_.isEmpty(event.programname)) {
            form.region.$setValidity("eventRegion", false);
            if (_.isArray(event['regions']) && event['regions'].length > 0) {
             //  $scope.checkValidation = false;
                form.region.$setValidity("eventRegion", true);
            }
        } else {
            $scope.checkSupplierValidation = false;
            $scope.checkInitiativeValidation = false;
            $scope.checkValidation = false;
            form.region.$setValidity("eventRegion", true);
        }
        if (mode == "add") {
            $scope.onetimeEvent = event;
        } else {
            $scope.onetimeeventedit = event;
        }
    };

    var start = "";
    $scope.restrictDates = function (mode, form) {
        var startDate = "";
        var endDate = "";
        if (mode == "add") {
            startDate = $scope.onetimeEvent.startDate;
            endDate = $scope.onetimeEvent.endDate;
        } else if (mode == "edit") {
            startDate = $scope.onetimeeventedit.startDate;
            endDate = $scope.onetimeeventedit.endDate;
        }
        var today = new Date();
        today.setHours(00, 00, 0, 0);
        var date = new Date(startDate);
        form.eventStartDate.$setValidity("onetimeEventStartDate", false);
        if (date >= today) {
            form.eventStartDate.$setValidity("onetimeEventStartDate", true);
        }

        if (startDate) {
            start = startDate;
            endDate = start;
            if (startDate <= endDate) {
                form.eventEndDate.$setValidity("onetimeEventEndDate", true);
            } else {
                form.eventEndDate.$setValidity("onetimeEventEndDate", false);
            }
        }
        if (mode == "add") {
            $scope.onetimeEvent.startDate = startDate;
            $scope.onetimeEvent.endDate = endDate;
        } else {
            $scope.onetimeeventedit.startDate = startDate;
            $scope.onetimeeventedit.endDate = endDate;
        }
    };

    $scope.restrictEndDates = function (mode, form) {
        var startDate = "";
        var endDate = "";
        if (mode == "add") {
            startDate = $scope.onetimeEvent.startDate;
            endDate = $scope.onetimeEvent.endDate;
        } else if (mode == "edit") {
            startDate = $scope.onetimeeventedit.startDate;
            endDate = $scope.onetimeeventedit.endDate;
        }
        if (endDate) {
            endDate = endDate;
        }
        if (startDate <= endDate) {
            form.eventEndDate.$setValidity("onetimeEventEndDate", true);
        } else {
            form.eventEndDate.$setValidity("onetimeEventEndDate", false);
        }
        if (mode == "add") {
            $scope.onetimeEvent.startDate = startDate;
            $scope.onetimeEvent.endDate = endDate;
        } else {
            $scope.onetimeeventedit.startDate = startDate;
            $scope.onetimeeventedit.endDate = endDate;
        }
    };

    $scope.checkEventTime = function (form, startTime, endTime) {
        if (endTime == startTime) {
            form.endTime.$setValidity("invalidEventTime", true);
        } else {
            if (endTime <= startTime) {
                form.endTime.$setValidity("invalidEventTime", false);
            } else {
                form.endTime.$setValidity("invalidEventTime", true);
            }
        }
    };


    $scope.onetimeEvent = {};
    $scope.addOneTimeEvent = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if ($scope.onetimeEvent.programname == undefined) {
            $scope.checkValidation = false;
            $scope.checkSupplierValidation = false;
            $scope.checkInitiativeValidation = false;
        }
        if (!_.isEmpty($scope.onetimeEvent.programname)) {
            $scope.checkValidation = true;
            $scope.checkSupplierValidation = true;
            $scope.checkInitiativeValidation = true;
        }
        if (!_.isEmpty($scope.onetimeEvent.initiativename)) {
            $scope.checkInitiativeValidation = false;
        }
        if (!_.isEmpty($scope.onetimeEvent.supplier)) {
            $scope.checkSupplierValidation = false;
        }
        if (form.$valid && !$scope.checkInitiativeValidation && !$scope.checkSupplierValidation) {
            _.forEach($scope.prcntsList, function (prnt, key) {
                if (prnt.prcntID == "" && prnt.prcntEmail == "") {
                    $scope.onetimeEvent.participants = [];
                } else {
                    $scope.onetimeEvent.participants = angular.copy($scope.prcntsList);
                }
            })
            $scope.onetimeEvent.recipient = $scope.RecipientList;
            $scope.onetimeEvent.timeOffset = $scope.getTimeZone();
            $http.post('onetimeevent', $scope.onetimeEvent).then(function (res) {
                toaster.pop({
                    type: 'success',
                    body: 'One Time Event added successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.onetimeEvent = {};
                form.$setPristine();
                $scope.checkValidation = false;
                $scope.checkSupplierValidation = false;
                $scope.$broadcast('show-errors-reset');
                $state.go("programming.view_one_time_event");
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during one time Event insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };
    
    $scope.disableNftEmail = false;
    $scope.onetimeeventedit = {};
    $scope.editOneTimeEvent = function (id) {
        var start = id.substring(0, 24);
        var event = id.substring(50, 55);
        if (event.indexOf('true') == 0) {
            toaster.pop({
                type: 'warning',
                body: '"Already this event has been cancelled ',
                showCloseButton: true,
                timeout: 3000
            });
        } else {
            start = moment(start).format("YYYY-MM-DD");
            var today = new Date().toISOString().slice(0, 10);
            const diffInMs = new Date(today) - new Date(start);
            const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
            if (!(today < start) ||  diffInDays == -1) {
                toaster.pop({
                    type: 'warning',
                    body: '"You can only edit this event 24 hours before expiry',
                    showCloseButton: true,
                    timeout: 2000
                });
            } else {
                $scope.initiativelookups =[];
                $scope.suppliers = [];
                $scope.regions = [];
                $http.get('/onetimeevent/' + id).success(function (response) {
                    $scope.onetimeeventedit = response;
                    if($scope.onetimeeventedit.isNftEmail){
                        $scope.disableNftEmail = true;
                    } else{
                        $scope.disableNftEmail = false;
                    }
                    $scope.onetimeeventedit.startDate = $filter('dateFormat')($scope.onetimeeventedit.startDate);
                    $scope.onetimeeventedit.endDate = $filter('dateFormat')($scope.onetimeeventedit.endDate);
                    $scope.onetimeeventedit.startTime = new Date($scope.onetimeeventedit.startTime);
                    $scope.onetimeeventedit.endTime = new Date($scope.onetimeeventedit.endTime);
                    $scope.onetimeeventedit.expenses = $scope.onetimeeventedit.expenses;
                    $scope.RecipientList = $scope.onetimeeventedit.recipient;
                    var lastItem = $scope.prcntsList.length - 1;
                    $scope.prcntsList.splice(lastItem);
                    if ($scope.onetimeeventedit.participants.length - 1 < 0) {
                        $scope.prcntsList.push({prcntID: '', prcntEmail: ''});
                    } else {
                        $scope.prcntsList = $scope.onetimeeventedit.participants
                    }
                    if(!_.isEmpty($scope.onetimeeventedit.supplier)){
                        $scope.getRegionBySupplier($scope.onetimeeventedit.supplier, function (regions) {
                            if ($scope.onetimeeventedit.regions.length == $scope.setRegions.length) {
                                $scope.regions.splice(0, 1);
                                $scope.regions = [];
                                $scope.regions = $scope.actualRegions;
                                if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                                    $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
                                }
                            }
                            if (regions) {
                                $scope.getInitiativeLookupByProgram($scope.onetimeeventedit.programname, function (msg) {
                                    if (msg == 'success') {
                                         $state.go("programming.edit_one_time_event");
                                    } else {
                                        toaster.pop({
                                            type: 'error',
                                            body: 'Error occurred during getting one time event',
                                            showCloseButton: true,
                                            timeout: 2000
                                        });
                                    }
                                });
                            } else {
                                toaster.pop({
                                    type: 'error',
                                    body: 'Error occurred during getting one time event',
                                    showCloseButton: true,
                                    timeout: 5000
                                });
                            }
                        });
                    } else {
                        $state.go("programming.edit_one_time_event");
                    }
                });
            }
        }
    };


    $scope.viewOneTimeEvent = function (id) {
        $http.get('/onetimeevent/viewinfo/' + id).success(function (response) {
            $scope.oneTimeEventView = response;
            $scope.$watch('hour', function(newValue) {
                $scope.oneTimeEventView.startTime = {
                    hour:new Date(response.startTime).getHours(),
                    min:new Date(response.endTime).getMinutes()
                };
                var value = $scope.oneTimeEventView.startTime;
                $scope.oneTimeEventView.startTime =  (value.hour >= 13 ? (value.hour - 12) : (value.hour)) + ":" + (value.min < 10 ? '0' : '') + value.min + (value.hour > 11 ? 'pm' : 'am')
            });
            $scope.$watch('hour', function(newValue) {
                $scope.oneTimeEventView.endTime = {
                    hour:new Date(response.endTime).getHours(),
                    min:new Date(response.endTime).getMinutes()
                };
                var value = $scope.oneTimeEventView.endTime;
                $scope.oneTimeEventView.endTime =  (value.hour >= 13 ? (value.hour - 12) : (value.hour)) + ":" + (value.min < 10 ? '0' : '') + value.min + (value.hour > 11 ? 'pm' : 'am')
            });
            $scope.oneTimeEventView = response;
            $state.go("programming.view_one_time_events");
        });
    }

   // $scope.checkValidation = false;
    $scope.Updateonetimeevent = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if ($scope.onetimeeventedit.programname == undefined) {
            $scope.checkValidation = false;
            $scope.checkSupplierValidation = false;
            $scope.checkInitiativeValidation = false;
        }
        if (!_.isEmpty($scope.onetimeeventedit.programname)) {
            $scope.checkValidation = true;
            $scope.checkSupplierValidation = true;
            $scope.checkInitiativeValidation = true;
        }
        if(!$scope.checkValidation && $scope.onetimeeventedit.regions.length == 0) {
            form.region.$setValidity("eventRegion", true);
        }

        if (!_.isEmpty($scope.onetimeeventedit.initiativename)) {
            $scope.checkInitiativeValidation = false;
        }
        if (!_.isEmpty($scope.onetimeeventedit.supplier)) {
            $scope.checkSupplierValidation = false;
        }
        if (form.$valid && !$scope.checkInitiativeValidation && !$scope.checkSupplierValidation) {
            _.forEach($scope.prcntsList, function (prnt, key) {
                if (prnt.prcntID == "" && prnt.prcntEmail == "") {
                    $scope.onetimeeventedit.participants = [];
                } else {
                    $scope.onetimeeventedit.participants = angular.copy($scope.prcntsList);
                }
            })
            $scope.onetimeeventedit.recipient = $scope.RecipientList;
            $scope.onetimeeventedit.timeOffset = $scope.getTimeZone();
            $http.put('/onetimeevent', $scope.onetimeeventedit).then(function (resp) {
                $scope.onetimeeventedit = {};
                $scope.initiativelookups = [];
                $scope.suppliers = [];
                $state.go("programming.view_one_time_event");
                toaster.pop({
                    type: 'success',
                    body: 'One time event updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during one time event updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    }


    $scope.cancelOneTimeEvent = function (id) {
        var start = id.substring(0, 24);
        var event = id.substring(50, 55);
        if (event.indexOf('true') == 0) {
            toaster.pop({
                type: 'warning',
                body: '"Already this event has been cancelled ',
                showCloseButton: true,
                timeout: 3000
            });
        } else {
            start = moment(start).format("YYYY-MM-DD");
            var today = new Date().toISOString().slice(0, 10);
            const diffInMs   = new Date(today) - new Date(start);
             const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
            if (!(today < start)) {
                toaster.pop({
                    type: 'warning',
                    body: '"You can only cancel this event before its expiry',
                    showCloseButton: true,
                    timeout: 2000
                });
            } else {
                ConfirmOnDelete.confirm("Are you sure you want to cancel the one time event?", function (data) {
                    if (data) {
                        $http.get('/cancel/onetimeevent/' + id).success(function (response) {
                            toaster.pop({
                                type: 'success',
                                body: 'One time event cancelled successfully.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                            $state.transitionTo($state.current, $stateParams, {
                                reload: true,
                                inherit: false,
                                notify: true
                            });
                            $scope.$broadcast('show-errors-reset');
                        }, function (err) {
                            toaster.pop({
                                type: 'error',
                                body: err.data.message || 'Error occurred during cancel one time event.',
                                showCloseButton: true,
                                timeout: 2000
                            });
                        });
                    }
                })
            }
        }
    }

    $scope.dtOptionsADService = DTOptionsBuilder.newOptions()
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
            {extend: 'csv', title: 'Reentry Initiatives',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Reentry Initiatives',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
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
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });

    $scope.dtColumnsADService = [
        DTColumnBuilder.newColumn('track').withTitle('Issue Date').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('programname').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativename').withTitle('Service Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Regions').renderWith(function(data) {
            return data.regions.toString();
        }).withOption('defaultContent', ' '),

        //DTColumnBuilder.newColumn('phone').withTitle('Service Contact Phone').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('cost').withTitle('Cost per Client').withOption('defaultContent', ' ').renderWith(function(data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('cost').withTitle('Total Cost').withOption('defaultContent', ' ').renderWith(function(data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withOption('defaultContent', ' '),

        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function(data) {
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Reentry Adhoc Service' onclick='angular.element(this).scope().initiativeView(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-eye-open'></i></button>" +
                "<button type='button' access='initiatives.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Reentry Adhoc Service' onclick='angular.element(this).scope().editInitiative(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-edit'></i></button>" +
                "<button type='button' access='initiatives.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Reentry Adhoc Service' onclick='angular.element(this).scope().deleteInitiative(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-remove'></i> </button>";

        }
        )
    ];

    $scope.dtInstanceADService = {};

    $scope.dtInstanceADSCall = function(instance) {
        $scope.dtInstanceADService = instance;
    };

    //lookup values
    $scope.serviceTypes = [];
    LookupService.getAllAdhocServiceType().then(function (res) {
        $scope.serviceTypes = res.data;
    });

    $scope.dtOptionsAS = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/adhocservice',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                _.forEach(res, function (response) {
                    if (response.startTime !== null) {
                        response.startTime = {
                            hour: new Date(response.startTime).getHours(),
                            min: new Date(response.startTime).getMinutes()
                        };
                        response.startTime = (response.startTime.hour >= 13 ? (response.startTime.hour - 12) : (response.startTime.hour)) + ":" + (response.startTime.min < 10 ? '0' : '') + response.startTime.min + (response.startTime.hour > 11 ? 'pm' : 'am')
                    } else {
                        response.startTime = "";
                    }
                    if (response.endTime !== null) {
                        response.endTime = {
                            hour: new Date(response.endTime).getHours(),
                            min: new Date(response.endTime).getMinutes()
                        };
                        response.endTime = (response.endTime.hour >= 13 ? (response.endTime.hour - 12) : (response.endTime.hour)) + ":" + (response.endTime.min < 10 ? '0' : '') + response.endTime.min + (response.endTime.hour > 11 ? 'pm' : 'am')
                    } else {
                        response.endTime = "";
                    }
                })
                return res;
            },
            error: function (res) {
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Adhoc Service',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Adhoc Service',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])

        .withOption('order', [])
        .withOption('search', {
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
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });
    $scope.dtColumnsAS = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.clientName.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Region').renderWith(function (data) {
            return data.serviceRegion.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Type').renderWith(function (data) {
            return data.services;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Issue Date').renderWith(function (data) {
            return data.serviceIssueDate;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Start Time').renderWith(function (data) {
            return data.startTime;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Time').renderWith(function (data) {
            return data.endTime;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var event = data.cancelEvent;
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Adhoc Service' onclick='angular.element(this).scope().viewAdhocService(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-eye-open'></i></button>" +
                "<button type='button'  access='adhoc_services.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit adhoc service' onclick='angular.element(this).scope().editAdhocService(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-edit'></i></button>" +
                "<button type='button'  access='adhoc_services.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete adhoc service' onclick='angular.element(this).scope().deleteAdhocService(this.value)' value='" + data._id + "'><i class='glyphicon glyphicon-remove'></i> </button>";

        })
    ];

    $scope.dtInstanceADHOC = {};
    $scope.dtInstanceADHOCSCall = function (instance) {
        $scope.dtInstanceADHOC = instance;
    }

    $scope.dtInstanceADHOCSCall.reloadData = function () {
        $scope.dtInstanceADHOC._renderer.rerender();
    };


    $scope.viewAdhocServices = function () {
        if (!_.isEmpty($scope.serviceRegions)) {
            $scope.serviceRegions = [];
            $scope.serviceRegions = $scope.actualserviceRegions;
            if ($scope.serviceRegions[$scope.serviceRegions.length - 1]._id == "Remove All") {
                $scope.serviceRegions.pop();
            }
            if ($scope.serviceRegions[0]._id !== "All") {
                $scope.serviceRegions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            $scope.serviceRegions = [];
        }
        $scope.allCosts = [{"costType": '', "cost": ''}];
        // $scope.editAdhocServiceedit
        $state.go("programming.participant_adhoc_services");
    };
    $scope.adhocServices.totalCost = 0;
    $scope.updateTotalCost = function () {
        var cost = 0;
        _.forEach($scope.allCosts, function (val) {
            if (val.cost) {
                cost += parseFloat(val.cost); // Use parseFloat for decimal values
            }
        });
        $scope.adhocServices.totalCost = cost.toFixed(2);
        $scope.editAdhocServiceedit.totalCost = Math.round(cost);
        /* $scope.adhocServices.totalCent = cost* 100;
         $scope.editAdhocServiceedit.totalCent = cost* 100;
         // $scope.convertToCents($scope.adhocServices.totalCent);
         var totalCost = parseFloat($scope.adhocServices.totalCost);
         form.totalCost.$setValidity("cost", cost <= totalCost);
         $scope.isInvalid = cost > totalCost;*/

    };


    $scope.allCosts = [{"costType": '', "cost": ''}];
    $scope.addCostType = function (costs, form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            var len = $scope.allCosts.length;
            var arrLength = (_.filter($scope.allCosts, {
                'costType': costs.costType,
                'cost': costs.cost,
            })).length;
            /*var dupFieldCheck = (costs.costType || costs.cost);
            if (!dupFieldCheck) {
                return false;
            } else if (arrLength > 1) {
                alert('Duplicate not allowed');
                var lastItem = $scope.allCosts.length - 1;
                $scope.allCosts[lastItem] = ({costType: '', cost: ''});
                return false;
            } else {*/
            $scope.updateTotalCost();
            if (len < 10) {
                $scope.allCosts.push({costType: '', cost: ''});
                return true;
            } else {
                alert('Maximum length reached');
            }
            // }
        }
    };
    $scope.removeCost = function (index) {
        $scope.allCosts.splice(index, 1);
        if ($scope.allCosts.length === 0) {
            $scope.allCosts.push({costType: '', cost: ''});
        }
        $scope.updateTotalCost();
    };

    // $scope.services = [{"services":'Bus Ticket Issue'},{"services": 'Health Kit Issue'}, {"services":'Food Cupouns'}];

    $scope.addAdhocService = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.adhocServices.allCosts = $scope.allCosts;
            $scope.adhocServices.userID = $rootScope.currentUser.user._id;
            $scope.adhocServices.clientID = $rootScope.currentUser.user.client.clientID;
            $scope.adhocServices.timeOffset = $scope.getTimeZone();
            $http.post('adhocservice', $scope.adhocServices).then(function (res) {
                if (res.data.message == 'Already exists') {
                    toaster.pop({
                        // type: 'warning',
                        body: 'data already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                } else {
                    $scope.reset();
                    $state.go("programming.view_adhoc_services");
                    toaster.pop({
                        type: 'success',
                        body: 'Adhoc service added successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.adhocServices = {};
                    $scope.allCosts = [{"costType": '', "cost": ''}];
                    form.$setPristine();
                    $scope.$broadcast('show-errors-reset');
                }
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during initiative adhoc service insertion.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

    $scope.editAdhocServiceedit = {};
    $scope.editAdhocService = function (id) {
        $http.get('/adhocservice/' + id).success(function (response) {
            $scope.editAdhocServiceedit = response;
            if ($scope.editAdhocServiceedit) {
                $scope.editAdhocServiceedit.serviceIssueDate = $filter('dateFormat')($scope.editAdhocServiceedit.serviceIssueDate);
                if ($scope.editAdhocServiceedit.startTime !== undefined) {
                    $scope.editAdhocServiceedit.startTime = new Date($scope.editAdhocServiceedit.startTime);
                } else {
                    $scope.editAdhocServiceedit.startTime = "";
                }
                if ($scope.editAdhocServiceedit.endTime !== undefined) {
                    $scope.editAdhocServiceedit.endTime = new Date($scope.editAdhocServiceedit.endTime);
                } else {
                    $scope.editAdhocServiceedit.endTime = "";
                }
                $scope.allCosts = $scope.editAdhocServiceedit.allCosts;
                $state.go("programming.edit_adhoc_services");
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting adhoc service',
                    showCloseButton: true,
                    timeout: 5000
                });
            }

        })
    };

    $scope.viewAdhocService = function (id) {
        $http.get('/adhocservice/viewinfo/' + id).success(function (response) {
            $scope.adhocServiceView = response;
            $scope.$watch('hour', function (newValue) {
                if ($scope.adhocServiceView.startTime !== null) {
                    $scope.adhocServiceView.startTime = {
                        hour: new Date(response.startTime).getHours(),
                        min: new Date(response.endTime).getMinutes()
                    };
                    var value = $scope.adhocServiceView.startTime;
                    $scope.adhocServiceView.startTime = (value.hour >= 13 ? (value.hour - 12) : (value.hour)) + ":" + (value.min < 10 ? '0' : '') + value.min + (value.hour > 11 ? 'pm' : 'am')
                } else {
                    $scope.adhocServiceView.startTime = "";
                }
            });
            $scope.$watch('hour', function (newValue) {
                if ($scope.adhocServiceView.endTime !== null) {
                    $scope.adhocServiceView.endTime = {
                        hour: new Date(response.endTime).getHours(),
                        min: new Date(response.endTime).getMinutes()
                    };
                    var value = $scope.adhocServiceView.endTime;
                    $scope.adhocServiceView.endTime = (value.hour >= 13 ? (value.hour - 12) : (value.hour)) + ":" + (value.min < 10 ? '0' : '') + value.min + (value.hour > 11 ? 'pm' : 'am')
                } else {
                    $scope.adhocServiceView.endTime = "";
                }
            });
            if ($scope.adhocServiceView) {
                $state.go("programming.view_adhoc_service");
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting adhoc service',
                    showCloseButton: true,
                    timeout: 5000
                });
            }
        });
    }

    $scope.UpdateAdhocService = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.editAdhocServiceedit.timeOffset = $scope.getTimeZone();
            $http.put('/adhocservice', $scope.editAdhocServiceedit).then(function (resp) {
                $scope.editAdhocServiceedit = {};
                $state.go("programming.view_adhoc_services");
                toaster.pop({
                    type: 'success',
                    body: 'Adhoc Services updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.allCosts = [];
                $scope.$broadcast('show-errors-reset');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during one time event updation.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };
    $scope.deleteAdhocService = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to delete adhoc service?", function (data) {
            if (data) {
                $http.delete('/adhocservice/' + id).then(function (response) {
                    toaster.pop({
                        type: 'success',
                        body: 'Adhoc Services deleted successfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.dtInstanceADHOC.reloadData();
                }, function (err) {
                    toaster.pop({
                        type: err.data.status || 'error',
                        body: err.data.message || 'Something went wrong!',
                        showCloseButton: true,
                        timeout: 5000
                    });
                });
            }
            ;
        });
    };

    $scope.resetAdhocServicesform = function (id) {
        $scope.adhocServices = {};
        $scope.allCosts = [];
    }
};

angular
    .module('reentry')
    .controller('programmingCtrl', programmingCtrl);
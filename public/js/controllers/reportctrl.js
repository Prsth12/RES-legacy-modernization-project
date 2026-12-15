function reportsCtrl($scope, $rootScope, $http, $compile, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, toaster, $state,ParticipantService, $window, ConfirmOnDelete, $filter, $controller, ExportService,LookupService) {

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
    $scope.ID=$rootScope.user.client.clientName;
    $scope.productivity = {};
    $scope.adhocService = {};
    $scope.assessmentAllParticipants = [];
    $scope.assessmentExport = {};
    var minYear = 1900;
    var maxYear = 2040;
    $scope.currentYear = new Date().getFullYear().toString();

    for (var i = minYear; i < maxYear + 1; i++) {
        $scope.years.push(i);
    }

    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'ReentrySoftwareData'},
            {extend: 'excel', title: 'ReentrySoftwareData'}
//            {extend: 'pdf', title: 'Custom Report'}
        ]).withOption('search', {
            smart: false
        });

    $scope.dtColumnDefs = [
        //DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap')
    ];


    $scope.setPDFOrientation = function (orient) {
        $scope.pdfOrientation = orient;
    };
    $scope.setPDFPageSize = function (size) {
        $scope.pdfPage = size;
    };

    $scope.dateValidate = function (form) {
        $scope.iStartDate = $rootScope.stringToDateConversion($scope.productivity.startDate);
        $scope.iEndDate = $rootScope.stringToDateConversion($scope.productivity.endDate);
        form.startDate.$setValidity("prodStartDate", true);
        form.endDate.$setValidity("prodEndDate", true);
        if($scope.iStartDate && $scope.iEndDate){
            if($scope.iStartDate < $scope.iEndDate ){
                form.startDate.$setValidity("prodStartDate", true);
                form.endDate.$setValidity("prodEndDate", true);
            }else{
                form.startDate.$setValidity("prodStartDate", false);
                form.endDate.$setValidity("prodEndDate", false);
            }
        }
        $scope.showProductivityReport=false;
    };
    $scope.attendancedateValidator = function (form) {
        $scope.iStartDate = $rootScope.stringToDateConversion($scope.attendanceInitiative.startDate);
        $scope.iEndDate = $rootScope.stringToDateConversion($scope.attendanceInitiative.endDate);
        form.startDate.$setValidity("attendanceStartDate", true);
        form.endDate.$setValidity("attendanceEndDate", true);
        if($scope.iStartDate && $scope.iEndDate){
            if($scope.iStartDate < $scope.iEndDate ){
                form.startDate.$setValidity("attendanceStartDate", true);
                form.endDate.$setValidity("attendanceEndDate", true);
            }else{
                form.startDate.$setValidity("attendanceStartDate", false);
                form.endDate.$setValidity("attendanceEndDate", false);
            }
        }
        $scope.showInitiativeReport = false;
    };
    var vm = this;
    vm.dataTableURLParams = {};
    vm.dataTableURLParams.isExcel = false;
    //General report- Participant Contact Listing datatable options
    vm.dtOptionsPCL = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/contactlist/',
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"addresses": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"addresses": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"phone": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"phone": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"email": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"email": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/contactlist/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'Reentry Client Contacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/contactlist/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client Contacts', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Client Contacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/contactlist/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client Contacts', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Client Contacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/contactlist/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client Contacts', '', '', 'Excel', data);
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

    vm.dtColumnsPCL = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('addresses').withTitle('Current Address').withOption('name', 'addresses').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('phone').withTitle('Phone Number').withOption('name', 'phone').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('email').withTitle('Email Address').withOption('name', 'email').withOption('defaultContent', ' ')
    ];

    vm.dtColumnsPDR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('gender').withTitle('Gender').withOption('name', 'gender').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('race').withTitle('Race').withOption('name', 'race').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('veteran').withTitle('Veteran').withOption('name', 'veteran').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('maritalstatus').withTitle('Marital Status').withOption('name', 'maritalstatus').withOption('defaultContent', ' '),
        // DTColumnBuilder.newColumn('serviceRegions').withTitle('Service Regions').withOption('name', 'serviceRegions').withOption('defaultContent', ' ')
        DTColumnBuilder.newColumn(null).withTitle('Service Regions').renderWith(function (data) {
            var region = "";
            region = region + '<p>' + data.serviceRegions.join(", ") + '     </p>';
            return region;
        }).withOption('defaultContent', ' ')
    ];

    function createdRow(row, data, dataIndex) {
        $compile(angular.element(row).contents())($scope);
    }

    //General report- Demographic datatable options
    vm.dtOptionsPDR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/participantsdemographic/',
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
                    d.sort = {"gender": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"gender": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"race": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"race": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"veteran": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"veteran": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"maritalstatus": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"maritalstatus": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"serviceRegions": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"serviceRegions": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/participantsdemographic/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'Reentry Client Demographics',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/participantsdemographic/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client Demographics', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Client Demographics',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/participantsdemographic/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client Demographics', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Client Demographics',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/participantsdemographic/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client Demographics', '', '', 'Excel', data);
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

    //General report- Homeplan datatable options
    vm.dtOptionsHPR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/homeplan/',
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
                    d.sort = {"contactname": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"contactname": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"phone": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"phone": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"city": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"city": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"state": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"state": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"zip": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"zip": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"relationship": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"relationship": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/homeplan/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'Reentry Client HomePlans',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/homeplan/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client HomePlans', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Client HomePlans',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/homeplan/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client HomePlans', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Client HomePlans',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/homeplan/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client HomePlans', '', '', 'Excel', data);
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

    vm.dtColumnsHPR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('contactname').withTitle('Contact Name').withOption('name', 'contactname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('phone').withTitle('Phone').withOption('name', 'phone').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('city').withTitle('City').withOption('name', 'city').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state').withTitle('State').withOption('name', 'state').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('zip').withTitle('Zip').withOption('name', 'zip').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('relationship').withTitle('Relationship to Contact').withOption('name', 'relationship').withOption('defaultContent', ' ')
    ];

    //General report- CJH datatable options
    vm.dtOptionsCJH = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/criminaljusticereport/',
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"status": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"status": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"crimetype": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"crimetype": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"subcrimetype": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"subcrimetype": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"offensedate": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"offensedate": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"convictionordismissaldate": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"convictionordismissaldate": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/criminaljusticereport/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'Reentry Client CJHs',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/criminaljusticereport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client CJHs', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Client CJHs',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/criminaljusticereport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client CJHs', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Client CJHs',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/criminaljusticereport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Client CJHs', '', '', 'Excel', data);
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

    vm.dtColumnsCJH = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('name', 'status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('crimetype').withTitle('Type of Crime').withOption('name', 'crimetype').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('subcrimetype').withTitle('Sub Type of Crime').withOption('name', 'subcrimetype').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('offensedate').withTitle('Date of Offense').withOption('name', 'offensedate').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('convictionordismissaldate').withTitle('Date of Conviction to Contact').withOption('name', 'convictionordismissaldate').withOption('defaultContent', ' ')
    ];

    //custom report datatable options
    $scope.dtOptionsCR = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp');

    //program budget report datatable options
    $scope.dtOptionsPBR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/programbudget',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Program Budgets'},
            {extend: 'excel', title: 'Reentry Program Budgets'},
            {
                extend: 'pdf', title: 'Reentry Program Budgets',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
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

    $scope.dtColumnsPBR = [
        DTColumnBuilder.newColumn(null).withTitle('Program/Initiative').renderWith(function (data, type, full) {
            return data.programName + '/' + data.initiativeName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplierName').withTitle('Partner').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('programCost').withTitle('Program Cost').renderWith(function (data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('numberAssigned').withTitle('Number Assigned').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('totalBudget').withTitle('Total Budget').renderWith(function (data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('utilizedBudget').renderWith(function (data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withTitle('Budget Utilized').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('remainingBudget').renderWith(function (data, type, full) {
            return $filter('currency')(data, '$', 2);
        }).withTitle('Budget Remaining').withOption('defaultContent', ' ')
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
            error: function (res) {

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Need Report'},
            {extend: 'excel', title: 'Reentry Need Report'},
            {
                extend: 'pdf', title: 'Reentry Need Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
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

    $scope.dtColumnsNR = [
        DTColumnBuilder.newColumn('service').withTitle('Service').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiativename').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('suppliername').withTitle('Partner').withOption('defaultContent', ' '),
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
            error: function (res) {

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Utilizations'},
            {extend: 'excel', title: 'Reentry Utilizations'},
            {
                extend: 'pdf', title: 'Reentry Utilizations',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }])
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

    $scope.dtColumnsUR = [
        DTColumnBuilder.newColumn('suppliername').withTitle('Partner').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('programname').withTitle('Service').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('assigned').withTitle('Assigned').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('availableCapacity').withTitle('Available').withOption('defaultContent', ' ')
    ];

    //Completion report datatable options
    vm.dtOptionsCMPLR = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/completionreport/',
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"initiative": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"initiative": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"track": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"track": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"completedAt": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"completedAt": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/completionreport/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'Reentry Completions',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/completionreport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Completions', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Completions',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/completionreport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Completions', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Completions',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/completionreport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Completions', '', '', 'Excel', data);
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

    vm.dtColumnsCMPLR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('name', 'initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('name', 'track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('completedAt').withTitle('Completion Date').withOption('name', 'completedAt').withOption('defaultContent', ' ')
    ];


    //Recidivism by offense report datatable options
    $scope.dtOptionsRBOR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/recidivismbyoffense',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Recidivism LikeCrimes'},
            {extend: 'excel', title: 'Reentry Recidivism LikeCrimes'},
            {
                extend: 'pdf', title: 'Reentry Recidivism LikeCrimes',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }

            }
        ])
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

    $scope.dtColumnsRBOR = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.firstname + " " + data.lastname;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('crimetype').withTitle('Type of Crime').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Offense').renderWith(function (data) {
            return $filter('dateFormat')(data.offensedate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Conviction').renderWith(function (data) {
            return $filter('dateFormat')(data.cddate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('sentence').withTitle('Sentence').withOption('defaultContent', ' ')
    ];

    //Attendance report- Attendance datatable options
    $scope.attendance = {};
    $scope.attendance.tempParams = [];
    $scope.attendanceReport = [];

    $scope.attendanceBydateValidator = function (form) {
        $scope.showAttendanceDT = false;
        $scope.iStartDate = $rootScope.stringToDateConversion($scope.attendance.startDate);
        $scope.iEndDate = $rootScope.stringToDateConversion($scope.attendance.endDate);
        form.startDate.$setValidity("attendanceStartDate", true);
        form.endDate.$setValidity("attendanceEndDate", true);
        if($scope.iStartDate && $scope.iEndDate){
            if($scope.iStartDate < $scope.iEndDate ){
                form.startDate.$setValidity("attendanceStartDate", true);
                form.endDate.$setValidity("attendanceEndDate", true);
            }else{
                form.startDate.$setValidity("attendanceStartDate", false);
                form.endDate.$setValidity("attendanceEndDate", false);
            }
        }
    };

    $scope.dtOptionsATR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/attendancereport/',
            type: 'GET',
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                if($scope.attendance.category === 'attendnceRprtByDate'||$scope.attendance.category === 'attendnceRprtByService') {
                    api.ajax.url(
                        '/reports/attendancereport/' + $scope.attendance.startDate + '/' +  $scope.attendance.endDate+'/' + $scope.attendance.category + '/' + JSON.stringify($scope.attendance.tempParams)
                    );
                } else {
                    api.ajax.url(
                        '/reports/attendancereport/' +  $scope.attendance.category + '/' + JSON.stringify($scope.attendance.tempParams)
                    );
                }
            },
            error: function (res) {

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Attendances'},
            {extend: 'excel', title: 'Reentry Attendances'},
            {
                extend: 'pdf', title: 'Reentry Attendances',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }

            }
        ])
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
            },{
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
            }
            ]
        });

    $scope.dtColumnsATR = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.firstname + " " + data.lastname;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('servicetype').withTitle('Service Type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Partner').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('defaultContent', ' '),
        // DTColumnBuilder.newColumn('course').withTitle('Course Title').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('present').withTitle('No. of Days Attended').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('absent').withTitle('No. of Days Absent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('recordedBy').withTitle('Recorded By').withOption('defaultContent', ' '),
    ];

    $scope.dtInstanceATR = function (instance) {
        $scope.instanceATR = instance;
    }

    //Case Load report- Case Load datatable options
    vm.dtOptionsCLR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/caseloadreport/',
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"userName": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"userName": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"role": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"role": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"isActive": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"isActive": -1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/caseloadreport/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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

                type: 'select',
                values: [{
                    value: true, label: 'Active'
                }, {
                    value: false, label: 'Inactive'
                }]
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'Reentry Case Loads',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/caseloadreport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Case Loads', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'Reentry Case Loads',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/caseloadreport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Case Loads', '', '', 'CSV', data);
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
                text: "Excel", title: 'Reentry Client Contacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/caseloadreport/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('Reentry Case Loads', '', '', 'Excel', data);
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

    vm.dtColumnsCLR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('userName').withTitle('Assigned To').withOption('name', 'userName').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('role').withTitle('Supervision Level').withOption('name', 'role').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Client Status').renderWith(function (data, type, full) {
            return (data.isActive === 'Active') ? "<span class='label label-success'>Active</span>" : (data.isActive === 'Inactive') ? "<span class='label label-warning'>Inactive</span>" : '';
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
            error: function (res) {

            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Recidivism_AllCrimes'},
            {extend: 'excel', title: 'Recidivism_AllCrimes'},
            {
                extend: 'pdf', title: 'Recidivism_AllCrimes',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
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
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });

    $scope.dtColumnsACR = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.firstname + " " + data.lastname;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('crimetype').withTitle('Type of Crime').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Offense').renderWith(function (data) {
            return $filter('dateFormat')(data.offensedate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date of Conviction').renderWith(function (data) {
            return $filter('dateFormat')(data.cddate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('sentence').withTitle('Sentence').withOption('defaultContent', ' ')
    ];


    //Case Notes report- Case Notes datatable options

    $scope.caseNotes = {};
    $scope.caseNotes.prcntsCNR = [];

    vm.dtOptionsCNRA = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/attendance/',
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"initiative": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"initiative": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"supplier": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"supplier": 1}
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
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"updatedname": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"updatedname": 1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                    d.sort = {"updateddate": -1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                    d.sort = {"updateddate": 1}
                }

                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/casenotesreport/attendance/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'CaseNotes_Attendances',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/attendance/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_Attendances', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'CaseNotes_Attendances',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/attendance/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_Attendances', '', '', 'CSV', data);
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
                text: "Excel", title: 'CaseNotes_Attendances',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/attendance/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_Attendances', '', '', 'Excel', data);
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
    vm.viewcaseNote = $scope.getcaseNotesByPrcnt;
    vm.dtColumnsCNRA = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('name', 'initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Partner').withOption('name', 'supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('name', 'track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('name', 'region').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updatedname').withTitle('Last Updated By').withOption('name', 'updatedname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updateddate').withTitle('Last Updated Date').withOption('name', 'updateddate').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Case Notes').notSortable().renderWith(function (data) {
            return '<button tooltip-placement="top-left" tooltip="View Case Notes" class="label-success" ng-click="showCase.viewcaseNote(\'' + data.attendanceID + '\')">View Case Notes</button>'
        }).withOption('defaultContent', ' ')
    ];

    vm.dtOptionsCNRCC = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/caseMgntReviews/' + JSON.stringify($scope.caseNotes.prcntsCNR),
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"notes": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"notes": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"topic": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"topic": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"timeSpent": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"timeSpent": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"contactType": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"contactType": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"date": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"date": 1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                    d.sort = {"anyRerrals": -1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                    d.sort = {"anyRerrals": 1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                    d.sort = {"additionalCost": -1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                    d.sort = {"additionalCost": 1}
                }
                if (d.order[0].column == 9 && d.order[0].dir == 'desc') {
                    d.sort = {"reviewer": -1}
                }
                if (d.order[0].column == 9 && d.order[0].dir == 'asc') {
                    d.sort = {"reviewer": 1}
                }
                if (d.order[0].column == 10 && d.order[0].dir == 'desc') {
                        d.sort = {"updatedname": -1}
                    }
               if (d.order[0].column == 10 && d.order[0].dir == 'asc') {
                        d.sort = {"updatedname": 1}
                    }

                if (d.order[0].column == 11 && d.order[0].dir == 'desc') {
                    d.sort = {"updateddate": -1}
                }
                if (d.order[0].column == 11 && d.order[0].dir == 'asc') {
                    d.sort = {"updateddate": 1}
                }


                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/casenotesreport/caseMgntReviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            },
            '10': {
                type: 'text'
            },
            '11': {
                type: 'text'
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'CaseNotes_ClientContacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/caseMgntReviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_ClientContacts', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'CaseNotes_ClientContacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/caseMgntReviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_ClientContacts', '', '', 'CSV', data);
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
                text: "Excel", title: 'CaseNotes_ClientContacts',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/caseMgntReviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_ClientContacts', '', '', 'Excel', data);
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

    vm.dtColumnsCNRCC = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('notes').withTitle('Case Notes').withOption('name', 'notes').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('topic').withTitle('Topic').withOption('name', 'topic').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('timeSpent').withTitle('Time Spent').withOption('name', 'timeSpent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('contactType').withTitle('Contact Type').withOption('name', 'contactType').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('date').withTitle('Date of Contact').withOption('name', 'date').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('anyRerrals').withTitle('Referral Needed').withOption('name', 'anyRerrals').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('additionalCost').withTitle('Additional Cost').withOption('name', 'additionalCost').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('reviewer').withTitle('Reviewer').withOption('name', 'reviewer').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updatedname').withTitle('Last Updated By').withOption('name', 'updatedname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updateddate').withTitle('Last Updated Date').withOption('name', 'updateddate').withOption('defaultContent', ' ')
    ];

    vm.dtOptionsCNRCR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/custodyreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR),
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"notes": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"notes": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"topic": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"topic": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"timeSpent": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"timeSpent": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"date": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"date": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"newArrest": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"newArrest": 1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                    d.sort = {"supervisionLevel": -1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                    d.sort = {"supervisionLevel": 1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                    d.sort = {"risk": -1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                    d.sort = {"risk": 1}
                }
                if (d.order[0].column == 9 && d.order[0].dir == 'desc') {
                    d.sort = {"additionalCost": -1}
                }
                if (d.order[0].column == 9 && d.order[0].dir == 'asc') {
                    d.sort = {"additionalCost": 1}
                }
                if (d.order[0].column == 10 && d.order[0].dir == 'desc') {
                    d.sort = {"reviewer": -1}
                }
                if (d.order[0].column == 10 && d.order[0].dir == 'asc') {
                    d.sort = {"reviewer": 1}
                }
                if (d.order[0].column == 11 && d.order[0].dir == 'desc') {
                    d.sort = {"updatedname": -1}
                }
                if (d.order[0].column == 11 && d.order[0].dir == 'asc') {
                    d.sort = {"updatedname": 1}
                }
                if (d.order[0].column == 12 && d.order[0].dir == 'desc') {
                    d.sort = {"updateddate": -1}
                }
                if (d.order[0].column == 12 && d.order[0].dir == 'asc') {
                    d.sort = {"updateddate": 1}
                }


                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/casenotesreport/custodyreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'CaseNotes_CustodyReviews',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/custodyreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_CustodyReviews', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'CaseNotes_CustodyReviews',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/custodyreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_CustodyReviews', '', '', 'CSV', data);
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
                text: "Excel", title: 'CaseNotes_CustodyReviews',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/custodyreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_CustodyReviews', '', '', 'Excel', data);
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

    vm.dtColumnsCNRCR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('notes').withTitle('Case Notes').withOption('name', 'notes').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('topic').withTitle('Topic').withOption('name', 'topic').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('timeSpent').withTitle('Time Spent').withOption('name', 'timeSpent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('date').withTitle('Date of Review').withOption('name', 'date').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('newArrest').withTitle('New Arrests').withOption('name', 'newArrest').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supervisionLevel').withTitle('Supervision Level').withOption('name', 'supervisionLevel').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('risk').withTitle('Risk of Recidivism').withOption('name', 'risk').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('additionalCost').withTitle('Additional Cost').withOption('name', 'additionalCost').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('reviewer').withTitle('Reviewer').withOption('name', 'reviewer').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updatedname').withTitle('Last Updated By').withOption('name', 'updatedname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updateddate').withTitle('Last Updated Date').withOption('name', 'updateddate').withOption('defaultContent', ' '),

    ];

    vm.dtOptionsCNRPR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/casenotesreport/programreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR),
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
                    d.sort = {"state_federal": -1}
                }
                if (d.order[0].column == 1 && d.order[0].dir == 'asc') {
                    d.sort = {"state_federal": 1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'desc') {
                    d.sort = {"notes": -1}
                }
                if (d.order[0].column == 2 && d.order[0].dir == 'asc') {
                    d.sort = {"notes": 1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'desc') {
                    d.sort = {"initiative": -1}
                }
                if (d.order[0].column == 3 && d.order[0].dir == 'asc') {
                    d.sort = {"initiative": 1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'desc') {
                    d.sort = {"supplier": -1}
                }
                if (d.order[0].column == 4 && d.order[0].dir == 'asc') {
                    d.sort = {"supplier": 1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'desc') {
                    d.sort = {"track": -1}
                }
                if (d.order[0].column == 5 && d.order[0].dir == 'asc') {
                    d.sort = {"track": 1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'desc') {
                    d.sort = {"region": -1}
                }
                if (d.order[0].column == 6 && d.order[0].dir == 'asc') {
                    d.sort = {"region": 1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'desc') {
                    d.sort = {"topic": -1}
                }
                if (d.order[0].column == 7 && d.order[0].dir == 'asc') {
                    d.sort = {"topic": 1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'desc') {
                    d.sort = {"timeSpent": -1}
                }
                if (d.order[0].column == 8 && d.order[0].dir == 'asc') {
                    d.sort = {"timeSpent": 1}
                }
                if (d.order[0].column == 9 && d.order[0].dir == 'desc') {
                    d.sort = {"date": -1}
                }
                if (d.order[0].column == 9 && d.order[0].dir == 'asc') {
                    d.sort = {"date": 1}
                }
                if (d.order[0].column == 10 && d.order[0].dir == 'desc') {
                    d.sort = {"type": -1}
                }
                if (d.order[0].column == 10 && d.order[0].dir == 'asc') {
                    d.sort = {"type": 1}
                }
                if (d.order[0].column == 11 && d.order[0].dir == 'desc') {
                    d.sort = {"additionalCost": -1}
                }
                if (d.order[0].column == 11 && d.order[0].dir == 'asc') {
                    d.sort = {"additionalCost": 1}
                }
                if (d.order[0].column == 12 && d.order[0].dir == 'desc') {
                    d.sort = {"reviewer": -1}
                }
                if (d.order[0].column == 12 && d.order[0].dir == 'asc') {
                    d.sort = {"reviewer": 1}
                }
                if (d.order[0].column == 13 && d.order[0].dir == 'desc') {
                    d.sort = {"updatedname": -1}
                }
                if (d.order[0].column == 13 && d.order[0].dir == 'asc') {
                    d.sort = {"updatedname": 1}
                }
                if (d.order[0].column == 14 && d.order[0].dir == 'desc') {
                    d.sort = {"updateddate": -1}
                }
                if (d.order[0].column == 14 && d.order[0].dir == 'asc') {
                    d.sort = {"updateddate": 1}
                }


                if (_.isEmpty(d.sort)) {
                    d.sort = {"clientname": 1}
                }

                vm.dataTableURLParams = encodeURIComponent(JSON.stringify(d));
                api.ajax.url(
                    '/reports/casenotesreport/programreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/' + false + '/' + vm.dataTableURLParams);
                vm.dtDraw = d.draw;
                return encodeURIComponent(JSON.stringify(d));
            },
            error: function (res) {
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
            ,
            '13': {
                type: 'text'
            },
            '14': {
                type: 'text'
            }
        })
        .withOption('retrieve', true)
        .withButtons([
            {
                text: "PDF", title: 'CaseNotes_ProgramUpdates',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/programreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_ProgramUpdates', $scope.pdfPage ? $scope.pdfPage : 'A4', $scope.pdfOrientation ? $scope.pdfOrientation : 'portrait', 'PDF', data);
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
                text: 'CSV', title: 'CaseNotes_ProgramUpdates',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/programreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_ProgramUpdates', '', '', 'CSV', data);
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
                text: "Excel", title: 'CaseNotes_ProgramUpdates',
                action: function (e, dt, node, config) {
                    ExportService.exportDataService('/reports/casenotesreport/programreviews/' + JSON.stringify($scope.caseNotes.prcntsCNR) + '/', vm.dataTableURLParams).then(function (data) {
                        ExportService.exportOptService('CaseNotes_ProgramUpdates', '', '', 'Excel', data);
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

    vm.dtColumnsCNRPR = [
        DTColumnBuilder.newColumn('clientname').withTitle('Client Name').withOption('name', 'clientname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('state_federal').withTitle('State/Federal ID').withOption('name', 'state_federal').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('notes').withTitle('Case Notes').withOption('name', 'notes').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiative').withTitle('Initiative').withOption('name', 'initiative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Partner').withOption('name', 'supplier').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('name', 'track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('name', 'region').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('topic').withTitle('Topic').withOption('name', 'topic').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('timeSpent').withTitle('Time Spent').withOption('name', 'timeSpent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('date').withTitle('Date of Review').withOption('name', 'date').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('type').withTitle('Program Frequency').withOption('name', 'type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('additionalCost').withTitle('Additional Cost').withOption('name', 'additionalCost').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('reviewer').withTitle('Reviewer').withOption('name', 'reviewer').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updatedname').withTitle('Last Updated By').withOption('name', 'updatedname').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updateddate').withTitle('Last Updated Date').withOption('name', 'updateddate').withOption('defaultContent', ' ')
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
        if (caseNotesID) {
            $http.get('/attendance/casenotesbyprcnt/' + caseNotesID).then(function (res) {
                $scope.caseNotesByPrcnt = res.data;
                $state.go('reports.view_reportcasenote_detail');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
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
                    '/reports/participation/' + $scope.ptnReport.initiativeID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            error: function (res) {
            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Participations'},
            {extend: 'excel', title: 'Reentry Participations'},
            {
                extend: 'pdf', title: 'Reentry Participations',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }

        ])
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
    ;

    $scope.dtColumnsPTNR = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return data.firstname + ' ' + data.lastname;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Enrollment Date').renderWith(function (data) {
            return $filter('dateFormat')(data.enrolldate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Completion Date').renderWith(function (data) {
            return $filter('dateFormat')(data.enddate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Disenroll Date').renderWith(function (data) {
            return $filter('dateFormat')(data.disenrolldate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('supplier').withTitle('Partner').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('capacity').withTitle('Capacity').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('defaultContent', ' ')

    ];

    //For case notes details
    $scope.dtOptionsCNDetail = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry Case Note Info'},
            {extend: 'excel', title: 'Reentry Case Note Info'},
            //{extend: 'csv', title: 'Reentry Case Note Info'},
            {extend: 'pdf', title: 'Reentry Case Note Info'}
        ])
        .withOption('search', {
            smart: false
        }).withOption('responsive', true);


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
            text: 'Clients By Initiative'
        },
        xAxis: {
            title: {
                text: null
            }
        },
        yAxis: {
            min: 0,
            title: {
                text: 'Number of Clients',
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
            text: 'Monthly Clients Reviews'
        },
        xAxis: {
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        },
        yAxis: {
            min: 0,
            title: {
                text: 'No of clients'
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
                text: 'No of clients'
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
            text: 'Clients By Employer'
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
                text: 'No of clients'
            }
        },
        legend: {
            enabled: false
        },
        tooltip: {
            pointFormat: 'No of clients: <b>{point.y:.1f} </b>'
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
    $scope.participantsPieChartConfig = {
        loading: false,
        title: {
            text: 'Clients By Race'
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
            headerFormat: '<span style="font-size:11px">{series.name}</span><br>'
        },
        options: {
            chart: {
                type: 'pie'
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name}</span> {point.y}<br/>'
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    dataLabels: {
                        enabled: false
                    },
                    showInLegend: true,
                },
                series: {
                    cursor: 'pointer',
                    allowOverlap: true,
                }
            },
            legend: {
                layout: 'vertical',
                align: 'center',
                useHTML: true,
                verticalAlign: 'bottom',
            },
        },
        series: [],
        noData: 'No data to display'
    };

    $scope.types = ['Race', 'Active Medical Insurance', 'Medical Equipment Needs', 'CJH Crime Type', 'County'];
    $scope.piechart = {};
    $scope.generatePieChart = function (type) {
        switch (type) {
            case 'Race' :
                $scope.participantByRaceChart();
                break;
            case 'County' :
                $scope.participantByCountyChart();
                break;
            case 'Active Medical Insurance' :
                $scope.participantByInsuranceChart();
                break;
            case 'Medical Equipment Needs' :
                $scope.participantMedicalEquipmentChart();
                break;
            case 'CJH Crime Type' :
                $scope.participantCJHChart();
                break;
        }
    };

    $scope.participantByRaceChart = function () {
        $scope.participantsPieChartConfig.title.text = 'Clients By Race';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/reports/participantsbyrace').then(function (response) {
            $scope.participantsPieChartConfig.series.push(response.data);
        }, function (err) {
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.loadGraphs = function () {
        $scope.participantByRaceChart();
        $scope.getParticipantsByReviews();
        $scope.pgmPrtptnBySrveTypeConfig.series = [];
        //To Program Participation by Service Type report chart
        $http.get('/reports/pgmprtptnbysrvetype').success(function (response) {
            $scope.pgmPrtptnBySrveTypeConfig.loading = false;
            //$scope.pgmPrtptnBySrveTypeConfig.xAxis.categories.push(response.services);
            $scope.pgmPrtptnBySrveTypeConfig.series.push(response.chartData);
        });

    };


    $scope.participantByCountyChart = function () {
        $scope.participantsPieChartConfig.title.text = 'Clients By County';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/reports/participantsbycounty').then(function (response) {
            $scope.participantsPieChartConfig.series.push(response.data);
        }, function (err) {
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.participantByInsuranceChart = function () {
        $scope.participantsPieChartConfig.title.text = 'Active Medical Insurance';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/charts/activeinsurance').then(function (response) {
            var res = {
                name: "Count",
                colorByPoint: true,
                data: response.data
            };
            $scope.participantsPieChartConfig.series.push(res);
        }, function (err) {
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.participantMedicalEquipmentChart = function () {
        $scope.participantsPieChartConfig.title.text = 'Medical Equipment Needs';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/charts/medicalneeds').then(function (response) {
            var res = {
                name: "Count",
                colorByPoint: true,
                data: response.data
            };
            $scope.participantsPieChartConfig.series.push(res);
        }, function (err) {
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.participantCJHChart = function () {
        $scope.participantsPieChartConfig.title.text = 'Justice History by Crime Type';
        $scope.participantsPieChartConfig.series = [];
        $http.get('/reports/justicehistorybycrmtype').then(function (response) {
            $scope.participantsPieChartConfig.series.push(response.data);
        }, function (err) {
            $scope.participantsPieChartConfig.noData = "Something went wrong!";
        });
    };

    $scope.getParticipantsByReviews = function (year) {
        if (!year) {
            year = $scope.currentYear;
        }
        $http.get('/reports/participantsbyreviews/' + year).success(function (response) {
            $scope.participantsByReviewsConfig.loading = false;
            $scope.participantsByReviewsConfig.series = response;
        });
    };

    $scope.suppliers = [];
    $scope.getSuppliers = function () {
        $http.get('/supplier').then(function (resp) {
            $scope.suppliers = resp.data;
        });
    }


    $scope.supplierReports = [];
    $scope.showSupplierReport = false;
    $scope.getSupplierReport = function (id) {
        if (_.isEmpty(id)) {
            $scope.showSupplierReport = false;
            $scope.supplierReports = [];
        } else {
            $http.get('/reports/supplier/' + id).then(function (resp) {
                /*$scope.supplierReports=resp.data;*/
                if (resp.data) {
                    $scope.supplierReports = {};
                    $scope.tempSObj = {
                        _id: resp.data._id,
                        name: resp.data.name,
                        email: resp.data.email,
                        services: resp.data.services
                    };
                    $scope.pPhone = -1;
                    $scope.sPhone = -1;
                    if (resp.data.phone && resp.data.phone.length) {
                        angular.forEach(resp.data.phone, function (rsPhone, $index) {
                            if (rsPhone.phoneType == 'Primary') {
                                $scope.pPhone = $index;
                            } else if (rsPhone.phoneType == 'Secondary') {
                                if ($index == 0) {
                                    $scope.sPhone = $index;
                                }
                            }
                        });
                        if (resp.data.phone && resp.data.phone.length > 0) {
                            if ($scope.pPhone > -1) {
                                $scope.tempSObj.phone = {
                                    phoneNum: resp.data.phone[$scope.pPhone].phoneNum,
                                    phoneType: resp.data.phone[$scope.pPhone].phoneType
                                };
                            } else if ((($scope.sPhone == 0) && (rs.phone.length === 1)) || ($scope.sPhone !== 0)) {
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
                $scope.supplierReports = [];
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

        if (supplierID) {
            $http.get('/reports/supplier/createpdf/' + supplierID).success(function (res) {
                if (res.message == 'created') {
                    var popup_window = $window.open('/reports/downloadpdf/supplier-report');
                    if (popup_window == null || typeof (popup_window) == 'undefined') {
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
                body: 'Please select Partner.',
                showCloseButton: true,
                timeout: 2000
            });
        }
    }

    $scope.resetSupplierReport = function () {
        $scope.supplierReports = [];
        $scope.showSupplierReport = false;
    };

    $scope.prereleasecontacts = [];
    $scope.prerelease_report = function () {
        $http.get('/assignedprereleasecontact').success(function (res) {
            $scope.prereleasecontacts = res;
        });
    }

    $scope.initiatives = [];
    $scope.getInitiatives = function () {
        $http.get('/initiativesForReport').then(function (res) {
            $scope.initiatives = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Error occurred while getting initivatives list',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.dtInstancePart = function (instance) {
        $scope.dtInstancePTNR = instance;
    }

    $scope.participation = [];
    $scope.initiativeInfo = [];
    $scope.getParticipationReport = function (initiativeID) {
        if (initiativeID) {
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
            $scope.participation = [];
            $scope.initiativeInfo = [];
        }
    };

    $scope.checkLincAccess = function () {  
        $http.get('/education/mandatory').then(function (res) {
           $scope.showFieldsLinc = res.data;
        });
    }

    $scope.checkLincAccess();

    $scope.customReportCategories = [];
    $scope.getCustomReportCategories = function () {
        $http.get('/reports/customreport/category').then(function (res) {
            $scope.customReportCategories = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err.data,
                showCloseButton: true,
                timeout: 2000
            });
            $scope.customReportCategories = [];
        })
    }
    $scope.customReport = {};
    $scope.customReport.fieldsObj = [];
    $scope.fieldsObjCopy = [];
    $scope.customReportFields = [];
    $scope.customReportSubCategories = [];
    $scope.isSubData = null;
    $scope.showCustomGrid = false;

    $scope.getSubCategories = function (category) {
        $scope.showpdfGrid = false;
        $scope.showCustomGrid = false;
        $scope.customReportFields = [];
        $scope.showSaveLink = false;
        if (category) {
            $scope.customReport.fieldsObj = [];
            $scope.customReportSubCategories = [];
                $http.get('/reports/customreport/subcategory/' + category).then(function (res) {
                    $scope.customReportSubCategories = res.data;
                    if (!$scope.showFieldsLinc) {
                        const index = $scope.customReportSubCategories.indexOf("Log Medication");
                        if (index > -1) {
                            $scope.customReportSubCategories.splice(index, 1);
                        }
                    }
                }, function (err) {
                    toaster.pop({
                    type: 'error',
                    body: 'Something went wrong, Unable to get Sub-categories!',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.customReportSubCategories = [];
            $scope.customReport.fieldsObj = [];
            $scope.customReport.subCategory = '';
        }
    }

    $scope.customReport.fieldsObjTemp = [];
    $scope.getCategoryFields = function (subcategory) {
        if (subcategory) {
            $scope.customReport.fieldsObjTemp = angular.copy($scope.customReport.fieldsObj);
            $scope.customReport.fieldsObj = [];
            $scope.customReportFields = [];
            $http.get('/reports/customreport/fields/' + subcategory).then(function (res) {
                $scope.customReportFields = res.data.fields;
                if (!$scope.showFieldsLinc) {
                    const fieldsToRemove = [
                        "urinAnalyses.lincadminName",
                        "urinAnalyses.lincDrugType",
                        "urinAnalyses.lincLab"
                    ];
                    
                    $scope.customReportFields = $scope.customReportFields.filter(fieldObj => {
                        return !fieldsToRemove.includes(fieldObj.field);
                    });
                }
                $scope.customReport.fieldsObj = angular.copy($scope.customReport.fieldsObjTemp);
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data,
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
            $scope.showpdfGrid = false;
        }
    }

    $scope.customReportData = [];
    $scope.customReportHistory = [];
    $scope.showHistory = false;
    $scope.showSaveLink = false;
    $scope.saveText = false;
    $scope.getCustomReportHistory = function () {
        $http.get('/reports/customReportHistory').then(function (resp) {
            $scope.customReportHistory = resp.data;
        });
    };
    //$scope.getCustomReportHistory();

    //get custom report
    $scope.getCustomReport = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.showpdfGrid = true;
            $scope.dataTrans($scope.customReport);
        } else {
            $scope.customReportData = [];
        }
    };

    $scope.customReportReset = function () {
        $scope.dtColumnsCR = [];
        $scope.dtColumnsFilterData = [];
        $scope.dtOptionsCR = {};
        $scope.showCustomGrid = false;
        $scope.dataTransPrevious = [];
    };

    $scope.resetCustomReport = function () {
        $scope.showpdfGrid = false;
        $scope.customReportFields = [];
        $scope.customReport = {};
        $scope.customReport.fieldsObj = [];
        $scope.showCustomGrid = false;
        $scope.showSaveLink = false;
        $scope.customReportData = [];
        $scope.fieldsObjCopy = [];
        $scope.customReportSubCategories = [];
        $scope.$broadcast('show-errors-reset');
    }

    $scope.saveCustomReportHistory = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $http.post('/reports/saveCustomReport', $scope.customReport).then(function (res) {
                $scope.showSaveLink = false;
                $scope.saveText.Selected = false;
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
        $scope.showpdfGrid = false;
        $scope.showCustomGrid = false;
    };

    $scope.showpdfGrid = false;
    $scope.getCustomReportByHistory = function (obj, form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.customReportReset();
            $scope.showCustomGrid = true;
            $scope.showpdfGrid = true;
            obj.fieldsObj = JSON.parse(obj.query);
            $scope.customReport.fieldsObj = obj.fieldsObj;
            $scope.dataTrans(obj);
        } else {
            $scope.customReportReset();
        }
    };

    $scope.deleteCustomReportHistory = function (obj) {
        var hid = obj._id;
        if (hid) {
            ConfirmOnDelete.confirm("Are you sure want to delete custom report settings?", function (data) {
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
                $scope.showpdfGrid = false;
                $scope.customReportReset();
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
        $scope.showpdfGrid = false;
    };
    //To show home page of custom report from Report History
    $scope.showCustomReport = function () {
        $scope.showHistory = false;
        $scope.showSaveLink = false;
        $scope.saveText = false;
        $scope.customReport = {};
        $scope.showCustomGrid = false;
        $scope.showpdfGrid = false;
        $scope.customReportSubCategories = [];
        $scope.customReportFields = [];
    };

    /*Assessments Report Changes --- Start*/
    $scope.assessments = {};
    $scope.assessments.programs = [];
    $scope.assessments.participants = [];
    $scope.cppaPrograms = [];
    $scope.assessmentPrcntsList = [];
    $scope.assessments.showChart = false;
    $scope.assessments.chartsList = {
        cppaLineChartConfigLS: false,
        cppaLineChartConfigSW: false,
        cppaLineChartConfigSF: false,
        cppaLineChartConfigCBT: false
    };

    $scope.cppaLineChartConfigSW = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Stability & Well-being'
        },
        xAxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: ["None (0)","In Crisis (1)","Vulnerable (2)","Safe (3)","Building Capacity (4)","Empowered (5)"],
        },
        tooltip: {
            /* headerFormat: '<span style="font-size:11px">{series.name} {series.data}</span><br>',*/
            pointFormat: '<span style="color:{point.color}"><span> Q1</span>{point.name}</span> of total<br/>'
        },
        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i> {point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

// Life Stabilizers
    $scope.cppaLineChartConfigLS = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Life Stabilizers'
        },
        xAxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: ["None (0)","In Crisis (1)","Vulnerable (2)","Safe (3)","Building Capacity (4)","Empowered (5)"],
        },
        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

    //Social Familial Influences

    $scope.cppaLineChartConfigSF = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Social/Familial Influences'
        },
        xAxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: ["None (0)","In Crisis (1)","Vulnerable (2)","Safe (3)","Building Capacity (4)","Empowered (5)"],
        },
        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

// Cognitive Behavioral Thinking
    $scope.cppaLineChartConfigCBT = {
        loading: false,
        options: {
            chart: {
                type: 'line'
            },
            legend: {
                labelFormatter: function () {
                    return 'Q: ' + this.name;
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:11px">Q:{series.name} </span><br>',
                pointFormat: '<span style="color:{point.color}">{point.name} <b>={point.y}<b> </span><br>'
            },
        },
        title: {
            text: 'Cognitive/Behavioral Thinking'
        },
        xAxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        },
        yAxis: {
            labels: {
                style: {
                    color: "black"
                }
            },
            categories: ["None (0)","In Crisis (1)","Vulnerable (2)","Safe (3)","Building Capacity (4)","Empowered (5)"],
        },
        plotOptions: {
            line: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<i>{point.series}</i>',
                    style: {
                        color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                    }
                }
            }
        },
        series: [],
        noData: 'No data to display'
    };

    $scope.getPrograms = function () {
        $http.get('/assessment/cppa/programs').then(function (res) {
            $scope.cppaPrograms = res.data;
        }, function (err) {
            console.log(err);
            $scope.cppaPrograms = [];
        });
    };

    $scope.getCPPAParticipants = function () {
        $http.get('/assessment/cppa/participants').then(function (res) {
            $scope.assessmentPrcntsList = res.data;
        }, function (err) {
            $scope.assessmentPrcntsList = [];
        })
    };

    $scope.resetCharts = function () {
        $scope.cppaLineChartConfigLS.series = [];
        $scope.cppaLineChartConfigSF.series = [];
        $scope.cppaLineChartConfigSW.series = [];
        $scope.cppaLineChartConfigCBT.series = [];
    };

    $scope.hideChart = function(){
        $scope.assessments.showChart = false;
    };

    $scope.calculateDateRange = function (form, startdate, enddate) {
        if (startdate && enddate) {
            var date1 = $rootScope.stringToDateConversion(startdate);
            var date2 = $rootScope.stringToDateConversion(enddate);
            if(date1 <= date2){
                form.endDate.$setValidity('mismatch', true);
            } else {
                form.endDate.$setValidity('mismatch', false);
            }
        }
    };

    $scope.getCPPAChartData = function (sd) {
        var docs = sd.data;
        var sampleObj = {
            name: docs[0].order,
            data: []
        };

        for (var m = 0; m < 12; m++) {
            sampleObj.data.push({name: docs[0].name, y: 0});
        }

        if (docs) {
            for (var i = 0, l = docs.length; i < l; i++) {
                var k = (docs[i].month) - 1;
                sampleObj.data[k].name = docs[i].name;
                sampleObj.data[k].y = Math.round(docs[i].y * 1);
            }
        }
        return sampleObj;
    };

    $scope.setChartData = function (res) {
        $scope.resetCharts();
        $scope.resetChartsList();
        res.data.forEach(function (resdata) {
            switch (resdata.category) {
                case "Life Stabilizers":
                    resdata.series.forEach(function (sd) {
                        var sampleObj = $scope.getCPPAChartData(sd);
                        $scope.cppaLineChartConfigLS.series.push(sampleObj);
                    });
                    $scope.updateChartsList('cppaLineChartConfigLS');
                    break;
                case "Stability & Well-being":
                    resdata.series.forEach(function (sd) {
                        var sampleObj = $scope.getCPPAChartData(sd);
                        $scope.cppaLineChartConfigSW.series.push(sampleObj);
                    });
                    $scope.updateChartsList('cppaLineChartConfigSW');
                    break;
                case "Social/Familial Influences":
                    resdata.series.forEach(function (sd) {
                        var sampleObj = $scope.getCPPAChartData(sd);
                        $scope.cppaLineChartConfigSF.series.push(sampleObj);
                    });
                    $scope.updateChartsList('cppaLineChartConfigSF');
                    break;
                case "Cognitive/Behavioral Thinking":
                    resdata.series.forEach(function (sd) {
                        var sampleObj = $scope.getCPPAChartData(sd);
                        $scope.cppaLineChartConfigCBT.series.push(sampleObj);
                    });
                    $scope.updateChartsList('cppaLineChartConfigCBT');
                    break;
            }
        });
    };

    $scope.updateChartsList = function(chart){
        $scope.assessments.chartsList[chart] = true;
    };

    $scope.resetChartsList = function(){
        $scope.assessments.chartsList = {
            cppaLineChartConfigLS: false,
            cppaLineChartConfigSW: false,
            cppaLineChartConfigSF: false,
            cppaLineChartConfigCBT: false
        };
    };

    $scope.getCPPAReportByCategory = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.assessments.showChart = true;
            if($scope.assessments.category === 'byParticipants'){
                $scope.getCPPAReportByParticipants(form);
            } else if($scope.assessments.category === 'byPrograms'){
                $scope.getCPPAReportByProgram(form);
            } else {
                $scope.assessments.showChart = false;
            }
        }
    };

    $scope.getCPPAReportByProgram = function (form) {
        var selectedPrograms = encodeURIComponent(JSON.stringify(form.programs.$modelValue));
        $http.get('/reports/assessments/cppa/programs/' + selectedPrograms + '?startDate=' +
            $scope.assessments.startDate + '&endDate=' + $scope.assessments.endDate)
            .then(function (res) {
                $scope.setChartData(res);
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
    };

    $scope.getCPPAReportByParticipants = function (form) {
        var selectedParticipants = JSON.stringify(form.participants.$modelValue);
        $http.get('/reports/assessments/cppa/participants/' + selectedParticipants + '?startDate=' +
            $scope.assessments.startDate + '&endDate=' + $scope.assessments.endDate)
            .then(function (res) {
                $scope.setChartData(res);
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
    };

    /*Assessments Report Changes --- End*/

    /*Attendance Report Changes --- Start*/
    $scope.attndnceInitvesList = [];
    $scope.attndncePrcntsList = [];
    $scope.attndnceInitveDateList = [];
    $scope.attndnceServiceList=[];
    $scope.setInitiative = [];
    $scope.actualInitiative = [];
    $scope.setByInitiative = [];
    $scope.actualByInitiative = [];
    $scope.getInitvesOrPrcnts = function (category) {
        $scope.attendanceReport = [];
        $scope.attendance.initvesList = [];
        $scope.attendance.prcntList = [];
        $scope.attendance.initvesDateList = [];
        $scope.attendance.serviceList = [];
        $scope.showAttendanceDT = false;
        if (category === 'attendnceRprtByInitve') {
            $scope.attndncePrcntsList = [];
            $scope.setByInitiative = [];
            $scope.actualByInitiative = [];
            $http.get('/attendance/getInitvesorPrcnt/' + category).then(function (res) {
                if (!_.isEmpty(res.data)) {
                    _.forEach(res.data, function (initiatives) {
                        $scope.setByInitiative.push(initiatives._id);
                        $scope.actualByInitiative.push(initiatives);
                    });
                    $scope.attndnceInitvesList = res.data;
                    $scope.attndnceInitvesList.unshift({_id: "All", initiative: "All Initiatives"});
                } else {
                    $scope.attndnceInitvesList = [];
                }
            }, function (err) {
                $scope.attndncePrcntsList = [];
                $scope.attndnceInitvesList = [];
                $scope.attndnceInitveDateList =[];
                $scope.attndnceServiceList=[];
            })
        } else if (category === 'attendnceRprtByPrcnt') {
            $scope.attndnceInitvesList = [];
            $http.get('/attendance/getInitvesorPrcnt/' + category).then(function (res) {
                $scope.attndncePrcntsList = res.data;
            }, function (err) {
                $scope.attndncePrcntsList = [];
                $scope.attndnceInitvesList = [];
                $scope.attndnceInitveDateList =[];
            })
        } else if(category === 'attendnceRprtByDate'){
            $scope.attndnceInitveDateList = [];
            $scope.attendance.startDate="";
            $scope.attendance.endDate="";
            $scope.setInitiative = [];
            $scope.actualInitiative = [];
            $http.get('/attendance/getInitvesorPrcnt/' + 'attendnceRprtByInitve').then(function (res) {
                if (!_.isEmpty(res.data)) {
                    _.forEach(res.data, function (initiatives) {
                        $scope.setInitiative.push(initiatives._id);
                        $scope.actualInitiative.push(initiatives);
                    });
                    $scope.attndnceInitveDateList = res.data;
                    $scope.attndnceInitveDateList.unshift({_id: "All", initiative: "All Initiatives"});
                } else {
                    $scope.attndnceInitveDateList = [];
                }
            }, function (err) {
                $scope.attndncePrcntsList = [];
                $scope.attndnceInitvesList = [];
                $scope.attndnceInitveDateList =[];
                $scope.attndnceServiceList=[];
                $scope.attendance.startDate="";
                $scope.attendance.endDate="";
            })
        } else if (category === 'attendnceRprtByService') {
            $scope.attndnceServiceList = [];
            $scope.attendance.startDate="";
            $scope.attendance.endDate="";
                $http.get('/supplier/services').then(function(resp){
                    $scope.attndnceServiceList=resp.data;
            }, function (err) {
                $scope.attndncePrcntsList = [];
                $scope.attndnceInitvesList = [];
                $scope.attndnceInitveDateList =[];
                $scope.attndnceServiceList=[];
            })
        }else {
            $scope.attndncePrcntsList = [];
            $scope.attndnceInitvesList = [];
            $scope.attndnceInitveDateList =[];
            $scope.attndnceServiceList=[];
            $scope.attendance.startDate="";
            $scope.attendance.endDate="";
        }
    };

    $scope.selectAllInitiatives = function () {
        $scope.showAttendanceDT = false;
        if ($scope.attendance.initvesDateList.indexOf("All") >= 0) {
            $scope.attendance.initvesDateList = [];
            $scope.attndnceInitveDateList.splice(0, 1);
            $scope.attndnceInitveDateList = [];
            $scope.attndnceInitveDateList = $scope.actualInitiative;
            if ($scope.attndnceInitveDateList[$scope.attndnceInitveDateList.length - 1]._id !== "Remove All") {
                $scope.attndnceInitveDateList.push({_id: "Remove All", initiative: "Remove All Initiatives"});
            }
            $scope.attendance.initvesDateList = $scope.setInitiative;
        } else if ($scope.attendance.initvesDateList.indexOf("Remove All") >= 0) {
            $scope.attendance.initvesDateList = [];
            $scope.attndnceInitveDateList = [];
            $scope.attndnceInitveDateList = $scope.actualInitiative;
            if ($scope.attndnceInitveDateList[$scope.attndnceInitveDateList.length - 1]._id == "Remove All") {
                $scope.attndnceInitveDateList.pop();
            }
            if ($scope.attndnceInitveDateList[0]._id !== "All") {
                $scope.attndnceInitveDateList.unshift({_id: "All", initiative: "All Initiatives"});
            }
        } else {
            if ($scope.attendance.initvesDateList.length == $scope.setInitiative.length) {
                $scope.attndnceInitveDateList.splice(0, 1);
                $scope.attndnceInitveDateList = [];
                $scope.attndnceInitveDateList = $scope.actualInitiative;
                if ($scope.attndnceInitveDateList[$scope.attndnceInitveDateList.length - 1]._id !== "Remove All") {
                    $scope.attndnceInitveDateList.push({_id: "Remove All", initiative: "Remove All Initiatives"});
                }
            } else {
                $scope.attndnceInitveDateList = [];
                $scope.attndnceInitveDateList = $scope.actualInitiative;
                if ($scope.attndnceInitveDateList[$scope.attndnceInitveDateList.length - 1]._id == "Remove All") {
                    $scope.attndnceInitveDateList.pop();
                }
                if ($scope.attndnceInitveDateList[0]._id !== "All") {
                    $scope.attndnceInitveDateList.unshift({_id: "All", initiative: "All Initiatives"});
                }
            }
        }
    };

    $scope.hideData = function () {
        $scope.showAttendanceDT = false;
    }

    $scope.selectByInitiatives = function () {
        $scope.showAttendanceDT = false;
        if ($scope.attendance.initvesList.indexOf("All") >= 0) {
            $scope.attendance.initvesList = [];
            $scope.attndnceInitvesList.splice(0, 1);
            $scope.attndnceInitvesList = [];
            $scope.attndnceInitvesList = $scope.actualByInitiative;
            if ($scope.attndnceInitvesList[$scope.attndnceInitvesList.length - 1]._id !== "Remove All") {
                $scope.attndnceInitvesList.push({_id: "Remove All", initiative: "Remove All Initiatives"});
            }
            $scope.attendance.initvesList = $scope.setByInitiative;
        } else if ($scope.attendance.initvesList.indexOf("Remove All") >= 0) {
            $scope.attendance.initvesList = [];
            $scope.attndnceInitvesList = [];
            $scope.attndnceInitvesList = $scope.actualByInitiative;
            if ($scope.attndnceInitvesList[$scope.attndnceInitvesList.length - 1]._id == "Remove All") {
                $scope.attndnceInitvesList.pop();
            }
            if ($scope.attndnceInitvesList[0]._id !== "All") {
                $scope.attndnceInitvesList.unshift({_id: "All", initiative: "All Initiatives"});
            }
        } else {
            if ($scope.attendance.initvesList.length == $scope.setByInitiative.length) {
                $scope.attndnceInitvesList.splice(0, 1);
                $scope.attndnceInitvesList = [];
                $scope.attndnceInitvesList = $scope.actualByInitiative;
                if ($scope.attndnceInitvesList[$scope.attndnceInitvesList.length - 1]._id !== "Remove All") {
                    $scope.attndnceInitvesList.push({_id: "Remove All", initiative: "Remove All Initiatives"});
                }
            } else {
                $scope.attndnceInitvesList = [];
                $scope.attndnceInitvesList = $scope.actualByInitiative;
                if ($scope.attndnceInitvesList[$scope.attndnceInitvesList.length - 1]._id == "Remove All") {
                    $scope.attndnceInitvesList.pop();
                }
                if ($scope.attndnceInitvesList[0]._id !== "All") {
                    $scope.attndnceInitvesList.unshift({_id: "All", initiative: "All Initiatives"});
                }
            }
        }
    };

    $scope.resetAttendanceReportForm = function () {
        $scope.showAttendanceDT = false;
        $scope.attendance.category="";
        $scope.attendanceReport = [];
        $scope.attendance.tempParams = [];
        $scope.showAttendanceDT = false;
        $scope.attndncePrcntsList = [];
        $scope.attndnceInitvesList = [];
        $scope.attndnceInitveDateList =[];
        $scope.attndnceServiceList = [];
        $scope.attendance.startDate="";
        $scope.attendance.endDate="";
        $scope.attendance.initvesList = [];
        $scope.attendance.prcntList = [];
        $scope.attendance.initvesDateList=[];
        $scope.attendance.serviceList = [];
    }

    $scope.showAttendanceDT = false;
    $scope.getAttendanceReport = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.attendance.category === 'attendnceRprtByInitve') {
                angular.copy($scope.attendance.initvesList, $scope.attendance.tempParams);
            } else if ($scope.attendance.category === 'attendnceRprtByDate'){
                angular.copy($scope.attendance.initvesDateList, $scope.attendance.tempParams);
            } else if ($scope.attendance.category === 'attendnceRprtByService'){
                angular.copy($scope.attendance.serviceList, $scope.attendance.tempParams);
            } else {
                angular.copy($scope.attendance.prcntList, $scope.attendance.tempParams);
            }
            $scope.showAttendanceDT = true;
        } else {
            $scope.attendanceReport = [];
            $scope.attendance.tempParams = [];
            $scope.instanceATR.reloadData();
        }
    };

    $scope.attendnceRprt = function () {
        $scope.attendanceReport = [];
    };
    /*Attendance Report Changes --- End*/

    /*Participant Activity Status Variable Empty--*/
    $scope.clientstatus = {};
    $scope.clientstatus.clientID = 'empty';

    $scope.dtInstancePDAR=function (instance) {
        $scope.dtInstancePDR=instance;
    }

    //Participant Client Demographic Status---Start*/


    $scope.dtOptionsPDAR = DTOptionsBuilder.newOptions()

        .withOption('ajax', {
            url: '/reports/participantstatus',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    '/reports/participantstatus/'+$rootScope.user.client.clientID+'/' + $scope.clientstatus.clientID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                if (res && res.activity) {
                    toaster.pop({
                        type: 'error',
                        body: res.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
                return res;
            },
            error : function(res){
            }
        })

        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Client Tracking Status'},
            {extend: 'excel', title: 'Reentry Client Tracking Status'},
            {
                extend: 'pdf', title: 'Reentry Client Tracking Status',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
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

    $scope.dtColumnsPDAR = [
        DTColumnBuilder.newColumn('action').withTitle('Action').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('status').withTitle('Status').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated By').renderWith(function (data) {
            return data.firstName + " " + data.lastName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return $filter('dateFormat')(data.dateTime);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Time').renderWith(function (data) {
            return $filter('date')(data.dateTime, 'HH:mm:ss');
        }).withOption('defaultContent', ' ')
    ];

    $scope.getClientStatustracking= function (pcntID) {
        if (pcntID) {
        $scope.dtInstancePDR.reloadData();
        }
    };
    /*Participant Client Demographic Status --- End*/

    /*Participant Activity Report Changes --- Start*/

    $scope.prcntsAssignedToUser = [];

    $scope.getAssignedToUser = function () {
        $http.get('/participants/assigned/user').then(function (res) {
            $scope.prcntsAssignedToUser = res.data;
            $scope.clientAssignedToUser = res.data;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: 'Something went wrong.',
                showCloseButton: true,
                timeout: 2000
            });
            $scope.prcntsAssignedToUser = [];
            $scope.clientAssignedToUser = [];
        })
    };

    $scope.pcntActivityReport = {};
    $scope.pcntActivityReport.pcntID = 'empty';

    $scope.dtInstancePartPAR = function (instance) {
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
            error: function (res) {
            }
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Client Activities'},
            {extend: 'excel', title: 'Reentry Client Activities'},
            {
                extend: 'pdf', title: 'Reentry Client Activities',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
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

    $scope.dtColumnsPAR = [
        DTColumnBuilder.newColumn('module').withTitle('Module').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('subModule').withTitle('Sub-Module').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('action').withTitle('Action').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated By').renderWith(function (data) {
            return data.firstName + " " + data.lastName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return $filter('dateFormat')(data.dateTime);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Time').renderWith(function (data) {
            return $filter('date')(data.dateTime, 'HH:mm:ss');
        }).withOption('defaultContent', ' ')
    ];

    $scope.getParticipantActivity = function (pcntID) {
        if (pcntID) {
            $scope.dtInstancePAR.reloadData();
        }
    };

    $scope.dataTransPrevious = [];
    $scope.dataTrans = function (query) {
        if ($scope.dataTransPrevious != [] && $scope.dataTransPrevious != query) {
            angular.forEach(query.fieldsObj, function (col, index) {
                var object={};
                if (col.displayText == 'Status') {
                    object = {
                        type: 'select', bRegex: false,
                        values: ['Active', 'InActive']
                    }
                } else {
                    object = {type: 'text', bRegex: false, bSmart: false}
                }
                $scope.dtColumnsFilterData.push(object);
                if (index == (query.fieldsObj.length - 1)) {
                    $scope.dtOptionsCR = DTOptionsBuilder.newOptions()
                        .withOption('ajax', {
                            url: '/reports/customreport',
                            type: 'POST',
                            beforeSend: function (xhr) {
                                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                            },
                            data: function(d, settings) {
                                d.timeOffset = -new Date().getTimezoneOffset();
                                return $.extend({}, d, query); // merges DataTables params and your custom query
                            },
                            /*data: function (d, settings) {
                                return query;
                            },*/
                            error: function (res) {

                            }
                        })
                        .withButtons([
                            {extend: 'csv', title: 'Reentry CustomReport'},
                            {extend: 'excel', title: 'Reentry CustomReport'},
                            {
                                extend: 'pdf', title: 'Reentry CustomReport',
                                orientation: 'portrait',
                                pageSize: 'A4',
                                download: 'download',
                                customize: function (doc) {
                                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                                    doc['footer'] = {
                                        text: 'https://reentrysoftware.com',
                                        alignment: 'center',
                                        margin: [0, 0, 0, 0]
                                    };
                                    doc.styles.tableHeader.alignment = 'left';
                                }
                            }
                        ])
                        .withPaginationType('full_numbers')
                        .withOption('search', {smart: false})
                        .withColumnFilter({aoColumns: $scope.dtColumnsFilterData})
                        .withOption('stateSave', false);
                    $scope.showCustomGrid = true;
                    $scope.showSaveLink = true;
                }

                if (col.displayText == 'Client Name') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return data.firstname + " " + data.middlename + " " + data.lastname;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Status') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return data.isActive == true ? 'Active' : 'Inactive';
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Case Manger Assigned') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return data.managerAssigned == true ? 'Yes' : 'No';
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'RHP') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return data.isRhp == true ? 'Yes' : 'No';
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Is Client Registered to Vote?') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return data.isVoterReg == true ? 'Yes' : 'No';
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Child Support Amount per Month') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var childSupportAmount = '';
                        _.forEach(data.dependents, function (deptChildSupport) {
                            if ((deptChildSupport.childSupportAmount != '') && (deptChildSupport.childSupportAmount != null)) {
                                childSupportAmount = childSupportAmount + '<p>' + deptChildSupport.childSupportAmount + '     </p>';
                            }
                        });
                        return childSupportAmount;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Client Pay or Receive Child Support') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var childSupport = '';
                        _.forEach(data.dependents, function (deptChildSupport) {
                            if ((deptChildSupport.isChildSupport != '') && (deptChildSupport.isChildSupport != null)) {
                                if (deptChildSupport.isChildSupport == true) {
                                    childSupport = 'Yes';
                                } else {
                                    childSupport = 'No';
                                }
                            }
                        });
                        return childSupport;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Child Support') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var childSupport = '';
                        _.forEach(data.dependents, function (deptChildSupport) {
                            if ((deptChildSupport.childSupport != '') && (deptChildSupport.childSupport != null)) {
                                childSupport = childSupport + '<p>' + deptChildSupport.childSupport + '     </p>';
                            }
                        });
                        return childSupport;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Litigation Location') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var location = '';
                        _.forEach(data.dependents, function (litigation) {
                            if (!_.isEmpty(litigation.litigations)) {
                                _.forEach(litigation.litigations, function (lit) {
                                    location = location + '<p>' + lit.location + '     </p>';
                                })
                            }
                            var date = '';
                            _.forEach(data.assessments, function (assessment) {
                                date = date + '<p>' + $filter('dateFormat')(assessment.updated) + '     </p>';
                            })
                            return date;
                        });
                        return location;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Litigation CourtDate') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var courtDate = '';
                        _.forEach(data.dependents, function (litigation) {
                            if (!_.isEmpty(litigation.litigations)) {
                                _.forEach(litigation.litigations, function (lit) {
                                    courtDate = courtDate + '<p>' + $filter('dateFormat')(lit.courtDate) + '     </p>';
                                })
                            }
                        });
                        return courtDate;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custDemographic.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custDemographicDetail = '';
                        if(data.custDemographic){
                            if (col.displayText.indexOf('REO Grant') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoREOGrantNo ? data.custDemographic.demoREOGrantNo : "" + '     </p>';
                            } else if (col.displayText.indexOf('D- Special Project ID') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoSpecialProjectID ? data.custDemographic.demoSpecialProjectID : "" + '     </p>';
                            } else if (col.displayText.indexOf('Date of Data Entry') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + $filter('dateFormat')(data.custDemographic.demoDateofDataEntry) + '     </p>';
                            } else if (col.displayText.indexOf('Case Manager') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + (data.custDemographic.demoCaseManager ? data.custDemographic.demoCaseManager.firstName + " " + data.custDemographic.demoCaseManager.lastName : "") + '     </p>';
                            }else if (col.displayText.indexOf('Unique Ind.ID') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoUniqueIndID ? data.custDemographic.demoUniqueIndID : "" + '     </p>';
                            }else if (col.displayText.indexOf('OBS Number') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoOBSNumber ? data.custDemographic.demoOBSNumber : "" + '     </p>';
                            }else if (col.displayText.indexOf('Data of Entry') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + $filter('dateFormat')(data.custDemographic.demoDateOfEntry) + '     </p>';
                                // custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDateOfEntry + '     </p>';
                            }else if (col.displayText.indexOf('Ethnicity Hispanic/Latino') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoEthnicityHispanic ? data.custDemographic.demoEthnicityHispanic : "" + '     </p>';
                            }else if (col.displayText.indexOf('Am. Indian/AK Native') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoNativeIndian ? data.custDemographic.demoNativeIndian : "" + '     </p>';
                            }else if (col.displayText.indexOf('Asian') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoAsian ? data.custDemographic.demoAsian : "" + '     </p>';
                            }else if (col.displayText.indexOf('Black/African Amer') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoBlackAfrican ? data.custDemographic.demoBlackAfrican : "" + '     </p>';
                            }else if (col.displayText.indexOf('Nat HI/Other Pac.Is.') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoOtherPac ? data.custDemographic.demoOtherPac : "" + '     </p>';
                            }else if (col.displayText.indexOf('White') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoWhite ? data.custDemographic.demoWhite : "" + '     </p>';
                            }else if (col.displayText.indexOf('Individual with a Disability') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisability ? data.custDemographic.demoDisability : "" + '     </p>';
                            }else if (col.displayText.indexOf('Category of disability') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoIfYesofDisability ? data.custDemographic.demoIfYesofDisability : "" + '     </p>';
                            }else if (col.displayText.indexOf('Disability SDDA Services') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisSDDAServices ? data.custDemographic.demoDisSDDAServices : "" + '     </p>';
                            }else if (col.displayText.indexOf('Disability LSMHA') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisLSMHA ? data.custDemographic.demoDisLSMHA : "" + '     </p>';
                            }else if (col.displayText.indexOf('Disability Medicaid HCBS Ser') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisMedicaidHCBSSer ? data.custDemographic.demoDisMedicaidHCBSSer : "" + '     </p>';
                            }else if (col.displayText.indexOf('Disability Work Setting') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisWorkSetting ? data.custDemographic.demoDisWorkSetting : "" + '     </p>';
                            }else if (col.displayText.indexOf('Employee Services Rec') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisEmployeeServicesRec ? data.custDemographic.demoDisEmployeeServicesRec : "" + '     </p>';
                            }else if (col.displayText.indexOf('Disability Financial Capability') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisFinancialCapability ? data.custDemographic.demoDisFinancialCapability : "" + '     </p>';
                            }else if (col.displayText.indexOf('Cultural Barriers') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoCulturalBarriers ? data.custDemographic.demoCulturalBarriers : "" + '     </p>';
                            }else if (col.displayText.indexOf('Alcohol/Drug Abuse') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoAlcoholDrug ? data.custDemographic.demoAlcoholDrug : "" + '     </p>';
                            }else if (col.displayText.indexOf('Single Parent') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoSingleParent ? data.custDemographic.demoSingleParent : "" + '     </p>';
                            }else if (col.displayText.indexOf('Health Issues') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoHealthIssues ? data.custDemographic.demoHealthIssues : "" + '     </p>';
                            }else if (col.displayText.indexOf('Health Status Enrollment') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoHousingStatus ? data.custDemographic.demoHousingStatus : "" + '     </p>';
                            }else if (col.displayText.indexOf('Homeless Participant') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoHomelessParticipant ? data.custDemographic.demoHomelessParticipant : "" + '     </p>';
                            }else if (col.displayText.indexOf('Veteran Status') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoVeteranStatus ? data.custDemographic.demoVeteranStatus : "" + '     </p>';
                            }else if (col.displayText.indexOf('Eligible Vet. Status') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoEligibleVetStatus ? data.custDemographic.demoEligibleVetStatus : "" + '     </p>';
                            }else if (col.displayText.indexOf('Homeless Vet') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoHomelessVets ? data.custDemographic.demoHomelessVets : "" + '     </p>';
                            }else if (col.displayText.indexOf('DOL Grant') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoIfYesDOLGrant ? data.custDemographic.demoIfYesDOLGrant : "" + '     </p>';
                            }else if (col.displayText.indexOf('UC Eligible Status') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoUCEligibleStatus ? data.custDemographic.demoUCEligibleStatus : "" + '     </p>';
                            }else if (col.displayText.indexOf('Long-Term Unemployed') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoLongTermUnemployed ? data.custDemographic.demoLongTermUnemployed : "" + '     </p>';
                            }else if (col.displayText.indexOf('Exhausting TANF') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoExhaustingTANF ? data.custDemographic.demoExhaustingTANF : "" + '     </p>';
                            }else if (col.displayText.indexOf('Foster Care') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoFosterCare ? data.custDemographic.demoFosterCare : "" + '     </p>';
                            }else if (col.displayText.indexOf('Displaced Homemaker') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoDisplacedHomemaker ? data.custDemographic.demoDisplacedHomemaker : ""+ '     </p>';
                            }else if (col.displayText.indexOf('Eligible Migrant') > -1) {
                                custDemographicDetail = custDemographicDetail + '<p>' + data.custDemographic.demoEligibleMigrant ? data.custDemographic.demoEligibleMigrant : ""+ '     </p>';
                            }
                        }
                        return custDemographicDetail;
                    }).withOption('defaultContent', ' '))

                } else if (col.field.indexOf('custEmpEduPublicAssistance.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custEmpEduPublicAssistanceDetail = '';
                        if (data.custEmpEduPublicAssistance) {
                            if (col.displayText.indexOf('Employment Status') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.empStatusEntry ? data.custEmpEduPublicAssistance.empStatusEntry : "" + '     </p>';
                            } else if (col.displayText.indexOf('Occupational Code') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.empOccupationalCode ? data.custEmpEduPublicAssistance.empOccupationalCode : "" + '     </p>';
                            } else if (col.displayText.indexOf('Highest School Grade') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.eduHighestSchool ? data.custEmpEduPublicAssistance.eduHighestSchool : "" + '     </p>';
                            } else if (col.displayText.indexOf('Highest Education Level') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.eduHighestEducational ? data.custEmpEduPublicAssistance.eduHighestEducational : "" + '     </p>';
                            } else if (col.displayText.indexOf('School Status') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.eduSchoolStatus ? data.custEmpEduPublicAssistance.eduSchoolStatus : "" + '     </p>';
                            } else if (col.displayText.indexOf('Individual with a Disability') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.eduEducationProgram ? data.custEmpEduPublicAssistance.eduEducationProgram : "" + '     </p>';
                            } else if (col.displayText.indexOf('English Language Learner') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.eduEnglishLanguage ? data.custEmpEduPublicAssistance.eduEnglishLanguage : "" + '     </p>';
                            } else if (col.displayText.indexOf('Basic Skills Deficient') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.eduBasicSkills ? data.custEmpEduPublicAssistance.eduBasicSkills : "" + '     </p>';
                            } else if (col.displayText.indexOf('Temporary Assistance') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.pubTemporaryAssistance ? data.custEmpEduPublicAssistance.pubTemporaryAssistance : "" + '     </p>';
                            } else if (col.displayText.indexOf('Supp Sec.Income') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.pubSupplementalSec ? data.custEmpEduPublicAssistance.pubSupplementalSec : "" + '     </p>';
                            } else if (col.displayText.indexOf('Supp Nutrition Asst Pro') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.pubSupplementalNutrition ? data.custEmpEduPublicAssistance.pubSupplementalNutrition : "" + '     </p>';
                            } else if (col.displayText.indexOf('Other Public Asst Recip') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.pubOtherPublicAssis ? data.custEmpEduPublicAssistance.pubOtherPublicAssis : "" + '     </p>';
                            } else if (col.displayText.indexOf('Low Income Status') > -1) {
                                custEmpEduPublicAssistanceDetail = custEmpEduPublicAssistanceDetail + '<p>' + data.custEmpEduPublicAssistance.pubLowIncomeStatus ? data.custEmpEduPublicAssistance.pubLowIncomeStatus : "" + '     </p>';
                            }
                        }
                        return custEmpEduPublicAssistanceDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custWIOACriminalJustice.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custWIOACriminalJusticeDetail = '';
                        if (data.custWIOACriminalJustice) {
                            if (col.displayText.indexOf('Dislocated Worker') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.wioaDislocatedWorker ? data.custWIOACriminalJustice.wioaDislocatedWorker : "" + '     </p>';
                            } else if (col.displayText.indexOf('Other WIOA') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.wioaNonWIOAPrograms ? data.custWIOACriminalJustice.wioaNonWIOAPrograms : "" + '     </p>';
                            } else if (col.displayText.indexOf('Registered App Program') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.wioaApprenticeshipProgram ? data.custWIOACriminalJustice.wioaApprenticeshipProgram : "" + '     </p>';
                            } else if (col.displayText.indexOf('Incumbent Worker') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.wioaWorkerTraining ? data.custWIOACriminalJustice.wioaWorkerTraining : "" + '     </p>';
                            } else if (col.displayText.indexOf('ExOffender Status') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusExOffenderStatus ? data.custWIOACriminalJustice.criminalJusExOffenderStatus : "" + '     </p>';
                            } else if (col.displayText.indexOf('Incarcerated') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusProgramEntry ? data.custWIOACriminalJustice.criminalJusProgramEntry : "" + '     </p>';
                            } else if (col.displayText.indexOf('In Work Release Program') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusWorkReleaseProgram ? data.custWIOACriminalJustice.criminalJusWorkReleaseProgram : "" + '     </p>';
                            } else if (col.displayText.indexOf('Most Recent Type of Offense') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusTypeofOffense ? data.custWIOACriminalJustice.criminalJusTypeofOffense : "" + '     </p>';
                            } else if (col.displayText.indexOf('Emp Status Incarceration') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusEmploymentStatus ? data.custWIOACriminalJustice.criminalJusEmploymentStatus : "" + '     </p>';
                            } else if (col.displayText.indexOf('CJ System Identifier') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusSystemIdentifier ? data.custWIOACriminalJustice.criminalJusSystemIdentifier : "" + '     </p>';
                            } else if (col.displayText.indexOf('Release from Incarceration') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + $filter('dateFormat')(data.custWIOACriminalJustice.criminalJusDateOfReleased) + '     </p>';
                            } else if (col.displayText.indexOf('Anticipated Released Date') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + $filter('dateFormat')(data.custWIOACriminalJustice.criminalJusDateOfAnticipated) + '     </p>';
                            } else if (col.displayText.indexOf('Post-Release Status') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusPostReleaseStatus ? data.custWIOACriminalJustice.criminalJusPostReleaseStatus : "" + '     </p>';
                            } else if (col.displayText.indexOf('Offender Status Enrollment') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalOffenderStatusEnrollement ? data.custWIOACriminalJustice.criminalOffenderStatusEnrollement : "" + '     </p>';
                            } else if (col.displayText.indexOf('Direct Referral Justice System') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + data.custWIOACriminalJustice.criminalJusDirectReferral ? data.custWIOACriminalJustice.criminalJusDirectReferral : "" + '     </p>';
                            }  else if (col.displayText.indexOf('Date Released from Correctional') > -1) {
                                custWIOACriminalJusticeDetail = custWIOACriminalJusticeDetail + '<p>' + $filter('dateFormat')(data.custWIOACriminalJustice.criminalDateOfCorrectionalFacility) + '     </p>';
                            }
                        }
                        return custWIOACriminalJusticeDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custTrainingService.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custTrainingServiceDetail = '';
                        if (data.custTrainingService) {
                            if (col.displayText.indexOf('Received Training#1') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.receivedTraining1 ? data.custTrainingService.receivedTraining1 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Date Entered Training#1') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + $filter('dateFormat')(data.custTrainingService.dateOfEnteredtTng1) + '     </p>';
                            } else if (col.displayText.indexOf('Type of Training Service#1') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.typeofTraining1 ? data.custTrainingService.typeofTraining1 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Occup. Skills Tng. Code#1') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.occupSkillsTngCode1 ? data.custTrainingService.occupSkillsTngCode1 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Training Completed#1') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.trainingCompleted1 ? data.custTrainingService.trainingCompleted1 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Date Completed or Withdrew#1') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + $filter('dateFormat')(data.custTrainingService.dateOfCompleted1) + '     </p>';
                            } else if (col.displayText.indexOf('Date Entered Training#2') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + $filter('dateFormat')(data.custTrainingService.dateOfEnteredtTng2) + '     </p>';
                            } else if (col.displayText.indexOf('Type of Training Service#2') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.typeofTraining2 ? data.custTrainingService.typeofTraining2 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Occup. Skills Tng. Code#2') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.occupSkillsTngCode2 ? data.custTrainingService.occupSkillsTngCode2 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Training Completed#2') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.trainingCompleted2 ? data.custTrainingService.trainingCompleted2 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Date Completed or Withdrew#2') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + $filter('dateFormat')(data.custTrainingService.dateOfCompleted2) + '     </p>';
                            } else if (col.displayText.indexOf('Date Entered Training#3') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + $filter('dateFormat')(data.custTrainingService.dateOfEnteredtTng3) + '     </p>';
                            } else if (col.displayText.indexOf('Type of Training Service#3') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.typeofTraining3 ? data.custTrainingService.typeofTraining3 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Occup. Skills Tng. Code#3') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.occupSkillsTngCode3 ? data.custTrainingService.occupSkillsTngCode3 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Training Completed#3') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + data.custTrainingService.trainingCompleted3 ? data.custTrainingService.trainingCompleted3 : "" + '     </p>';
                            } else if (col.displayText.indexOf('Date Completed or Withdrew#3') > -1) {
                                custTrainingServiceDetail = custTrainingServiceDetail + '<p>' + $filter('dateFormat')(data.custTrainingService.dateOfCompleted3) + '     </p>';
                            }
                        }
                        return custTrainingServiceDetail;
                    }).withOption('defaultContent', ' '))
                }else if (col.field.indexOf('custCoreService.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custCoreServiceDetail = '';
                        if (data.custCoreService) {
                            if (col.displayText.indexOf('Most Recent Date Received Basic Career Services (Staff-Assisted)') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfStaffAssist) + '     </p>';
                            }  else if (col.displayText.indexOf('Date of First Basic Career Service  (Self-Service/Information-only)') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfSelfService) + '     </p>';
                            }  else if (col.displayText.indexOf('Date of First Basic Career Service (Staff-Assisted)') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfFirstStaffAssist) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Career Service') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfRecentCareerService) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Career Service') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfRecentCareerService) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Staff-Assisted Career Guidance Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfGuidanceService) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Staff-Assisted Career Guidance Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfGuidanceService) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Staff-Assisted Job Search Activities') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfJobSearchActivities) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Referred to Employment') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfReferedEmployment) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Staff-Assisted Basic Career Services (Other)') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfReceivedCareerService) + '     </p>';
                            }else if (col.displayText.indexOf('Date of First Individualized Career Service') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfIndividualizedCareerService) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Individualized Career Service') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDsteOfReceivedIndividualizedCareerService) + '     </p>';
                            }else if (col.displayText.indexOf('Received Pre-Vocational Activities') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfPreVocationalActivities) + '     </p>';
                            }else if (col.displayText.indexOf('Participated in PSE leading to a credential or degree from an accredited PSE institution') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.corePSEInstitution ? data.custCoreService.corePSEInstitution : ""  + '     </p>';
                            }else if (col.displayText.indexOf('Date Enrolled in ed. or training program leading to: PSE Credential, Secondary Degree or Employment') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfSecondaryDegree) + '     </p>';
                            }else if (col.displayText.indexOf('Enrolled in Secondary Education Program at Program Entry') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfProgramEntry) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Educational Achievement Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfAchievementServices) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Supportive Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfSupportiveServices) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Rec. Comprehensive Guidance/Counseling Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfCounselingServices) + '     </p>';
                            }else if (col.displayText.indexOf('Most Recent Date Received Adult Mentoring Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.mentoringReceivedAdultMentoring) + '     </p>';
                            }else if (col.displayText.indexOf('Additional Dates Received Adult Mentoring Services') > -1) {
                                _.forEach(data.custCoreService.mentoringAdditionalMentoringServices, function (mentoringService) {
                                     custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(mentoringService) + '     </p>';
                                })
                            }else if (col.displayText.indexOf('Received Needs-Related Payments') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.mentoringRelatedPayments ? data.custCoreService.mentoringRelatedPayments : "" + '     </p>'
                            } else if (col.displayText.indexOf('Date of Postsecondary Education') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.dateOfPostsecondary) + '     </p>';
                            } else if (col.displayText.indexOf('Related Assistance Transportation') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.relatedAssistanceTransportation ? data.custCoreService.relatedAssistanceTransportation : "" + '     </p>'
                            } else if (col.displayText.indexOf('Related Assistance Health Care') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.relatedAssistanceHealthCare ? data.custCoreService.relatedAssistanceHealthCare : "" + '     </p>'
                            } else if (col.displayText.indexOf('Family Care') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.custFamilyCare ? data.custCoreService.custFamilyCare : "" + '     </p>'
                            } else if (col.displayText.indexOf('Date of Participating in Community Service/Restorative Justice') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + $filter('dateFormat')(data.custCoreService.coreDateOfCommunityServices) + '     </p>';
                            } else if (col.displayText.indexOf('Received Legal Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.receivedLegalServices ? data.custCoreService.receivedLegalServices : "" + '     </p>'
                            } else if (col.displayText.indexOf('Housing Services') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.custHousingServices ? data.custCoreService.custHousingServices : "" + '     </p>'
                            } else if (col.displayText.indexOf('Substance Abuse Mental Health Treatment with the Received Housing Assistance') > -1) {
                                custCoreServiceDetail = custCoreServiceDetail + '<p>' + data.custCoreService.receivedMentalHealthTreatment ? data.custCoreService.receivedMentalHealthTreatment : "" + '     </p>'
                            }
                        }
                        return custCoreServiceDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custEmpEduCredential.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custEmpEduCredentialDetail = '';
                        if (data.custEmpEduCredential) {
                            if (col.displayText.indexOf('Initial Job Placement') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitialJobPlacement ? data.custEmpEduCredential.empInitialJobPlacement : "" + '     </p>';
                            } else if (col.displayText == "Job Title") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitJobTitle ? data.custEmpEduCredential.empInitJobTitle : "" + '     </p>';
                            } else if (col.displayText == "Employer") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitEmployer ? data.custEmpEduCredential.empInitEmployer : "" + '     </p>';
                            } else if (col.displayText == "Initial Date") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.empInitDate) + '     </p>';
                            } else if (col.displayText == "Hourly Wage") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitHourlyWage ? data.custEmpEduCredential.empInitHourlyWage : "" + '     </p>';
                            } else if (col.displayText == "Hours per Week") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitHoursperWeek ? data.custEmpEduCredential.empInitHoursperWeek : "" + '     </p>';
                            } else if (col.displayText == "Contact") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitContact ? data.custEmpEduCredential.empInitContact : "" + '     </p>';
                            } else if (col.displayText == "Phone") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitPhone ? data.custEmpEduCredential.empInitPhone : "" + '     </p>';
                            } else if (col.displayText == "Registered Apprenticeship") {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empInitRegstrdApprentice ? data.custEmpEduCredential.empInitRegstrdApprentice : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Job Placement') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrentJobPlacement ? data.custEmpEduCredential.empCurrentJobPlacement : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Job Title') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntJobTitle ? data.custEmpEduCredential.empCurrntJobTitle : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Job Employer') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntEmployer ? data.custEmpEduCredential.empCurrntEmployer : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Job Initial Date') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.empCurrntInitDate) + '     </p>';
                                // custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntInitDate ? data.custEmpEduCredential.empCurrntInitDate : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Hourly Wage') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntHourlyWage ? data.custEmpEduCredential.empCurrntHourlyWage : "" + '     </p>';
                            }else if (col.displayText.indexOf('Current Job Hours per Week') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntHoursperWeek ? data.custEmpEduCredential.empCurrntHoursperWeek : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Job Contact') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntContact ? data.custEmpEduCredential.empCurrntContact : "" + '     </p>';
                            } else if (col.displayText.indexOf('Current Job Phone') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntPhone ? data.custEmpEduCredential.empCurrntPhone : "" + '     </p>';
                            } else if (col.displayText.indexOf('Curr. Reg. Apprenticeship') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.empCurrntRegstrdApprentice ? data.custEmpEduCredential.empCurrntRegstrdApprentice : "" + '     </p>';
                            }else if (col.displayText.indexOf('Type of Recognized Credential') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.eduRecognizedCredential1 ? data.custEmpEduCredential.eduRecognizedCredential1 : "" + '     </p>';
                            }else if (col.displayText.indexOf('Date Attained Credential1') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateAttainedCredential1) + '     </p>';
                            } else if (col.displayText.indexOf('Type of Rec Credential # 2') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.eduRecognizedCredential2 ? data.custEmpEduCredential.eduRecognizedCredential2 : "" + '     </p>';
                            }else if (col.displayText.indexOf('Date Attained  Credential2') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateAttainedCredential2) + '     </p>';
                            }else if (col.displayText.indexOf('Type of Rec Credential # 3') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + data.custEmpEduCredential.eduRecognizedCredential3 ? data.custEmpEduCredential.eduRecognizedCredential3 : "" + '     </p>';
                            }else if (col.displayText.indexOf('Date Attained  Credential3') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateAttainedCredential3) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Measurable Skill Gains(EFL)') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofEFL) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Measurable Skill Gains: Postsecondary Transcript/Report Card') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofPostsecondary) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Measurable Skill Gains: Secondary Transcript/Report Card') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofSecondary) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Measurable Skill Gains: Training Milestone') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofTraining) + '     </p>';
                            }else if (col.displayText.indexOf('Date of Most Recent Measurable Skill Gains: Skills Progression') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofSkills) + '     </p>';
                            }else if (col.displayText.indexOf('Date Enrolled in Post Exit Ed. or Tng. Program Leading to a Recognized Postsecondary Credential') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofPostExit) + '     </p>';
                            }else if (col.displayText.indexOf('Date Completed, During Program Participation, an Education or Training Program Leading to a Recognized Postsecondary Credential or Employment') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofPrgrmCompleted) + '     </p>';
                            }else if (col.displayText.indexOf('Date Attained Graduate/Post Graduate Degree') > -1) {
                                custEmpEduCredentialDetail = custEmpEduCredentialDetail + '<p>' + $filter('dateFormat')(data.custEmpEduCredential.eduDateofGraduate) + '     </p>';
                            }
                        }
                        return custEmpEduCredentialDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custOutcomeExit.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custOutcomeExitDetail = '';
                        if (data.custOutcomeExit) {
                            if (col.displayText.indexOf('Housing Status at 6 Months') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.housingStatus ? data.custOutcomeExit.housingStatus : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Alcohol/Drug Abuse Six Months') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.alcoholDrug ? data.custOutcomeExit.alcoholDrug : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Re-arrested within 12 months') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.reArrestedNewCrime ? data.custOutcomeExit.reArrestedNewCrime : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Re-arrested for previous crime') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.reArrestedPreviousCrime ? data.custOutcomeExit.reArrestedPreviousCrime : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Re-incarcerated violations') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.reIncarcerated ? data.custOutcomeExit.reIncarcerated : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Not Re-arrested') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.notRearrested ? data.custOutcomeExit.notRearrested : ""  + '     </p>';
                            } else if (col.displayText.indexOf('New/previous arrt. crime date') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + $filter('dateFormat')(data.custOutcomeExit.dateofArrested) + '     </p>';
                            } else if (col.displayText.indexOf('New/previous convicted crime') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.convictedCrime ? data.custOutcomeExit.convictedCrime : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Date re-incarcerated') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + $filter('dateFormat')(data.custOutcomeExit.dateOfChargesDropped) + '     </p>';
                            } else if (col.displayText.indexOf('Date Charges Dropped') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + $filter('dateFormat')(data.custOutcomeExit.dateofreIncarcerated) + '     </p>';
                            } else if (col.displayText.indexOf('Date of Program Exit') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + $filter('dateFormat')(data.custOutcomeExit.dateOfProgramExit) + '     </p>';
                            } else if (col.displayText.indexOf('Successful Exit') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.successfulExit ? data.custOutcomeExit.successfulExit : ""  + '     </p>';
                            } else if (col.displayText.indexOf('other Reason for Exit') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.otherReasonOfExit ? data.custOutcomeExit.otherReasonOfExit : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Accountability Exit') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.accountabilityExit ? data.custOutcomeExit.accountabilityExit : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Completed Diversion without Out of Home Placement') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.homePlacement ? data.custOutcomeExit.homePlacement : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Records Expunged') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.recordsExpunged ? data.custOutcomeExit.recordsExpunged : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Date Arrested for new crime after Enrollment') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + $filter('dateFormat')(data.custOutcomeExit.dateofcrimeAfterEnrollment) + '     </p>';
                            } else if (col.displayText.indexOf('Type of Crime') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.typeofCrime ? data.custOutcomeExit.typeofCrime : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Convicted for a new crime committed within 12 months') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.convictedProbation ? data.custOutcomeExit.convictedProbation : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Reached 12 month correctional facility or placement on probation') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.reachedProbation ? data.custOutcomeExit.reachedProbation : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Incarcerated for new crime committed After Enrollment') > -1) {
                                custOutcomeExitDetail = custOutcomeExitDetail + '<p>' + data.custOutcomeExit.IncarceratedEnrollment ? data.custOutcomeExit.IncarceratedEnrollment : ""  + '     </p>';
                            }
                        }
                        return custOutcomeExitDetail;
                    }).withOption('defaultContent', ' '))
                }else if (col.field.indexOf('custFollowup.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custFollowUpDetail = '';
                        if (data.custFollowup) {
                            if (col.displayText.indexOf('Employed in 1st Quarter After Exit Quarter') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.employedIn1stQ ? data.custFollowup.employedIn1stQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Type of Employment Match 1st Q  After Exit Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.typeOfEmployment1stQ ? data.custFollowup.typeOfEmployment1stQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Total Earnings 1st Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.totalWages1stQ ? data.custFollowup.totalWages1stQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Employed in 2nd  Quarter After Exit Quarter') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.employedIn2ndQ ? data.custFollowup.employedIn2ndQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Type of Employment Match 2nd Q After Exit') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.typeOfEmployment2ndQ ? data.custFollowup.typeOfEmployment2ndQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Total Earnings 2nd Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.totalWages2ndQ ? data.custFollowup.totalWages2ndQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Employed in 3rd  Quarter After Exit Quarter') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.employedIn3rdQ ? data.custFollowup.employedIn3rdQ : "" + '     </p>';
                            } else if (col.displayText.indexOf('Type of Employment Match 3rd Q  After Exit Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.typeOfEmployment3rdQ ? data.custFollowup.typeOfEmployment3rdQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Total Earnings 3rd  Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.totalWages3rdQ ? data.custFollowup.totalWages3rdQ : "" + '     </p>';
                            } else if (col.displayText.indexOf('Employed in 4th  Quarter After Exit Quarter') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.employedIn4thQ ? data.custFollowup.employedIn4thQ : ""+ '     </p>';
                            } else if (col.displayText.indexOf('Type of Employment Match 4th  Q  After Exit Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.typeOfEmployment4thQ ? data.custFollowup.typeOfEmployment4thQ : "" + '     </p>';
                            } else if (col.displayText.indexOf('Total Earnings 4th Q') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.totalWages4thQ ? data.custFollowup.totalWages4thQ : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Retention with the same employer in the 2nd Quarter and the 4th Quarter') > -1) {
                                custFollowUpDetail = custFollowUpDetail + '<p>' + data.custFollowup.retentionWith2nd4thQ ? data.custFollowup.retentionWith2nd4thQ : ""  + '     </p>';
                            }
                        }
                        return custFollowUpDetail;
                    }).withOption('defaultContent', ' '))
                }else if (col.field.indexOf('custAssessments.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custAssessmentsDetail = '';
                        if (data.custAssessments) {
                            if (col.displayText.indexOf('Category of Assessment#1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.catOfAssessment1  ? data.custAssessments.catOfAssessment1 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Date Of Pre-Test Score#1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + $filter('dateFormat')(data.custAssessments.dateOfPreTestScore1) + '     </p>';
                            } else if (col.displayText.indexOf('Pre-Test Score#1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.preTestScore1   ? data.custAssessments.preTestScore1 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Edu. Fun. Level Pre Test #1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.eductionalPreTest1   ? data.custAssessments.eductionalPreTest1 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Date of Post Test Score#1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.postTestScore1   ? data.custAssessments.postTestScore1 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Recent Post-Test Score #1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + $filter('dateFormat')(data.custAssessments.dateOfPostTestScore1) + '     </p>';
                            } else if (col.displayText.indexOf('Edu. Fun. Level Post Test #1') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.eductionalPostTest1   ? data.custAssessments.eductionalPostTest1 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Category of Assessment#2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.catOfAssessment2   ? data.custAssessments.catOfAssessment2 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Date Of Pre-Test Score#2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + $filter('dateFormat')(data.custAssessments.dateOfPreTestScore2) + '     </p>';
                            } else if (col.displayText.indexOf('Pre-Test Score#2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.preTestScore2   ? data.custAssessments.preTestScore2 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Edu. Fun. Level Pre Test #2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.eductionalPreTest2   ? data.custAssessments.eductionalPreTest2 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Recent Post-Test Score #2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + $filter('dateFormat')(data.custAssessments.dateOfPostTestScore2) + '     </p>';
                            } else if (col.displayText.indexOf('Post Test Score#2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.postTestScore2   ? data.custAssessments.postTestScore2 : ""  + '     </p>';
                            } else if (col.displayText.indexOf('Edu. Fun. Level Post Test #2') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.eductionalPostTest2   ? data.custAssessments.eductionalPostTest2 : ""  + '     </p>';
                            }else if (col.displayText.indexOf('Category of Assessment#3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.catOfAssessment3   ? data.custAssessments.catOfAssessment3 : ""  + '     </p>';
                            }else if (col.displayText.indexOf('Pre-Test Score#3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.preTestScore3   ? data.custAssessments.preTestScore3 : ""  + '     </p>';
                            }else if (col.displayText.indexOf('Date of Pre-Test Score#3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' +  $filter('dateFormat')(data.custAssessments.dateOfPreTestScore3) + '     </p>';
                            }else if (col.displayText.indexOf('Edu. Fun. Level Pre Test #3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.eductionalPreTest3   ? data.custAssessments.eductionalPreTest3 : ""  + '     </p>';
                            }else if (col.displayText.indexOf('Recent Post-Test Score #3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' +  $filter('dateFormat')(data.custAssessments.dateOfPostTestScore3) + '     </p>';
                            }else if (col.displayText.indexOf('Post Test Score#3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.postTestScore3   ? data.custAssessments.postTestScore3 : ""  + '     </p>';
                            }else if (col.displayText.indexOf('Edu. Fun. Level Post Test #3') > -1) {
                                custAssessmentsDetail = custAssessmentsDetail + '<p>' + data.custAssessments.eductionalPostTest3   ? data.custAssessments.eductionalPostTest3 : ""  + '     </p>';
                            }
                        }
                        return custAssessmentsDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custCBIPrograms.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custCBIProgramsDetail = '';
                        if (data.custCBIPrograms) {
                            var field = col.field.substr(col.field.indexOf('.') + 1);
                            _.forEach(data.custCBIPrograms, function (program) {
                                if (col.displayText.indexOf('Group Participation Date') > -1) {                                    
                                    custCBIProgramsDetail = custCBIProgramsDetail + '<p>' + (program.groupparticipationdate ? $filter('dateFormat')(program.groupparticipationdate) : '') + '     </p>';
                                }
                                else if (col.displayText.indexOf('Participation Notes') > -1) {
                                    custCBIProgramsDetail = custCBIProgramsDetail + '<p>' + (program.participationnotes ? program.participationnotes : '') + '     </p>';
                                }
                                else if (col.displayText.indexOf('Check-In Score') > -1) {                                    
                                    custCBIProgramsDetail = custCBIProgramsDetail + '<p>' + (program.checkin ? program.checkin : '') + '     </p>';
                                }
                                else if (col.displayText.indexOf('Check-Out Score') > -1) {                                    
                                    custCBIProgramsDetail = custCBIProgramsDetail + '<p>' + (program.checkout  ? program.checkout : '') + '     </p>';
                                } else {
                                    custCBIProgramsDetail = '<p>' + (program[field] || '') + '</p>';
                                }
                            })
                            return custCBIProgramsDetail;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custLiteYouth.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custLiteYouthDetail = '';
                        if (data.custLiteYouth) {
                            if (col.displayText.indexOf('Parent First Name') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.firstname ? data.custLiteYouth.firstname : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Parent Last Name') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.lastname ? data.custLiteYouth.lastname : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Parent Phone') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.phone ? data.custLiteYouth.phone : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Parent Email') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.email ? data.custLiteYouth.email : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Employment Status') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.employementstatus ? data.custLiteYouth.employementstatus : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Employment Other') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.employementother ? data.custLiteYouth.employementother : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Parents at Home?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.parentathome ? data.custLiteYouth.parentathome : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Is Family Involved in School/Activities?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.familyinvolved ? data.custLiteYouth.familyinvolved : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Family/client Referrals') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.familyreferrals ? data.custLiteYouth.familyreferrals : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('School Status') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.schoolstatus ? data.custLiteYouth.schoolstatus : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Current School Attending') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.currentschool ? data.custLiteYouth.currentschool : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Last School Attended Prior') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.lastschool ? data.custLiteYouth.lastschool : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Current Grade Level') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.currentgrade ? data.custLiteYouth.currentgrade : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Attendance Rate (%)') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.attendancerate ? data.custLiteYouth.attendancerate : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Grade Average') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.gradeavg ? data.custLiteYouth.gradeavg : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Number of suspensions at school') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.suspensions ? data.custLiteYouth.suspensions : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Number of infractions at school') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.infractions ? data.custLiteYouth.infractions : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Group sessions attended') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.groupsession ? data.custLiteYouth.groupsession : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Number of lunches served') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.numberoflunches ? data.custLiteYouth.numberoflunches : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Academic Tutoring Needed?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.academictutoring ? data.custLiteYouth.academictutoring : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Number of Academic Tutoring Hours') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.academichour ? data.custLiteYouth.academichour : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Mental Health Check-Ins Required?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.mentalhealthcheckins ? data.custLiteYouth.mentalhealthcheckins : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('If Yes, Frequency (in weeks)') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.mentalhealthfreq ? data.custLiteYouth.mentalhealthfreq : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Financial Literacy Received?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.financialliteracy ? data.custLiteYouth.financialliteracy : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Workers Permit?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.workerspermit ? data.custLiteYouth.workerspermit : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Selective Service Registration?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.serviceregistration ? data.custLiteYouth.serviceregistration : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Participated in Extracurricular Activities?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.extracurricular ? data.custLiteYouth.extracurricular : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('If Yes, Please describe') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.extracurricularother ? data.custLiteYouth.extracurricularother : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('Postsecondary Acceptance?') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.postsecondary ? data.custLiteYouth.postsecondary : ""  + '     </p>';
                            }
                            if (col.displayText.indexOf('postsecondaryother') > -1) {
                                custLiteYouthDetail = custLiteYouthDetail + '<p>' + data.custLiteYouth.postsecondaryother ? data.custLiteYouth.postsecondaryother : ""  + '     </p>';
                            }
                        }
                        return custLiteYouthDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('custNotes.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var custNotesDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.custNotes, function (custNotes) {
                            if (col.displayText.indexOf('Notes Date') > -1) {
                                custNotesDetail = custNotesDetail + '<p>' + $filter('dateFormat')(custNotes.notesDate) + '     </p>';
                            } else if (col.displayText.indexOf('Notes') > -1) {
                                custNotesDetail = custNotesDetail + '<p>' + custNotes.notes + '     </p>';
                            }
                            else if (col.displayText.indexOf('Created On') > -1) {
                                custNotesDetail = custNotesDetail + '<p>' + $filter('dateFormat')(custNotes.created) + '     </p>';
                            } else if (col.displayText.indexOf('Created By') > -1) {
                                custNotesDetail = custNotesDetail + '<p>' + custNotes.createdBy.firstName+" "+custNotes.createdBy.lastName + '     </p>';
                            }else {
                                custNotesDetail = custNotesDetail + '<p>' + custNotes[field] + '     </p>';
                            }
                        })
                        return custNotesDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Regions') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var regions = '';
                        _.forEach(data.regions, function (region) {
                            regions = regions + '<p>' + region.regionDesc + '     </p>';
                        })
                        return regions;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Service Regions') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var regionDesc = '';
                        if(data.serviceRegions) {
                            _.forEach(data.serviceRegions, function (regions) {
                                if (regions.regionDesc) {
                                    regionDesc = regionDesc + '<p>' + regions.regionDesc + '     </p>';
                                }
                            })
                            return regionDesc;
                        } else if(data.regions){
                            _.forEach(data.regions, function (regions) {
                                if (regions.regionDesc) {
                                    regionDesc = regionDesc + '<p>' + regions.regionDesc + '     </p>';
                                }
                            })
                            return regionDesc;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Contact Type') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var contactType = '';
                        _.forEach(data.caseMgntReviews, function (caseMgnt) {
                            contactType = contactType + '<p>' + caseMgnt.contactType + '     </p>';
                        })
                        return contactType;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Review Topic') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var topic = '';
                        _.forEach(data.caseMgntReviews, function (caseMgnt) {
                            topic = topic + '<p>' + caseMgnt.topic + '     </p>';
                        })
                        return topic;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Date of Contact') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var date = '';
                            _.forEach(data.caseMgntReviews, function (caseMgnt) {
                                if (!_.isEmpty(caseMgnt.date) && caseMgnt.date !== null) {
                                    date = date + '<p>' + $filter('dateFormat')(caseMgnt.date) + '     </p>';
                                }
                            })
                        return date;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Indcident Name') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var incidentName = '';
                        _.forEach(data.incidentMgnts, function (incidentMgnt) {
                            if (!_.isEmpty(incidentMgnt.incidentName)) {
                                incidentName = incidentName + '<p>' + incidentMgnt.incidentName + '     </p>';
                            }
                        })
                        return incidentName;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Incident Date') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var date = '';
                        _.forEach(data.incidentMgnts, function (incidentMgnt) {
                            date = date + '<p>' + $filter('dateFormat')(incidentMgnt.date) + '     </p>';
                        })
                        return date;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Type of Incident') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var incidentType = '';
                        _.forEach(data.incidentMgnts, function (incidentMgnt) {
                            if (!_.isEmpty(incidentMgnt.typeOfIncident)) {
                                incidentType = incidentType + '<p>' + incidentMgnt.typeOfIncident + '     </p>';
                            }
                        })
                        return incidentType;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Other Type of Incident') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var otherIncident = '';
                        _.forEach(data.incidentMgnts, function (incidentMgnt) {
                            if (!_.isEmpty(incidentMgnt.othertypeOfIncident)) {
                                otherIncident = otherIncident + '<p>' + incidentMgnt.othertypeOfIncident + '     </p>';
                            }
                        })
                        return otherIncident;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Resolution Steps') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var resolutionSteps = '';
                        _.forEach(data.incidentMgnts, function (incidentMgnt) {
                            if (!_.isEmpty(incidentMgnt.resolutionSteps)) {
                                resolutionSteps = resolutionSteps + '<p>' + incidentMgnt.resolutionSteps + '     </p>';
                            }
                        })
                        return resolutionSteps;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Incident Notes') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var incidentNote = '';
                        _.forEach(data.incidentMgnts, function (incidentMgnt) {
                            if (!_.isEmpty(incidentMgnt.incidentNote)) {
                                incidentNote = incidentNote + '<p>' + incidentMgnt.incidentNote + '     </p>';
                            }
                        })
                        return incidentNote;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText.indexOf('IsAdditionalCost') >-1) {
                    var isAddReview = '';
                    var splitCost = col.displayText.split(" ");
                     if(splitCost[0] == 'Client'){
                         isAddReview = 'caseMgntReviews';
                     } else if (splitCost[0] == 'Program'){
                         isAddReview = 'programreviews';
                     } else if (splitCost[0] == 'Custody'){
                         isAddReview = 'custodyreviews';
                     }
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var isAdditionalCost = '';
                        if(data[isAddReview]) {
                            _.forEach(data[isAddReview], function (caseMgnt) {
                                isAdditionalCost = isAdditionalCost + '<p>' + (caseMgnt.isAdditionalCost ? "Yes" : "No") + '     </p>';
                            })
                        }
                        return isAdditionalCost;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText.indexOf('Need') > -1) {
                    var needReview = '';
                    var splitNeed = col.displayText.split(" ");
                    if(splitNeed[0] == 'Client'){
                        needReview = 'caseMgntReviews';
                    } else if (splitNeed[0] == 'Program'){
                        needReview = 'programreviews';
                    } else if (splitNeed[0] == 'Custody'){
                        needReview = 'custodyreviews';
                    }
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var need = '';
                        if(data[needReview]) {
                            _.forEach(data[needReview], function (caseMgnt) {
                               need = need + '<p>' + (caseMgnt.need ? caseMgnt.need : '-') + '     </p>';
                            })
                        }
                        return need;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText.indexOf('Cost')>-1){
                    var costReview = '';
                    var splitAddCost = col.displayText.split(" ");
                    if(splitAddCost[0] == 'Client'){
                        costReview = 'caseMgntReviews';
                    } else if (splitAddCost[0] == 'Program'){
                        costReview = 'programreviews';
                    } else if (splitAddCost[0] == 'Custody'){
                        costReview = 'custodyreviews';
                    }
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var additionalCost = '';
                        if(data[costReview]) {
                            _.forEach(data[costReview], function (caseMgnt) {
                                additionalCost = additionalCost + '<p>' + (caseMgnt.additionalCost ? caseMgnt.additionalCost : '-') + '     </p>';
                            })
                        }
                        return additionalCost;
                    }).withOption('defaultContent', ' '))
                }else if (col.displayText == 'Assessment Type') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var Type = '';
                        _.forEach(data.assessments, function (assessment) {
                            Type = Type + '<p>' + $filter('getAssessmentType')(assessment.type) + '     </p>';
                        })
                        return Type;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Date of Assessment') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var date = '';
                        _.forEach(data.assessments, function (assessment) {
                            date = date + '<p>' + $filter('dateFormat')(assessment.updated) + '     </p>';
                        })
                        return date;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Skill Set') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var ssetDesc = '';
                        _.forEach(data.skillsset, function (skill) {
                            ssetDesc = ssetDesc + '<p>' + skill.ssetDesc + '     </p>'; //append #5 spaces to generate excel, csv and PDF with
                        })
                        return ssetDesc;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Monthly Income Amount') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var monthlyIncome = '';
                        if (!_.isEmpty(data.incomes)) {
                            _.forEach(data.incomes, function (income) {
                                monthlyIncome = monthlyIncome + '<p>' + (income.monthlyIncome ? income.monthlyIncome : '') + '     </p>';
                            })
                            return monthlyIncome;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Current Income') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var currentIncome = '';
                        if (!_.isEmpty(data.incomes)) {
                            _.forEach(data.incomes, function (income) {
                                currentIncome = currentIncome + '<p>' + (income.currentIncome ? income.currentIncome : '') + '     </p>';
                            })
                            return currentIncome;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Obligation') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var financial = '';
                        if (!_.isEmpty(data.obligations)) {
                            _.forEach(data.obligations, function (obligation) {
                                financial = financial + '<p>' + (obligation.financialOb ? obligation.financialOb : '') + ' (' + (obligation.financialObAmount ? obligation.financialObAmount : '')
                                    + (obligation.financialObTime ? '/ '+ obligation.financialObTime : '')+ ' ,' + $filter('dateFormat') (obligation.financialObStartDate ? obligation.financialObStartDate : '-')+ ' to ' + $filter('dateFormat') (obligation.financialObEndDate ? obligation.financialObEndDate : '-')+ ' ) </p>';
                            })
                            return financial;
                        }
                    }).withOption('defaultContent', ' '))
                }else if (col.displayText == 'Client designated as Homeless?') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var financial = '';
                       if (data.homeless) {
                           financial =   data.homelessnotes ? data.homeless + ' (' + data.homelessnotes + ' )' : data.homeless ;
                        }else{
                           financial =  data.homeless ;
                       }
                        return financial;
                    }).withOption('defaultContent', ' '))
                }
                else if (col.displayText == 'Balance Due(Total Obligation - Total Contribution)') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var financial = '';
                        if (!_.isEmpty(data.totalobconamount)) {
                            _.forEach(data.totalobconamount, function (obj) {
                                if(obj.obFlag) {
                                    financial += '<p>' + obj.obligation + "( " + obj.total + "-" + obj.contAmount + ")= " + obj.balance;
                                    +')     </p>';
                                }else{
                                    financial += '<p>' + obj.obligation + "( No data available)   </p>";

                                }
                            })
                            return financial;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Contributions') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var financial = '';
                        if (!_.isEmpty(data.contributions)) {
                            _.forEach(data.contributions, function (contribution) {
                                financial = financial + '<p>' + (contribution.expense ? contribution.expense : '') + ' (' + (contribution.amount ? contribution.amount : '-') + ' ,'
                                    + $filter('dateFormat') (contribution.paidDate ? contribution.paidDate : '-')  + ')     </p>';
                            })
                            return financial;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Balance Due') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var balanceDue = '';
                        if(!_.isEmpty(data.contributions)){
                            for(var i=0;i<data.contributions.length;i++){
                                var tot=0;
                                for(var j=0;j<data.obligations.length;j++){
                                    if(data.obligations[j].financialOb.toLowerCase() == data.contributions[i].expense.toLowerCase()){
                                        tot += data.obligations[j].financialObAmount;
                                        balanceDue = balanceDue + '<p>' + (data.contributions[i].expense ? data.contributions[i].expense : '') + ' (' + ($filter('currencyFormat')(tot - data.contributions[i].amount)) + ')     </p>';
                                    }
                                }
                                if(!tot){
                                    balanceDue = balanceDue + '<p>' + (data.contributions[i].expense ? data.contributions[i].expense : '') + ' (' + ($filter('currencyFormat')(-data.contributions[i].amount)) + ')     </p>';
                                }
                            }
                            return balanceDue;
                        }else{
                            for(var j=0;j<data.obligations.length;j++){
                                balanceDue = balanceDue + '<p>' + (data.obligations[j].financialOb ? data.obligations[j].financialOb : '') + ' (' + ($filter('currencyFormat')(data.obligations[j].financialObAmount)) + ')     </p>';
                            }
                            return balanceDue;
                        }
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText.indexOf('Date') > -1 && col.field.indexOf('.') == -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return $filter('dateFormat')(data[col.field]);
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText.indexOf('Investment') > -1 || col.displayText.indexOf('Total') > -1 || col.displayText.indexOf('Cost') > -1 || col.displayText.indexOf('Amount') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return $filter('currencyFormat')(data[col.field]);
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'User Assigned') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var userName = '';
                        _.forEach(data.assignedTo, function (user) {
                            userName = userName + '<p>' + (user.userID ? user.userID.firstName + " " + user.userID.lastName : "") + '     </p>';
                        })
                        return userName;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Dependents') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var dependentName = '';
                        _.forEach(data.dependents, function (depName) {
                            if (!_.isEmpty(depName.dependentName)) {
                                dependentName = dependentName + '<p>' + depName.dependentName + '     </p>';
                            }
                        })
                        return dependentName;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Policy Number') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var policyNumber = '';
                        _.forEach(data.medicalInsurance, function (medical) {
                            if (!_.isEmpty(medical.policyNumber)) {
                                policyNumber = policyNumber + '<p>' + medical.policyNumber + '     </p>';
                            }
                        })
                        return policyNumber;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Insurance Carrier') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var insuranceCarrier = '';
                        _.forEach(data.medicalInsurance, function (medical) {
                            if (medical.insuranceCarrier) {
                                insuranceCarrier = insuranceCarrier + '<p>' + medical.insuranceCarrier.insuranceCarrier + '     </p>';
                            }
                        })
                        return insuranceCarrier;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Supervisor Type') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var supervisorType = '';
                        _.forEach(data.supervisors, function (supervisor) {
                            if (!_.isEmpty(supervisor.supervisorID)) {
                                supervisorType = supervisorType + '<p>' + supervisor.supervisorID.supervisorDesc + '     </p>';
                            }
                        })
                        return supervisorType;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Supervisor Name') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var officerName = '';
                        _.forEach(data.supervisors, function (supervisor) {
                            if (supervisor.officerName != '') {
                                officerName = officerName + '<p>' + supervisor.officerName + '     </p>';
                            }
                        })
                        return officerName;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Supervisor Number') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var officerNumber = '';
                        _.forEach(data.supervisors, function (supervisor) {
                            if (supervisor.officerNumber != '') {
                                officerNumber = officerNumber + '<p>' + supervisor.officerNumber + '     </p>';
                            }
                        })
                        return officerNumber;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Supervisor Email') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var supervisorEmail = '';
                        _.forEach(data.supervisors, function (supervisor) {
                            if (supervisor.email) {
                                supervisorEmail = supervisorEmail + '<p>' + supervisor.email + '     </p>';
                            }
                        })
                        return supervisorEmail;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Supervisor Cell Number') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var supervisorCellNumber = '';
                        _.forEach(data.supervisors, function (supervisor) {
                            if (supervisor.cellNumber) {
                                supervisorCellNumber = supervisorCellNumber + '<p>' + supervisor.cellNumber + '     </p>';
                            }
                        })
                        return supervisorCellNumber;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Custody Arrangement') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var specifyCustodyArrangement = '';
                        _.forEach(data.dependents, function (deptCA) {
                            if ((deptCA.specifyCustodyArrangement != '') && (deptCA.specifyCustodyArrangement != null)) {
                                specifyCustodyArrangement = specifyCustodyArrangement + '<p>' + deptCA.specifyCustodyArrangement + '     </p>';
                            }
                        });
                        return specifyCustodyArrangement;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Litigation In Process') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var litigation = '';
                        _.forEach(data.dependents, function (deptLitigation) {
                            if (deptLitigation.hasLitigation || deptLitigation.hasLitigation == false) {
                                litigation = litigation + '<p>' + (deptLitigation.hasLitigation ? 'Yes' : 'No') + '     </p>';
                            }
                        });
                        return litigation;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Financial Obligations' || col.displayText == 'Contributions Expenses' || col.displayText == 'Active Medical Insurance' || col.displayText == 'Qualify for Disability' || col.displayText == 'Eligible for Food Stamps' || col.displayText == 'Receiving Food Stamps?' || col.displayText == 'Learning or Cognitive Disability' || col.displayText == 'Supervision Status') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        return data[col.field] == true ? 'Yes' : 'No';
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('addresses.') > -1 || col.field.indexOf('prereleasecontacts.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var addrDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.addresses || data.prereleasecontacts, function (addresse) {
                            if (field.indexOf('residencetype') > -1) {
                                addrDetail = addrDetail + '<p>' + (addresse.residencetype ? addresse.residencetype.residenceTypeDesc : '') + '     </p>';
                            } else if (col.displayText.indexOf('State') > -1) {
                                addrDetail = addrDetail + '<p>' + (addresse.state ? addresse.state.stateDesc : '') + '     </p>';
                            }else if (col.displayText == 'Region') {
                                _.forEach(addresse.region, function (reg) {
                                    addrDetail = addrDetail + '<p>' + (reg ? reg : '') + '     </p>';
                                })
                                } else if (col.displayText.indexOf('Phone') > -1) {
                                if (addresse.phone && addresse.phone.length > 0) {
                                    var hasPrimary = _.find(addresse.phone, {'phoneType': 'Primary'}) || _.find(addresse.phone, {'phoneType': ''});
                                    hasPrimary = hasPrimary ? hasPrimary.phoneNum : '';
                                    if (col.displayText == 'Primary Phone') {
                                        addrDetail = addrDetail + '<p>' + hasPrimary + '     </p>';
                                    } else if (col.displayText == 'Secondary Phone') {
                                        var secondaries = [];
                                        _.filter(addresse.phone, function (phone) {
                                            if (phone.phoneNum != hasPrimary) {
                                                secondaries.push(phone.phoneNum);
                                            }
                                        });
                                        addrDetail = addrDetail + '<p>' + secondaries.join(", ") + '     </p>';
                                    }
                                }
                            } else if (col.displayText.indexOf('Date') > -1) {
                                addrDetail = addrDetail + '<p>' + ($filter('dateFormat')(addresse[field])) + '     </p>';
                            } else if (col.displayText.indexOf('Move') > -1) {
                                addrDetail = addrDetail + '<p>' + ($filter('dateFormat')(addresse[field])) + '     </p>';
                            } else if (field.indexOf('address1') > -1) {
                                addrDetail = addrDetail + '<p>' + (addresse.address1 ? addresse.address1 : '') + '     </p>';
                            } else if (field.indexOf('city') > -1) {
                                addrDetail = addrDetail + '<p>' + (addresse.city ? addresse.city : '') + '     </p>';
                            } else if (field.indexOf('residenceTime') > -1) {
                                addrDetail = addrDetail + '<p>' + (addresse.residenceTime ? addresse.residenceTime : '') + '     </p>';
                            } else if (field.indexOf('zip') > -1) {
                                addrDetail = addrDetail + '<p>' + (addresse.zip ? addresse.zip : '') + '     </p>';
                            } else {
                                addrDetail = addrDetail + '<p>' + addresse[field] ? addresse[field] : '' + '     </p>';
                            }
                        })
                        return addrDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('educations.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var eduDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.educations, function (education) {
                            if (col.displayText.indexOf('State') > -1) {
                                eduDetail = eduDetail + '<p>' + (education.state ? education.state.stateDesc : '') + '     </p>';
                            } else if (col.displayText.indexOf('Date') > -1) {
                                eduDetail = eduDetail + '<p>' + ($filter('dateFormat')(education[field])) + '     </p>';
                            } else if (field.indexOf('schoolName') > -1) {
                                eduDetail = eduDetail + '<p>' + (education.schoolName ? education.schoolName : '') + '     </p>';
                            } else if (field.indexOf('city') > -1) {
                                eduDetail = eduDetail + '<p>' + (education.city ? education.city : '') + '     </p>';
                            } else if (field.indexOf('year') > -1) {
                                eduDetail = eduDetail + '<p>' + (education.year ? education.year : '') + '     </p>';
                            } else {
                                eduDetail = eduDetail + '<p>' + education[field] ? education[field] : '' + '     </p>';
                            }
                        })
                        return eduDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('employments.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var empDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.employments, function (employment) {
                            if (col.displayText.indexOf('State') > -1) {
                                empDetail = empDetail + '<p>' + employment.state.stateDesc + '     </p>';
                            } else if (col.displayText.indexOf('Job Code') > -1) {
                                empDetail = empDetail + '<p>' + employment.jobcode.jobDesc + '     </p>';
                            } else if (col.displayText.indexOf('Employment Type') > -1) {
                                empDetail = empDetail + '<p>' + employment.emptype.employmenttypeDesc + '     </p>';
                            } else if (col.displayText.indexOf('Date') > -1) {
                                empDetail = empDetail + '<p>' + ($filter('dateFormat')(employment[field])) + '     </p>';
                            }
                            else if (col.displayText == 'Job Title') {
                                empDetail = empDetail + '<p>' + employment.jobtitle + '     </p>';
                            } else if (col.displayText == 'Job Description') {
                                empDetail = empDetail + '<p>' + employment.jobdesc + '     </p>';
                            }else if (col.displayText == 'Name of Supervisor') {
                                empDetail = empDetail + '<p>' + employment.supervisorname + '     </p>';
                            } else if (col.displayText == 'Reason for Leaving') {
                                empDetail = empDetail + '<p>' + employment.leavingreason + '     </p>';
                            } else if (col.displayText == 'Employer') {
                                empDetail = empDetail + '<p>' + employment.employer + '     </p>';
                            } else if (col.displayText == 'Job Title') {
                                empDetail = empDetail + '<p>' + employment.jobtitle + '     </p>';
                            } else if (col.displayText == 'Wage') {
                                empDetail = empDetail + '<p>' + employment.wage + '     </p>';
                            } else if (col.displayText == 'Average Hours Worked Per Week') {
                                empDetail = empDetail + '<p>' + employment.avgHours + '     </p>';
                            } else if (col.displayText == 'Address') {
                                empDetail = empDetail + '<p>' + employment.address1 + '     </p>';
                            } else if (col.displayText == 'City') {
                                empDetail = empDetail + '<p>' + employment.city + '     </p>';
                            } else if (col.displayText == 'State') {
                                empDetail = empDetail + '<p>' + employment.state + '     </p>';
                            } else if (col.displayText == 'Zip') {
                                empDetail = empDetail + '<p>' + employment.zip + '     </p>';
                            } else if (col.displayText == 'Employer Phone') {
                                empDetail = empDetail + '<p>' + employment.phone + '     </p>';
                            } else if (col.displayText == 'Currently Employed') {
                                empDetail = empDetail + '<p>' + employment.isEmployed + '     </p>';
                            } else if (col.displayText == 'Positive or Negative Termination') {
                                empDetail = empDetail + '<p>' + employment.termination + '     </p>';
                            } else if (col.displayText == 'Promotion or Wage Change') {
                                var wageType = ''
                                if (employment.hasPromotionOrWage == true) {
                                    wageType = 'Yes';
                                } else {
                                    wageType = 'No';
                                }
                                empDetail = empDetail + '<p>' + wageType + '  </p>';
                             } else if (!_.isEmpty(employment.newjob)) {
                                if (col.displayText == 'New Job Title') {
                                   if(!_.isEmpty(employment.newjob.jobtitle)){
                                        empDetail = empDetail + '<p>' + employment.newjob.jobtitle + '     </p>';
                                    }
                                } else if (col.displayText == 'New Wage') {
                                    if(!_.isEmpty(employment.newjob.wage)) {
                                        empDetail = empDetail + '<p>' + employment.newjob.wage + '     </p>';
                                    }
                                } else if (col.displayText == 'Additional Details') {
                                    if(!_.isEmpty(employment.newjob.details)) {
                                        empDetail = empDetail + '<p>' + employment.newjob.details + '     </p>';
                                    }
                                }
                              } else {
                                empDetail = empDetail + '<p>' + employment[field] ? employment[field] : '' + '     </p>';
                            }
                        })
                        return empDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('chronicillnesses.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var chronDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.chronicillnesses, function (illnesses) {
                            if (col.displayText.indexOf('Type of Medication') > -1) {
                                _.forEach(illnesses.prescribedMedications, function (medication) {
                                    chronDetail = chronDetail + '<p>' + (medication.type ? medication.type : '') + '     </p>';
                                })
                            } else if (col.displayText.indexOf('Prescribed Dosage') > -1) {
                                _.forEach(illnesses.prescribedMedications, function (medication) {
                                    chronDetail = chronDetail + '<p>' + (medication.dosage ? medication.dosage : '') + '     </p>';
                                })
                            }
                            if (col.displayText.indexOf('Counter Medication Type') > -1) {
                                _.forEach(illnesses.counterMedications, function (medication) {
                                    chronDetail = chronDetail + '<p>' + (medication.type ? medication.type : '') + '     </p>';
                                })
                            } else if (col.displayText.indexOf('Counter Medication Dosage') > -1) {
                                _.forEach(illnesses.counterMedications, function (medication) {
                                    chronDetail = chronDetail + '<p>' + (medication.dosage ? medication.dosage : '') + '     </p>';
                                })
                            } else {
                                chronDetail = chronDetail + '<p>' + (illnesses[field] ? illnesses[field] : "") + '     </p>';
                            }
                        })
                        return chronDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('physicalDisabilities.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var physicalDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.physicalDisabilities, function (physical) {
                            if (col.displayText.indexOf('Medical Equipment Needs') > -1) {
                                physicalDetail = physicalDetail + '<p>' + physical[field] + ',' + physical.medicalEquipmentNeed + '     </p>';
                            } else if (col.displayText.indexOf('Type of Medication') > -1) {
                                _.forEach(physical.prescribedMedications, function (medication) {
                                    physicalDetail = physicalDetail + '<p>' + (medication.type ? medication.type : '') + '     </p>';
                                })
                            }else if(col.displayText.indexOf('Prescribed Dosage') > -1) {
                                _.forEach(physical.prescribedMedications, function (medication) {
                                    physicalDetail = physicalDetail + '<p>' + (medication.dosage ? medication.dosage : '') + '     </p>';
                                })
                            }else {
                                physicalDetail = physicalDetail + '<p>' + (physical[field] ? physical[field] :"") + '     </p>';
                            }
                        })
                        return physicalDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('mentalhealths.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var mhealthDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.mentalhealths, function (mentalhealth) {
                            if (col.displayText.indexOf('Date') > -1) {
                                mhealthDetail = mhealthDetail + '<p>' + ($filter('dateFormat')(mentalhealth[field])) + '     </p>';
                            } else if(col.displayText.indexOf('Medication Type') > -1) {
                                _.forEach(mentalhealth.prescribedMedications, function (medication) {
                                    mhealthDetail = mhealthDetail + '<p>' + (medication.type ? medication.type : '') + '     </p>';
                                })
                            } else if(col.displayText.indexOf('Prescribed Dosage') > -1) {
                                _.forEach(mentalhealth.prescribedMedications, function (medication) {
                                    mhealthDetail = mhealthDetail + '<p>' + (medication.dosage ? medication.dosage : '') + '     </p>';
                                })
                            } else if (col.displayText.indexOf('Counter Medication Type') > -1) {
                                _.forEach(mentalhealth.counterMedications, function (medication) {
                                   if(!_.isEmpty(medication.type)){
                                        mhealthDetail = mhealthDetail + '<p>' + (medication.type ? medication.type : '') + '     </p>';
                                    }
                                })
                            } else if (col.displayText.indexOf('Counter Medication Dosage') > -1) {
                                _.forEach(mentalhealth.counterMedications, function (medication) {
                                    if(!_.isEmpty(medication.dosage)) {
                                        mhealthDetail = mhealthDetail + '<p>' + (medication.dosage ? medication.dosage : '') + '     </p>';
                                    }
                                })
                            }  else {
                                mhealthDetail = mhealthDetail + '<p>' + mentalhealth[field] ? mentalhealth[field] : '' + '     </p>';
                            }
                        })
                        return mhealthDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('substanceabuses.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var subDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.substanceabuses, function (substance) {
                            if (col.displayText.indexOf('Date of Most Recent Relapse') > -1) {
                                subDetail = subDetail + '<p>' + ($filter('dateFormat')(substance[field])) + '     </p>';
                            }
                           else if (col.displayText.indexOf('Type of Medication') > -1) {
                                _.forEach(substance.prescribedMedications, function (medication) {
                                    if(!_.isEmpty(medication.type)) {
                                        subDetail = subDetail + '<p>' + (medication.type ? medication.type : '') + '     </p>';
                                    }
                                })
                            } else if (col.displayText.indexOf('Prescribed Dosage') > -1) {
                                _.forEach(substance.prescribedMedications, function (medication) {
                                    if(!_.isEmpty(medication.dosage)) {
                                        subDetail = subDetail + '<p>' + (medication.dosage ? medication.dosage : '') + '     </p>';
                                    }
                                })
                            } else {
                                subDetail = subDetail + '<p>' + (substance[field] ?  substance[field] : '')+ ' </p>';
                            }
                        })
                        return subDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('criminaljusticehistory.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var criminalDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.criminaljusticehistory, function (criminal) {
                            if (col.displayText.indexOf('Date') > -1 || col.displayText.indexOf('Probation/Parole') > -1) {
                                criminalDetail = criminalDetail + '<p>' + ($filter('dateFormat')(criminal[field])) + '     </p>';
                            } else if (col.displayText.indexOf('Assigned PO/CM') > -1) {
                                _.forEach(criminal.probationOfficer, function (user) {
                                    if (user.firstName) {
                                        criminalDetail = criminalDetail + '<p>' + user.firstName + " " + user.lastName + '     </p>';
                                    }
                                })
                            } else if (col.displayText.indexOf('Context') > -1) {
                                criminalDetail = criminalDetail + '<p>' + (criminal["crimetype"] === 'Crime Against Persons' ? criminal["crimetype"] + ' (' + criminal["againstPersons"] + ((criminal["againstPersons"] === 'Violent') ? +', ' + criminal["violent"] + ')' : (criminal["againstPersons"] === 'Non-Violent') ? +', ' + criminal["nonviolent"] + ')' : "") :
                                    (criminal["crimetype"] === 'Crime Against Property') ? criminal["crimetype"] + ' (' + criminal["againstProperty"] + ')' :
                                        (criminal["crimetype"] === 'Inchoate Crime') ? criminal["crimetype"] + ' (' + criminal["inchoateCrime"] + ')' :
                                            (criminal["crimetype"] === 'Statutory Crime') ? criminal["crimetype"] + ' (' + criminal["statutoryCrime"] + ')' : "") + '     </p>';
                            } else {
                                criminalDetail = criminalDetail + '<p>' + criminal[field] + '     </p>';
                            }
                        })
                        return criminalDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('inmateprograms.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var inmatDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.inmateprograms, function (inmateprogram) {
                            if (col.displayText.indexOf('Date') > -1) {
                                inmatDetail = inmatDetail + '<p>' + ($filter('dateFormat')(inmateprogram[field])) + '     </p>';
                            } else if (col.displayText == 'Service Type') {
                                inmatDetail = inmatDetail + '<p>' + inmateprogram.program.internalProgramNameDesc + '     </p>';
                            } else {
                                inmatDetail = inmatDetail + '<p>' + inmateprogram[field] + '     </p>';
                            }
                        })
                        return inmatDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('assignments.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var assignDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.assignments, function (assignment) {
                            if (col.displayText.indexOf('Date') > -1) {
                                assignDetail = assignDetail + '<p>' + ($filter('dateFormat')(assignment[field])) + '     </p>';
                            } else if (col.displayText == 'Status') {
                                assignDetail = assignDetail + '<p>' + assignment.status.assignmentstatusDesc + '     </p>';
                            } else if (col.displayText == 'Initiative') {
                                if (assignment.initiativeID) {
                                    assignDetail = assignDetail + '<p>' + assignment.initiativeID.initiativename.initiative + '     </p>';
                                }
                            } else if (col.displayText == 'Review Frequency') {
                                if (assignment.frequency) {
                                    assignDetail = assignDetail + '<p>' + assignment.frequency.assessmentfrequencyDesc + '     </p>';
                                }
                            } else {
                                assignDetail = assignDetail + '<p>' + assignment[field] + '     </p>';
                            }
                        })
                        return assignDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('rnrAnalyses.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var rnrDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.rnrAnalyses, function (rnr) {
                            if (rnr[field]) {
                                if (col.displayText == 'Risk of Recidivism' && rnr.recidivism != {}) {
                                    rnrDetail = rnrDetail + '<p>' + rnr.recidivism.recidivismRate + '% (' + rnr.recidivism.recidivisamPeriod + ')     </p>';
                                } else {
                                    rnrDetail = rnrDetail + '<p>' + rnr[field] + '     </p>';
                                }
                            }
                        })
                        return rnrDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('urinAnalyses.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var urinanalysisDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);
                        _.forEach(data.urinAnalyses, function (analysis) {
                            if (col.displayText.indexOf('Non Account User') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + analysis[field]  + '     </p></br>';
                            }if (col.displayText.indexOf('Date Administered') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + ($filter('dateFormat')(analysis[field])) + '     </p></br>';
                            }if (col.displayText.indexOf('Test Administration') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis.administrator ? analysis.administrator : "") + '     </p></br>';
                            } else if(col.displayText.indexOf('Lab Name') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + analysis[field]  + '     </p></br>';
                            } else if(col.displayText.indexOf('Type of drug') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis[field] ?  analysis[field] :"") + '     </p></br>';
                            } else if(col.displayText.indexOf('Type of drug test') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis[field] ?  analysis[field] :"") + '     </p></br>';
                            } else if(col.displayText.indexOf('Number of tests done') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis[field] ?  analysis[field] :"") + '     </p></br>';
                            }else if(col.displayText.indexOf('Results') > -1) {
                                if(!_.isEmpty(analysis.positive)){
                                    var pos = "";
                                    if(analysis.positive.reason && analysis.positive.percentage){
                                        pos = "("+analysis.positive.reason +", " +analysis.positive.percentage+")";
                                    }else if(analysis.positive.reason && !analysis.positive.percentage){
                                        pos = "("+analysis.positive.reason+")";
                                    }else if(!analysis.positive.reason && analysis.positive.percentage){
                                        pos = "("+analysis.positive.percentage+")";
                                    }
                                    urinanalysisDetail = urinanalysisDetail + '<p>' + analysis.result + pos  + '     </p></br>';
                                }else{
                                    urinanalysisDetail = urinanalysisDetail + '<p>' + analysis.result + '     </p></br>';
                                }
                            }else if(col.displayText.indexOf('Administrator Name') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis[field] ?  analysis[field] :"") + '     </p></br>';
                            } else if(col.displayText.indexOf('Type of drugs') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis[field] ?  analysis[field] :"") + '     </p></br>';
                            } else if(col.displayText.indexOf('If It was sent to the lab') > -1) {
                                urinanalysisDetail = urinanalysisDetail + '<p>' + (analysis[field] ?  analysis[field] :"") + '     </p></br>';
                            } 
                        })
                        return urinanalysisDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.field.indexOf('logmedications.') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var logMedicationDetail = '';
                        var field = col.field.substr(col.field.indexOf('.') + 1);                        
                        _.forEach(data.logMedication, function (logMedication) {
                            if (logMedication[field]) {
                                if (col.displayText.indexOf('Timestamp') > -1) {
                                    logMedicationDetail = logMedicationDetail + '<p>' + (logMedication[field] ? ($filter('date')(logMedication[field], 'MM-dd-yyyy HH:mm:ss')) : '') + '     </p>';
                                } else {
                                    logMedicationDetail = logMedicationDetail + '<p>' + logMedication[field] + '</p>';
                                }                                
                            }
                        })
                        return logMedicationDetail;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Assigned participants') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var assignName = '';
                        _.forEach(data.user, function (Name) {
                            if (Name) {
                                assignName = assignName + '<p>' + Name + '     </p>';
                            }
                        })
                        return assignName;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Services') {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        var programName = '';
                        _.forEach(data.services, function (service) {
                            if (service.programNameDesc) {
                                programName = programName + '<p>' + service.programNameDesc + '     </p>';
                            }
                        })
                        return programName;
                    }).withOption('defaultContent', ' '))
                } else if (col.displayText == 'Grant and Donations Sources') {
                        $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                            var gdSourceDesc = '';
                            _.forEach(data.gdSource, function (gdSource) {
                                if (gdSource.gdSourceDesc) {
                                    gdSourceDesc = gdSourceDesc + '<p>' + gdSource.gdSourceDesc + '     </p>';
                                }
                            })
                            return gdSourceDesc;
                        }).withOption('defaultContent', ' '))
                } else if (col.displayText.indexOf('Phone') > -1) {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(null).withTitle(col.displayText).renderWith(function (data) {
                        if (data.phone && data.phone.length > 0) {
                            var hasPrimary = _.find(data.phone, {'phoneType': 'Primary'}) || _.find(data.phone, {'phoneType': ''});
                            hasPrimary = hasPrimary ? hasPrimary.phoneNum : '';
                            if (col.displayText == 'Primary Phone') {
                                return hasPrimary;
                            } else if (col.displayText == 'Secondary Phone') {
                                var secondaries = [];
                                _.filter(data.phone, function (phone) {
                                    if (phone.phoneNum != hasPrimary) {
                                        secondaries.push(phone.phoneNum);
                                    }
                                });
                                return secondaries.join(", ");
                            }
                        }
                    }).withOption('defaultContent', ''))
                } else {
                    $scope.dtColumnsCR.push(DTColumnBuilder.newColumn(col.field).withTitle(col.displayText).withOption('defaultContent', ' '))
                }
            });
        }
        $scope.dataTransPrevious = query;
    };
    /*Participant Activity Report Changes --- End*/

    /*Participant Job Tracking Start */
    $scope.dtOptionsJob = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/participant/jobreports',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    '/reports/participant/jobreports/'+$rootScope.user.client.clientID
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
            {extend: 'csv', title: 'Reentry Job Report'},
            {extend: 'excel', title: 'Reentry Job Report '},
            {
                extend: 'pdf', title: 'Reentry Job Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
        .withOption('rowCallback', function(row, data) {
            if(data.lessThanCurrentDate){
                $(row).find('td:eq(3)').css('color', 'red');
            }
        })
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

    $scope.dtColumnsJob = [
        DTColumnBuilder.newColumn('ClientName').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('admitDate').withTitle('Admit Date').renderWith(function (data) {return $filter('dateFormat')(data); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('jobStart').withTitle('Job Start').renderWith(function (data) {return $filter('dateFormat')(data); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('30 Days').renderWith(function (data) {return  $filter('dateFormat')(data.thirtyDays); }).withOption('defaultContent', ''),
        DTColumnBuilder.newColumn('threeMonths').withTitle('3 Months').renderWith(function (data) {return $filter('dateFormat')(data); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('sixMonths').withTitle('6 Months').renderWith(function (data) {return $filter('dateFormat')(data); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('nineMonths').withTitle('9 Months').renderWith(function (data) {return $filter('dateFormat')(data); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('completionDate').withTitle('Completion Date').renderWith(function (data) {return $filter('dateFormat')(data); }).withOption('defaultContent', ' '),
    ];
    /*Particpant Job Tracking End*/

    /* Productivity Report*/
    $scope.showProductivityReport = false;

    $scope.getProductivityReport = function(form){
        $scope.$broadcast('show-errors-check-validity');if(form.$valid){
            $scope.showProductivityReport = true;
        }
    }

    $scope.getAllInitiativeLookups = function () {
        LookupService.getAllInitiativeLookups().then(function(res){
            $scope.attendanceInitiatives = res.data;
        },function (err) {
            toaster.pop({
                type: 'error',
                body:  'Error occurred during get all initiatives',
                showCloseButton: true,
                timeout: 3000
            });
        });

    }
    $scope.showInitiativeReport = false;
    $scope.getAttandanceByInitiative = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.iStartDate = $rootScope.stringToDateConversion($scope.attendanceInitiative.startDate);
            $scope.iEndDate = $rootScope.stringToDateConversion($scope.attendanceInitiative.endDate);
            var diffDays = parseInt(($scope.iEndDate - $scope.iStartDate) / (1000 * 60 * 60 * 24));
            if(diffDays > 365){
                ConfirmOnDelete.confirm("Large date range will result in huge data retrieval and affect processing time and readability of the report. Do you wish to continue?", function (data) {
                    if (data) {
                        $scope.showInitiativeReport = true;
                    }
                });
            }else{
                $scope.showInitiativeReport = true;
            }
        }
    }

    $scope.attendanceByPrcnt =[];
    $scope.attendanceInfo = [];
    $scope.getAttendanceByInitDate = function(id){
        $scope.attendanceInfo =[];
        if (id) {
            $http.get('/attendanceDetails/'+ $scope.attendanceInitiative.startDate + '/' +  $scope.attendanceInitiative.endDate + '/' + $scope.attendanceInitiative.initiative + '/'  + id).then(function (res) {
                $scope.attendanceByPrcnt = res.data;
                $scope.attendance_range = [];
                    var date1 = $rootScope.stringToDateConversion($scope.attendanceInitiative.startDate);
                    var date2 = $rootScope.stringToDateConversion($scope.attendanceInitiative.endDate);
                    while (date1 <= date2) {
                        $scope.attendance_range.push(moment(date1).set({
                            hour: 0,
                            minute: 0,
                            second: 0,
                            millisecond: 0
                        }).format("YYYY-MM-DD[T]HH:mm:ss"));
                        date1.setDate(date1.getDate() + 1);
                    }
                angular.forEach($scope.attendanceByPrcnt, function (attndnceDetail) {
                    var obj = {};
                    obj._id = attndnceDetail._id;
                    obj.ClientName = attndnceDetail.ClientName;
                    obj.initiatives = attndnceDetail.initiatives;
                    obj.partner = attndnceDetail.partner;
                    obj.track = attndnceDetail.track;
                    obj.log = [];
                    angular.forEach($scope.attendance_range, function (genrtedDate) {
                        angular.forEach(attndnceDetail.log, function (attndnceDate) {
                            if (genrtedDate.substring(0, 10) === attndnceDate.date.substring(0, 10)) {
                                var logTemp = {};
                                logTemp.id=attndnceDate._id
                                logTemp.date = attndnceDate.date.substring(0, 10);
                                logTemp.status = attndnceDate.status;
                                obj.log.push(logTemp);
                            }
                        })
                    })
                    $scope.attendanceInfo.push(obj);
                })
                   $state.go('reports.view_reports_attendance_details');
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.attendanceByPrcnt = [];
            })
        } else {
            $scope.attendanceByPrcnt = [];
        }

    }

    $scope.attendanceSuppliers = [];
    $scope.getAttendanceSupplier= function(initiativeID){
        $scope.attendanceInitiative.supplier="";
        $scope.showInitiativeReport = false;
        if(initiativeID){
            $http.get('/attendanceInitiative/attendancesupplier/'+ initiativeID ).then(function (res) {
                $scope.attendanceSuppliers =res.data

            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Something went wrong.',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        } else {
            $scope.attendanceSuppliers = [];
            $scope.showInitiativeReport = false;
        }
    }

    $scope.attendanceTracks = [];
    $scope.getAttendanceInitiativeTracks = function (initiativeID, supplierID) {
        $scope.attendanceInitiative.track=""
        $scope.showInitiativeReport = false;
        if(initiativeID && supplierID) {
            $http.get('/attendanceByInitiative/attendancetracks/' + initiativeID + '/' + supplierID).then(function (res) {
                $scope.attendanceTracks = res.data;
            }, function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'Error occurred during getting partner details',
                    showCloseButton: true,
                    timeout: 2000
                });
            })
        }else {
            $scope.attendanceTracks = [];
            $scope.showInitiativeReport = false;
        }
    }
    $scope.resetAttendanceTrack = function () {
        $scope.showInitiativeReport = false;
    }

    $scope.getViewPage= function () {
        $scope.check=false;
    }
    $scope.check=true;
    $scope.resetForm = function () {
        if($scope.check){
            $scope.attendanceInitiative = {};
            $scope.showInitiativeReport = false;
        } else{
            $scope.check=true;
            $scope.showInitiativeReport = true;
        }
    }

    $scope.attendanceInitiative = {};
    $scope.attendanceInitiative.initiative = '';
    $scope.attendanceInitiative.startDate;
    $scope.attendanceInitiative.endDate;
    $scope.genAttndnce =[];
    $scope.dtOptionsATI = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: 'reports/participant/attendanceInitiative',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                if($scope.attendanceInitiative) {
                    api.ajax.url(
                        'reports/participant/attendanceInitiative/' + $scope.attendanceInitiative.startDate + '/' + $scope.attendanceInitiative.endDate + '/' + JSON.stringify($scope.attendanceInitiative),
                    );
                }
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                return res;
            },
            error: function (res) {
            }
        })
        .withButtons([
            {
                text: 'CSV', title: 'Reentry AttendanceByInitiative',
                action: function (e, dt, node, config) {
                    $http.get('/attendanceByInitiative/' + $scope.attendanceInitiative.startDate + '/' +  $scope.attendanceInitiative.endDate + '/' + JSON.stringify($scope.attendanceInitiative)).then(function (res) {
                        ExportService.exportOptService('Reentry AttendanceByInitiative', '', '', 'CSV', res);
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
                text: "Excel", title: 'Reentry AttendanceByInitiative',
                action: function (e, dt, node, config) {
                    $http.get('/attendanceByInitiative/' + $scope.attendanceInitiative.startDate + '/' +  $scope.attendanceInitiative.endDate + '/' + JSON.stringify($scope.attendanceInitiative)).then(function (res) {
                        ExportService.exportOptService('Reentry AttendanceByInitiative', '', '', 'Excel', res);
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
        .withPaginationType('full_numbers')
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
            },{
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
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        })

    $scope.dtColumnsATI = [
        DTColumnBuilder.newColumn('ClientName').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('initiatives').withTitle('Initative').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('partner').withTitle('Partner').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('track').withTitle('Track').withOption('defaultContent', ' '),
        // DTColumnBuilder.newColumn('region').withTitle('Service Region').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('noOfPresent').withTitle('No. of Days Present').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('noOfAbsent').withTitle('No. of Days Absent').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('recordedBy').withTitle('Recorded By').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Attendance By Initiative').notSortable().renderWith(function (data) {
            return "<button type='button' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='View Attendance' onclick='angular.element(this).scope().getAttendanceByInitDate(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-log-in'></i></button>"
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtOptionsADDetail = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {extend: 'csv', title: 'Reentry Attendance Detail'},
            {extend: 'excel', title: 'Reentry Attendance Detail'}
        ])
        .withOption('search', {
            smart: false
        }).withOption('responsive', true);

        $scope.dtOptionsPR = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: 'reports/participant/productivityAllCount',
                type: 'GET',
                data: function (d, settings) {
                    var api = new $.fn.dataTable.Api(settings);
                    api.ajax.url(
                        'reports/participant/productivityAllCount/'+ $scope.productivity.startDate + '/' +  $scope.productivity.endDate + '/' + $rootScope.user.client.clientID
                    );
                },
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    return res;
                },
                error: function (res) {
                }
            })

        $scope.dtColumnsPR = [
            DTColumnBuilder.newColumn(null).withTitle('Total Clients Intaken').renderWith(function(data) {
                var arr=[];
                angular.forEach(data.totClientIntake, function(item) {
                    if (item) arr.push(item);
                });
                return arr.length;
            }).withOption('defaultContent', ''),
            DTColumnBuilder.newColumn(null).withTitle('Total Clients Released').renderWith(function(data) {
                var arr=[];
                angular.forEach(data.totReleasecount, function(item) {
                    if (item) arr.push(item);
                });
                return arr.length;
            }).withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn('totServices').withTitle('Total Services').withOption('defaultContent', ''),
            DTColumnBuilder.newColumn('totClientContact').withTitle('Total Client Contacts').withOption('defaultContent', ''),
            DTColumnBuilder.newColumn('totAssessment').withTitle('Total Assessments').withOption('defaultContent', ' '),
            DTColumnBuilder.newColumn('adhocCount').withTitle('Total Adhoc Services').withOption('defaultContent', ' '),
        ];



    $scope.dtOptionsPRDetail = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: 'reports/participant/productivity',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    'reports/participant/productivity/'+ $scope.productivity.startDate + '/' +  $scope.productivity.endDate + '/' + $rootScope.user.client.clientID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                return res;
            },
            error: function (res) {
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withButtons([
            {extend: 'csv', title: 'Reentry Productivity Report'},
            {extend: 'excel', title: 'Reentry Productivity Report '},
            {
                extend: 'pdf', title: 'Reentry Productivity Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
        .withPaginationType('full_numbers')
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
            },{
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
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        })

    $scope.dtColumnsPRDetail = [
        DTColumnBuilder.newColumn('Name').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Clients Intaken').renderWith(function (data) {
            return $filter('dateFormat')(data.Intake);
        }).withOption('defaultContent', ''),
        DTColumnBuilder.newColumn(null).withTitle('Clients Released').renderWith(function (data) {
            return $filter('dateFormat')(data.Release);
        }).withOption('defaultContent', ''),
        DTColumnBuilder.newColumn('Service').withTitle('Services').renderWith(function (data,type,full) {
            var Services='';
            _.forEach(full.Service, function (service) {
                Services = Services + '<p>' + (service) + ' </p>';
            })
            return Services;
    }).withOption('defaultContent', ''),
        DTColumnBuilder.newColumn('reviewtopic').withTitle('Client Contacts').renderWith(function (data,type,full) {
            var Reviewtopic='';
            _.forEach(full.reviewtopic, function (review) {
                Reviewtopic = Reviewtopic + '<p>' + (review) + ' </p>';
            })
            return Reviewtopic;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('Assessments').withTitle('Assessments').renderWith(function (data ,type, full,meta) {
            var Type = '';
            _.forEach(full.Assessments, function (assessment) {

                Type = Type + '<p>' + $filter('getAssessmentType')(assessment) + '     </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('adhoc').withTitle('Adhoc Services').renderWith(function (data ,type, full,meta) {
            var Type = '';
            _.forEach(full.adhoc, function (Service) {
                Type = Type + '<p>' + (Service.adhocservice) + ' </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('adhoc').withTitle('Adhoc Services Date').renderWith(function (data ,type, full,meta) {
            var Type = '';
            _.forEach(full.adhoc, function (Service) {
                Type = Type + '<p>' + (Service.serviceIssueDate) + ' </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
    ];

    //Goals Report

    $scope.dtOptionsGoal = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/goalsReport',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    'reports/goalsReport/' + $rootScope.user.client.clientID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
                return res;
            },
            error: function (res) {
            }
        })
        .withOption('createdRow', function (row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withButtons([
            {extend: 'csv', title: 'Reentry Goals Report'},
            {extend: 'excel', title: 'Reentry Goals Report '},
            {
                extend: 'pdf', title: 'Reentry Goals Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
        .withPaginationType('full_numbers')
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
            },{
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
            }, {
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
            // , {
            //     type: 'text',
            //     bRegex: false,
            //     bSmart: false
            // }]
        })

    $scope.dtColumnsGoal = [
        DTColumnBuilder.newColumn('clientName').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('goalDesc').withTitle('Goal Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('measurables').withTitle('Measurables').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Timeline Date').renderWith(function (data) {
            return data.timelineNumber + "  " + data.timeline;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('outcomeDesc').withTitle('Outcome').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Created Date').renderWith(function (data) {
            return $filter('dateFormat')(data.created);
        }).withOption('defaultContent', ''),
        // DTColumnBuilder.newColumn(null).withTitle('Timeline Date').renderWith(function (data) {
        //     return $filter('dateFormat')(data.timelineDate);
        // }).withOption('defaultContent', ''),

    ];

    //Analytics and Graphs export pdf
    $scope.generateAnalyticsPdf = function (contentInfo, heading) {
        var printableContents = "<div height='250' width='250' style='font-size: 12px'><h1 style='text-align: center'>" + heading + "</h1><hr/><div class='row'>";
        var totalElements = document.querySelectorAll("[name^=" + contentInfo + '-' + "]");
        printableContents +=  '<div class="col-lg-6" style="box-sizing: border-box; float: left; width: 47%; padding: 10px;border-width:1px;border-style:groove;"><h3>'+document.querySelectorAll('[name="analyticsGraphs-pnt-content-info-client"]')[0].innerHTML+'</div>';
        printableContents +=  '<div class="col-lg-6" style="box-sizing: border-box; float: right; width: 52%; padding: 10px;border-width:1px;border-style:groove;"><h3>'+document.querySelectorAll('[name="analyticsGraphs-pnt-content-info-review"]')[0].innerHTML+'</div>';
        printableContents += '<div class="col-lg-6" style="white-space:normal !important;box-sizing: border-box; float: left; width: 45%; padding: 10px">' + document.querySelectorAll('[name="analyticsGraphs-pnt-content-chart-client"]')[0].innerHTML + '</div>';
        printableContents += '<div class="col-lg-6" style="box-sizing: border-box; float: left; width: 45%; padding: 10px">' + document.querySelectorAll('[name="analyticsGraphs-pnt-content-chart-review"]')[0].innerHTML + '</div><br><br>';
        printableContents +=  '<div class="col-lg-6" style="box-sizing: border-box; float: left; width: 100%; padding: 10px;border-width:1px;border-style:groove;"><h3>'+document.querySelectorAll('[name="analyticsGraphs-pnt-content-info-program"]')[0].innerHTML+'</div><br><br>';
        printableContents += '<div class="col-lg-6" style="box-sizing: border-box;  width: 100%; padding: 10px">' + document.querySelectorAll('[name="analyticsGraphs-pnt-content-chart-program"]')[0].innerHTML + '</div>';
        printableContents += '</div></div></div>';
        var printWindow = window.open('', 'analytics', '');
        printWindow.document.write(printableContents);
        printWindow.document.title = 'Reentry | ' + heading;
        printWindow.document.SetPageSize = 'PageSize.A2';
        printWindow.focus();
        printWindow.print();
        // printWindow.location.reload();
        printWindow.print();
    };


    $scope.dtOptionsInMgnt = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: '/reports/incidentManagement',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    '/reports/incidentManagement/' + $rootScope.user.client.clientID
                );
            },
            beforeSend: function (xhr) {
                xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
            },
            dataSrc: function (res) {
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
            {extend: 'csv', title: 'Reentry Incident Management'},
            {extend: 'excel', title: 'Reentry Incident Management '},
            {
                extend: 'pdf', title: 'Reentry Incident Management',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }
        ])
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
            },{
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
            },
            /*{
                type: 'text',
                bRegex: false,
                bSmart: false
            }*/]
        })

    $scope.dtColumnsInMgnt = [
        DTColumnBuilder.newColumn('clientName').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Incident Date').renderWith(function (data) {
            return $filter('dateFormat')(data.date);
        }).withOption('defaultContent', ''),
        DTColumnBuilder.newColumn('incidentName').withTitle('Incident Name').withOption('defaultContent', ' '),
        // DTColumnBuilder.newColumn('typeOfIncident').withTitle('Type Of Incident').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Type Of Incident').renderWith(function (data) {
            var typ = "";
            var pol = "";
            if (data.typeOfIncident == "other") {
                pol = " " + "(" + data.othertypeOfIncident + ")";
                 if (data.othertypeOfIncident) {
                    typ = typ + '<p>' + data.typeOfIncident + pol + '     </p>';
                } else {
                    typ = typ + '<p>' + data.typeOfIncident + '     </p>';
                }
            } else {
                typ = typ + '<p>' + data.typeOfIncident ? data.typeOfIncident : '' + '     </p>';
            }
            return typ;
        }).withOption('defaultContent', ' '),
        // DTColumnBuilder.newColumn('involvedPerson').withTitle('Number of Person involved').withOption('defaultContent', ' '),
        /*DTColumnBuilder.newColumn(null).withTitle('Resolution Steps').renderWith(function (data) {
            var resolution = "";
            if (data.resolutionSteps) {
                resolution = resolution + '<p class="hiddentext">' + data.resolutionSteps + '     </p>';
            }

            return resolution;
        }).withOption('defaultContent', ' '),*/
         DTColumnBuilder.newColumn(null).withTitle('Created Date').renderWith(function (data) {
            return $filter('dateFormat')(data.created);
        }).withOption('defaultContent', ''),
    ];

    vm.dtOptionsUPDOCS = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/uploadeddocs/',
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
            {extend: 'csv', title: 'Demography Upladed Docs',
                exportOptions: {
                    // columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Demography Upladed Docs',
                exportOptions: {
                    // columns: ':not(:last-child)'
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
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        });
    vm.dtColumnsUPDOCS = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function(data) {
            var clientName = '';
            _.forEach(data.participants, function (participants) {
                clientName = clientName + '<p>' + participants.clientName + '     </p>';
            });
            return clientName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('File Name').renderWith(function(data) {            
            var fileName = '';
            _.forEach(data.participants, function (participants) {
                    fileName = fileName + '<p>' + participants.fileName + '     </p>';
            });
            return fileName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Origin File Name').renderWith(function(data) {
            var originFileName = '';
            _.forEach(data.participants, function (participants) {
                originFileName = originFileName + '<p>' + participants.originFileName + '     </p>';
            });
            return originFileName;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('count').withTitle('Count').withOption('name', 'count').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Updated By').renderWith(function(data) {
            var uploadedBy = '';
            _.forEach(data.participants, function (participants) {
                uploadedBy = uploadedBy + '<p>' + participants.uploadedBy + '     </p>';
            });
            return uploadedBy;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Created Date').renderWith(function (data) {
            var createdDate = '';
            _.forEach(data.participants, function (participants) {
                createdDate = createdDate + '<p>' + $filter('date')(participants.created, 'MM-dd-yyyy') + '     </p>';
            });
            return createdDate;
        }).withOption('defaultContent', ' '),
    ];

    vm.dtOptionsDelDOCS = DTOptionsBuilder
        .newOptions()
        .withOption('ajax', {
            url: '/reports/docs/history',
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
            {extend: 'csv', title: 'Demography Docs History',
                exportOptions: {
                    // columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Demography Docs History',
                exportOptions: {
                    // columns: ':not(:last-child)'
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
            }]
        });
    vm.dtColumnsDelDOCS = [
        DTColumnBuilder.newColumn('clientName').withTitle('client Name').withOption('name', 'clientName').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('subModule').withTitle('sub Module').withOption('name', 'subModule').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('action').withTitle('Action').withOption('name', 'action').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('type').withTitle('Type').withOption('name', 'type').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('fileName').withTitle('File Name').withOption('name', 'fileName').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('updatedBy').withTitle('updated By').withOption('name', 'updatedBy').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Date').renderWith(function (data) {
            return $filter('date')(data.dateTime, 'MM-dd-yyyy');
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Time').renderWith(function (data) {
            return $filter('date')(data.dateTime, 'HH:mm:ss');
        }).withOption('defaultContent', ' ')
    ];

    $scope.validateDate = function (form) {
        $scope.iStartDate = $rootScope.stringToDateConversion($scope.adhocService.startDate);
        $scope.iEndDate = $rootScope.stringToDateConversion($scope.adhocService.endDate);
        form.startDate.$setValidity("startDateValidation", true);
        form.endDate.$setValidity("endDateValidation", true);
        if($scope.iStartDate && $scope.iEndDate){
            if($scope.iStartDate < $scope.iEndDate ){
                form.startDate.$setValidity("startDateValidation", true);
                form.endDate.$setValidity("endDateValidation", true);
            }else{
                form.startDate.$setValidity("startDateValidation", false);
                form.endDate.$setValidity("endDateValidation", false);
            }
        }
        $scope.showAdhocReport=false;
    };

    $scope.showAdhocReport = false;

    $scope.getAdhocServiceReport = function(form){
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid){
            $scope.showAdhocReport = true;
        }
    }

    $scope.dtOptionsADSR = DTOptionsBuilder.newOptions()
        .withOption('ajax', {
            url: 'reports/adhocService',
            type: 'GET',
            data: function (d, settings) {
                var api = new $.fn.dataTable.Api(settings);
                api.ajax.url(
                    'reports/adhocService/'+ $scope.adhocService.startDate + '/' +  $scope.adhocService.endDate + '/' + $rootScope.user.client.clientID
                );
            },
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
        .withButtons([
            {extend: 'csv', title: 'Reentry Productivity Report'},
            {extend: 'excel', title: 'Reentry Adhoc Service Report '}
           /* {
                extend: 'pdf', title: 'Reentry Adhoc Service Report',
                orientation: 'portrait',
                pageSize: 'A4',
                download: 'download',
                customize: function (doc) {
                    doc.pageOrientation = ($scope.pdfOrientation) ? $scope.pdfOrientation : 'portrait';
                    doc.pageSize = ($scope.pdfPage) ? $scope.pdfPage : 'A4';
                    doc['footer'] = {text: 'https://reentrysoftware.com', alignment: 'center', margin: [0, 0, 0, 0]};
                    doc.styles.tableHeader.alignment = 'left';
                }
            }*/
        ])
        .withPaginationType('full_numbers')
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
            },{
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
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            },{
                type: 'text',
                bRegex: false,
                bSmart: false
            }]
        })

    $scope.dtColumnsADSR = [
        DTColumnBuilder.newColumn('clientName').withTitle('Client Name').withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Service Region').renderWith(function (data) {
            return data.issuedBy.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('services').withTitle('Adhoc Services').withOption('defaultContent', ''),
        DTColumnBuilder.newColumn('serviceIssueDate').withTitle('Adhoc service Issued Date').withOption('defaultContent', ''),
        DTColumnBuilder.newColumn(null).withTitle('Start Time').renderWith(function (data) {
            return data.startTime;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('End Time').renderWith(function (data) {
            return data.endTime;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('IssuedBy').renderWith(function (data) {
            return data.issuedBy.toString();
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('allCosts').withTitle('Cost Type').renderWith(function (data ,type, full,meta) {
            var Type = '';
            _.forEach(full.allCosts, function (cst) {
                Type = Type + '<p>' + (cst.costType) + ' </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn('allCosts').withTitle('Cost').renderWith(function (data ,type, full,meta) {
            var Type = '';
            _.forEach(full.allCosts, function (cst) {
                Type = Type + '<p>' + (cst.cost) + ' </p>';
            })
            return Type;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Total Cost').renderWith(function (data) {
            return data.totalCost;
        }).withOption('defaultContent', ' '),
    ];

    $scope.ParticipantsWithAssessmentRecords = function () {
        ParticipantService.ParticipantsWithAssessmentRecords().then(function (res) {
            $scope.assessmentAllParticipants = res.data;
        });
    }
    $scope.ParticipantsWithAssessmentRecords();

    $scope.generatePDF = function (participantName, assessments) {
        var doc = new window.jspdf.jsPDF();

        // Set initial y position for content
        var yPos = 20;
        var pageWidth = doc.internal.pageSize.width - 40; // Page width minus margins

        // Function to check if there's enough space for the content on the current page
        function checkPageHeight(height) {
            if (yPos + height > doc.internal.pageSize.height - 10) { // Leave a margin of 10 units at the bottom
                doc.addPage(); // Add a new page
                yPos = 20; // Reset y position
            }
        }

        // Add Reentry Assessment header
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Reentry Assessment', doc.internal.pageSize.width / 2, yPos, {align: 'center'});
        yPos += 10;

        // Client name
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text('Client: ' + participantName, 20, yPos);
        yPos += 10;

        if (assessments[0].fileType == 'selfassessment') {
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Type: ' + 'Client Self Assessment ', 20, yPos);
            yPos += 10;
        } else if (assessments[0].fileType == 'directtraumaassessment') {
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Type: ' + 'Direct Trauma Assessment', 20, yPos);
            yPos += 10;
        } else {
            doc.setFontSize(14);
            doc.setFont('helvetica', 'normal');
            doc.text('Type: ' + assessments[0].category, 20, yPos);
            yPos += 10;
        }

        // Iterate through assessments
        assessments.forEach(function (assessment, index) {
            if (assessment.fileType == 'selfassessment' || 'substanceuse') {
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text(assessment.category, 20, yPos);
                yPos += 2;

                // Draw a horizontal line
                doc.setLineWidth(0.5); // Set line width
                doc.line(10, yPos, 200, yPos); // Draw line from (10, yPos) to (200, yPos), adjust 200 as per your need
                yPos += 10; // Adjust line spacing
            }

            // Check if there's enough space for the assessment details
            checkPageHeight(20);

            // Iterate through questions
            assessment.questions.forEach(function (question, qIndex) {
                var ques;
                if (assessment.fileType == 'mentalhealth' && question.order === 1) {
                    ques = 'Has the client previously had or currently has any type of mental health condition?';
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'bold');
                    var questionLines = doc.splitTextToSize(ques, pageWidth - 20);
                    questionLines.forEach(function (line) {
                        doc.text(line, 20, yPos);
                        yPos += 7;
                    });

                    var answerText = '[' + (assessment.hasPrevCurrent ? 'X' : ' ') + '] Yes  [' + (assessment.hasPrevCurrent ? ' ' : 'X') + '] No';
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');
                    var answerLines = doc.splitTextToSize(answerText, pageWidth - 20);
                    answerLines.forEach(function (line) {
                        doc.text(line, 25, yPos);
                        yPos += 10;
                    });
                } else if (assessment.fileType == 'substanceuse' && index === 0) {
                    ques = 'Has the client previously used or currently use alcohol, recreational drugs, or other substances?';
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'bold');
                    var questionLines = doc.splitTextToSize(ques, pageWidth - 20);
                    questionLines.forEach(function (line) {
                        doc.text(line, 20, yPos);
                        yPos += 7;
                    });

                    var answerText = '[' + (assessment.hasPrevCurrent ? 'X' : ' ') + '] Yes  [' + (assessment.hasPrevCurrent ? ' ' : 'X') + '] No';
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');
                    var answerLines = doc.splitTextToSize(answerText, pageWidth - 20);
                    answerLines.forEach(function (line) {
                        doc.text(line, 25, yPos);
                        yPos += 10;
                    });
                } else if (assessment.fileType == 'uricaAssessment' && question.order === 1) {
                    // Revised paragraph for the URICA Scale
                    var uricaText = "The URICA Scale assesses a client's readiness and motivation to change problematic or addictive behaviors. This tool is versatile and can be applied to various problem behaviors, helping to evaluate a client's current motivation for making lifestyle changes and modifying these behaviors. It allows you to identify the stage of change the client is currently in.\n\n" +
                        "Each statement below reflects how a person might feel when starting therapy or facing life problems. Indicate the extent to which you agree or disagree with each statement based on your current feelings, rather than past experiences or ideal feelings. For statements referring to your 'problem,' answer in terms of issues related to substance use and/or mental health. References to 'here' or 'this place' relate to your treatment center.\n\n" +
                        "Respond to each statement using the following scale:\n\n" +
                        "1 = Strongly Disagree\n" +
                        "2 = Disagree\n" +
                        "3 = Undecided\n" +
                        "4 = Agree\n" +
                        "5 = Strongly Agree\n\n" +
                        "Circle the number that best represents your level of agreement or disagreement with each statement.";

                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');
                    var uricaLines = doc.splitTextToSize(uricaText, pageWidth - 20);
                    uricaLines.forEach(function (line) {
                        doc.text(line, 20, yPos);
                        yPos += 7;
                    });
                } else if (assessment.fileType == 'ace' && question.order === 1) {
                    // For 'ace' type, print each question and answer as normal
                    var paragraphText = "This Questionnaire will be asking you some questions about events that happened during your childhood; specifically the first 18 years of your life. The information you provide by answering these questions will allow us to better understand problems that may have occurred early in your life and allow us to explore how those problems may be impacting the challenges you are experiencing today. This can be very helpful in the success of your treatment.\n\nWhile you were growing up, during your first 18 years of life:";

                    // Set font and size for the paragraph
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');

                    // Split the text into lines that fit within the page width
                    var paragraphLines = doc.splitTextToSize(paragraphText, pageWidth - 20);

                    // Print each line of the paragraph
                    paragraphLines.forEach(function (line) {
                        doc.text(line, 20, yPos);
                        yPos += 7; // Adjust the vertical position for each line
                    });

                    // Add extra space if needed after the paragraph
                    yPos += 5; // Adjust as needed for spacing

                }
                // Question text
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                var questionLines = doc.splitTextToSize((qIndex + 1) + '. ' + question.question, pageWidth - 20);
                questionLines.forEach(function (line) {
                    doc.text(line, 20, yPos);
                    yPos += 7;
                });

                // Iterate through answers
                question.answer.forEach(function (answer) {
                    var answerText = '[' + (answer.answered === true ? 'X' : ' ') + '] ' + answer.name; // Simulating radio button
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');
                    var answerLines = doc.splitTextToSize(answerText, pageWidth - 20);
                    answerLines.forEach(function (line) {
                        doc.text(line, 25, yPos);
                        yPos += 5;
                    });

                    // Handle specify answer if present
                    if (answer.specify) {
                        doc.setFontSize(12);
                        doc.setFont('helvetica', 'normal');
                        var specifyLines = doc.splitTextToSize(answer.specifyAns, pageWidth - 30);
                        specifyLines.forEach(function (line) {
                            doc.text(line, 30, yPos);
                            yPos += 5;
                        });
                    }

                    // Check if there's enough space for the answer details
                    checkPageHeight(10);
                });

                if (assessment.fileType == 'clientperiodicalprogress' && question.order === 25) {
                    yPos += 10; // Add extra space before the note

                    // Adapted note for 'ace' type
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');
                    var aceNote = 'This assessment was adapted from the Arizona Self-Sufficiency Matrix.';
                    var aceNoteLines = doc.splitTextToSize(aceNote, pageWidth - 20);
                    aceNoteLines.forEach(function (line) {
                        doc.text(line, 20, yPos);
                        yPos += 7;
                    });
                }


                if (assessment.fileType == 'uricaAssessment' && question.order === 32) {
                    yPos += 10; // Add extra space before the note

                    // Adapted note for 'ace' type
                    doc.setFontSize(12);
                    doc.setFont('helvetica', 'normal');
                    var aceNote = 'Adapted from the University of Rhode Island Change Assessment Scale, Carlo DiClemente, PhD.';
                    var aceNoteLines = doc.splitTextToSize(aceNote, pageWidth - 20);
                    aceNoteLines.forEach(function (line) {
                        doc.text(line, 20, yPos);
                        yPos += 7;
                    });
                }


                // Add spacing between questions
                yPos += 5;

                // Check if there's enough space for spacing
                checkPageHeight(5);
            });

            // Add spacing between assessments
            yPos += 10;

            // Check if there's enough space for spacing
            checkPageHeight(10);
        });

        // Save the document
        return doc.output('blob');
    };

    $scope.sendParticipantIDs = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            if ($scope.assessmentExport.participantID.length < 6) {
                $http.post('/participantIDs', {participantIDs: $scope.assessmentExport.participantID.map(participant => participant._id)})
                    .then(function (response) {
                        var zip = new window.JSZipNew();
                        response.data.forEach(function (client) {
                            var folderName = client.clientName;
                            var folderZip = zip.folder(folderName);
                            var fileNameExists = [];
                            client.assessments.forEach(function (assessment, index) {
                                var fileName = assessment[0].category + '-' + assessment[0].created;
                                if (assessment[0].fileType == 'selfassessment') {
                                    fileName = 'Client Self Assessment' + '-' + assessment[0].created;
                                } else if (assessment[0].fileType == 'directtraumaassessment') {
                                    fileName = 'Direct Trauma Assessment' + '-' + assessment[0].created;
                                }
                                if(fileNameExists.indexOf(fileName) > 0){
                                    var adjustedIndex = index-1;
                                    fileName = fileName+ " (" + adjustedIndex + ")";
                                }
                                fileNameExists.push(fileName);
                                var pdfContent = $scope.generatePDF(client.clientName, assessment);
                                folderZip.file(fileName + '.pdf', pdfContent, {binary: true});
                            });
                        });

                        zip.generateAsync({type: "blob"})
                            .then(function (content) {
                                // saveAs(content, "Export Assessment Reports.zip");
                                var link = document.createElement('a');
                                link.href = URL.createObjectURL(content); // Create an object URL for the blob
                                link.download = 'Export Assessment Reports.zip'; // Set the download attribute with file name
                                document.body.appendChild(link); // Append the link to the body
                                link.click(); // Trigger a click event to start the download
                                document.body.removeChild(link); // Remove the link from the body

                                // Revoke the object URL after the download is initiated
                                URL.revokeObjectURL(link.href);
                            })
                            .catch(function (err) {
                                toaster.pop({
                                    type: 'error',
                                    body: 'We encountered an issue while attempting to download the zip file.',
                                    showCloseButton: true,
                                    timeout: 2000
                                });
                                console.error('Error generating zip file:', err);
                            });

                        toaster.pop({
                            type: 'success',
                            body: 'Export file download successfully.',
                            showCloseButton: true,
                            timeout: 4000
                        });

                        $scope.resetExportReport();
                    })
                    .catch(function (error) {
                        console.error('Error sending participant IDs:', error);
                        toaster.pop({
                            type: 'error',
                            body: 'Error sending participant IDs:', error,
                            showCloseButton: true,
                            timeout: 2000
                        });
                    });
            } else {
                toaster.pop({
                    type: 'warning',
                    body: 'Only 5 Clients are allowed.',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }
    };

    $scope.resetExportReport = function () {
        $scope.assessmentExport = {};
        $scope.$broadcast('show-errors-reset');
    }

}

angular
    .module('reentry')
    .controller('reportsCtrl', reportsCtrl);

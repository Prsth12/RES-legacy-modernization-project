function supportCtrl($rootScope, $state, $scope, $modalStack, $modal, $compile, DTOptionsBuilder,$window, DTColumnDefBuilder, DTColumnBuilder, $http, $filter, Upload, toaster) {
    $scope.ticket = {};
    if ($rootScope.user) {
        $scope.ticket = {
            name: $rootScope.user.displayName || '',
            email: $rootScope.user.email || '',
            organization: $rootScope.user.client.clientName || '',
            phone: $rootScope.user.phone || ''
        };
    }

    $scope.supportTicket = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.closeModal();
            Upload.upload({
                url: '/supportticket',
                method: 'POST',
                headers: {'Content-Type': 'multipart/form-data'},
                data: $scope.ticket
            }).success(function (resp) {
                $scope.ticket = {};
                toaster.pop({
                    type: 'success',
                    body: resp.message,
                    showCloseButton: true,
                    timeout: 3000,
                });
            }), function (err) {
                toaster.pop({
                    type: 'error',
                    body: 'something went wrong!. try again',
                    showCloseButton: true,
                    timeout: 3000
                });
            };
        }
    };

    $scope.closeModal = function () {
        var top = $modalStack.getTop();
        if (top) {
            $modalStack.dismiss(top.key);
        }
    };

    $scope.supportticketModal = function(){
        var modalInstances = $modal.open({
            templateUrl :"views/modal_supportticket.html",
            backdrop: false,
            controller : 'supportCtrl',
            windowClass: "animated fadeIn",
            size:'lg'
        });
    };
    //get Client support ticket
    $scope.getClientSupportTickets = function () {
        $scope.dtOptionsCST = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/client/support_tickets',
                type: 'GET',
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('x-access-token', $rootScope.currentUser.token)
                },
                dataSrc: function (res) {
                    return res;
                },
                error: function (res) {
                    toaster.pop({
                        type: 'error',
                        body: res.responseJSON.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                }
            })
            .withOption('createdRow', function (row) {
                $compile(angular.element(row).contents())($scope);
            })
            .withPaginationType('full_numbers')
            .withButtons([
                {
                    extend: 'csv', title: 'Reentry Support Tickets',
                    exportOptions: {
                        columns: ':not(:last-child)'
                    }
                },
                {
                    extend: 'excel', title: 'Reentry Support Tickets',
                    exportOptions: {
                        columns: ':not(:last-child)'
                    }
                }
            ])
            // .withOption('responsive', true)
            .withOption('search', {
                smart: false
            })
            .withOption('order', [0, 'desc'])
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
    };
    $scope.dtColumnsCST = [
        DTColumnBuilder.newColumn(null).withTitle('Support Ticket').renderWith(function (data) { return ('000000'.slice(data.supportTicket.toString().length)+data.supportTicket); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('User Name').renderWith(function (data) { return (data.userName); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Email').renderWith(function (data) {
            if (data.email) {
                return '<span><a href="mailto:' + data.email + '" target="_top">' + data.email + '</a></span>';
            }
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Phone').renderWith(function (data) { return (data.phone); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Created Date').renderWith(function (data) { return (data.created); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return '<button type="button"  class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="View Support Ticket Information" onclick="angular.element(this).scope().getclientSupportTicketById(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-eye-open"></i></button>'
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtColumnDefsCST = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];
    $scope.dtInstanceCST = {};
    $scope.dtInstanceCSTCall = function (instance) {
        $scope.dtInstanceCST = instance;
    };
    //get client support ticket details
    $scope.getclientSupportTicketById = function (supportID) {
        $http.get('/client/support_tickets/' + supportID).then(function (res) {
            $scope.supportTicketInfo = res.data;
            $scope.supportTicketInfo.supportTicket = '000000'.slice(res.data.supportTicket.toString().length)+res.data.supportTicket;
            $state.go("supportstickets.view_support_ticket");
        });
    }
    $scope.refresh = function(){
       $state.go($state.current,{},{reload:true})
    }
    //get client support ticket attachment
    $scope.downloadCSTAttchment = function (fileID, fileName) {
        var popup_window = $window.open('/supportticket/download/'+ fileID +'/'+ fileName);
        if (!popup_window) {
            $scope.alertMessage('error', {message: "Pop-up Blocker is enabled! Please add this site to your exception list."});
        }
    }
}

angular
    .module('reentry')
    .controller('supportCtrl', supportCtrl);
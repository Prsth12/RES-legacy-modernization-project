function clientsCtrl($scope, $http, DTOptionsBuilder, DTColumnDefBuilder, DTColumnBuilder, $rootScope, $compile, $state, $stateParams, $filter, toaster, ConfirmOnDelete, $window, $controller, $modal,
                     ExportService) {
    $controller('documentCtrl', {$scope: $scope});
    $scope.dtOptions = DTOptionsBuilder.newOptions()
        .withDOM('<"html5buttons"B>lTfgitp')
        .withButtons([
            {
                extend: 'csv', title: 'Reentry Clients',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {
                extend: 'excel', title: 'Reentry Clients',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ])
        .withOption('order', [4, 'desc'])
        .withOption('responsive', true);
    $scope.dtColumnDefs = [
        // DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        // DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    $scope.clients = [];
    $scope.clientInfo = {};
    $scope.supportTicketInfo = {};

    //get support ticket
    $scope.getSupportTickets = function () {
        $scope.dtOptionsST = DTOptionsBuilder.newOptions()
            .withOption('ajax', {
                url: '/superadmin/support_tickets',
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
                }, {
                    type: 'text',
                    bRegex: false,
                    bSmart: false
                }]
            });
    };
    $scope.dtColumnsST = [
        DTColumnBuilder.newColumn(null).withTitle('Support Ticket').renderWith(function (data) { return ('000000'.slice(data.supportTicket.toString().length)+data.supportTicket); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) { return (data.clientName); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('User Name').renderWith(function (data) { return (data.userName); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Email').renderWith(function (data) {
            if (data.email) {
                return '<span><a href="mailto:' + data.email + '" target="_top">' + data.email + '</a></span>';
            }
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Phone').renderWith(function (data) { return (data.phone); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Created Date').renderWith(function (data) { return (data.created); }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            var activeStatus = (data.status != 'Active');
            return '<button type="button" access="client.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="View Support Ticket Information" onclick="angular.element(this).scope().getSupportTicketById(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-eye-open"></i></button>'
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtColumnDefsST = [
        DTColumnDefBuilder.newColumnDef("_all").withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];
    $scope.dtInstanceST = {};
    $scope.dtInstanceSTCall = function (instance) {
        $scope.dtInstanceST = instance;
    };

    //get support ticket details
    $scope.getSupportTicketById = function (supportID) {
        $http.get('/superadmin/support_tickets/' + supportID).then(function (res) {
            $scope.supportTicketInfo = res.data;
            $scope.supportTicketInfo.supportTicket = '000000'.slice(res.data.supportTicket.toString().length)+res.data.supportTicket;
            $state.go("clients.view_support_ticket");
        });
    }

    //get support ticket attachment
    $scope.downloadSTAttchment = function (fileID, fileName) {
        var popup_window = $window.open('/supportticket/download/'+ fileID +'/'+ fileName);
        if (!popup_window) {
            $scope.alertMessage('error', {message: "Pop-up Blocker is enabled! Please add this site to your exception list."});
        }
    }

    //get all clients details
    $scope.clientsData = [];
    $scope.ExportData = {
        data: {
            data: [],
            header: {}
        }
    }
    $scope.dtOptionsCLINFO = DTOptionsBuilder.newOptions()
    .withOption('ajax', {
        url: '/superadmin/clients',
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
            text: 'CSV', title: 'Reentry Clients',
            action: function (e, dt, node, config) {
                exportFile('CSV');
            }
        },
        {
            text: 'Excel', title: 'Reentry Clients',
            action: function (e, dt, node, config) {
                exportFile('Excel');
            }
        }
    ])
    // .withOption('responsive', true)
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
    $scope.dtColumnsCLINFO = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return (data.clientName);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('First Name').renderWith(function (data) {
            return (data.firstName);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Last Name').renderWith(function (data) {
            return (data.lastName);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Email').renderWith(function (data) {
            if (data.email) {
                return '<span><a href="mailto:' + data.email + '" target="_top">' + data.email + '</a></span>';
            }
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Phone').renderWith(function (data) {
            return (data.phone);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Signup Date').renderWith(function (data) {
            return (data.created);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Expiry Date').renderWith(function (data) {
            return (data.expiryDate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Current Plan').renderWith(function (data) {
            return $filter('currencyFormat')(data.plan);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Total Users').renderWith(function (data) {
            return (data.totalUsers);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Total Active Users').renderWith(function (data) {
            return (data.totalactiveuser);
        }).withOption('defaultContent', ' '),
        /*DTColumnBuilder.newColumn(null).withTitle('Total Clients').renderWith(function (data) {
            return (data.totalParticipants + '/' + data.numbParticipants);
        }).withOption('defaultContent', ' '),*/
        DTColumnBuilder.newColumn(null).withTitle('Address').renderWith(function (data) {
            if (data.address) {
                var address = '';
                _.forEach(data.address, function (value, key) {
                    if (value) {
                        if (key == 'zip') {
                            address = address + '<span>' + value + '</span>';
                        } else {
                            address = address + '<span>' + value + ', <br></span>';
                        }
                    }
                })
                return address;
            }
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('User Agreement').notSortable().renderWith(function (data) {
            return '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Download User Agreement" onclick="angular.element(this).scope().getUserAgreement(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-download-alt"></i></button>';
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').notSortable().renderWith(function (data) {
            var activeStatus = (data.status != 'Active');
            return '<button type="button" access="client.write" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Edit Client Information" onclick="angular.element(this).scope().getClientById(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-edit"></i></button>'
                +'<button type="button"  ng-if="' + !activeStatus
                + '" access="client.write" class="btn btn-danger btn-circle" tooltip-placement="top" tooltip="Deactivate Client" onclick="angular.element(this).scope().deactivateClient(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-ban-circle"></i></button>'
                + '<button type="button" ng-if="' + activeStatus
                + '" access="client.write" class="btn btn-success btn-circle" tooltip-placement="top" tooltip="Activate Client" onclick="angular.element(this).scope().activateClient(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-repeat"></i></button>'
            + '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Export Client Data" onclick="angular.element(this).scope().getExcelDownload(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-download-alt"></i></button>';
        }).withOption('defaultContent', ' '),
       /* DTColumnBuilder.newColumn(null).withTitle('client download').notSortable().renderWith(function (data) {
            return '<button type="button" class="btn btn-primary btn-circle" tooltip-placement="top" tooltip="Download User Agreement" onclick="angular.element(this).scope().getExcel(this.value)" value=' + data._id + '><i class="glyphicon glyphicon-download-alt"></i></button>';
        }).withOption('defaultContent', ' '),*/
    ];
    $scope.dtInstanceCLINFO = {};
    $scope.dtInstanceCLINFOCall = function (instance) {
        $scope.dtInstanceCLINFO = instance;
    };

    function exportFile(format){
        $http.get('/superadmin/clients').then(function(resp) {
            if(resp.data && resp.data.length) {
                for (var i = 0; i < resp.data.length; i++) {
                    if (_.isEmpty(resp.data[i].plan)) {
                        resp.data[i].plan = $filter('currencyFormat')(resp.data[i].plan);
                    }
                    if(resp.data[i].address) {
                        $scope.Address = [];
                        _.forEach(resp.data[i].address,function(value, key){
                            if(value){
                                $scope.Address.push(value)
                            }
                        })
                        resp.data[i].address = $scope.Address.toString();
                    }
                    resp.data[i].totalUsers = resp.data[i].totalUsers.toString();
                    resp.data[i].totalactiveuser = resp.data[i].totalactiveuser.toString();
                }
                $scope.ExportData.data.data = resp.data;
                $scope.ExportData.data.header = {
                    _id: "Client Id",
                    clientName: "Client Name",
                    firstName: "First Name",
                    lastName: "Last Name",
                    email: "Email",
                    phone: "Phone",
                    created: "Signup Date",
                    expiryDate: "Expiry Date",
                    plan: "Current Plan",
                    totalUsers: "Total Users",
                    totalactiveuser: "Total Active Users",
                    address: "Address",
                };
                ExportService.exportOptService('Reentry Clients', '', '', format, $scope.ExportData);
            }
        },function (err) {
            toaster.pop({
                type: 'error',
                body: 'Unable to export',
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    $scope.dtOptionsCL = DTOptionsBuilder.newOptions()
    .withOption('ajax', {
        url: '/superadmin/fireman/clients',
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
            extend: 'csv', title: 'Reentry Clients',
            exportOptions: {
                columns: ':not(:last-child)'
            }
        },
        {
            extend: 'excel', title: 'Reentry Clients',
            exportOptions: {
                columns: ':not(:last-child)'
            }
        }
    ])
    // .withOption('responsive', true)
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
    $scope.dtColumnsCL = [
        DTColumnBuilder.newColumn(null).withTitle('Client Name').renderWith(function (data) {
            return (data.clientName);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Email').renderWith(function (data) {
            if (data.email) {
                return '<span><a href="mailto:' + data.email + '" target="_top">' + data.email + '</a></span>';
            }
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Status').renderWith(function (data) {
            return (data.status);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Signup date').renderWith(function (data) {
            return (data.created);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Expiry Date').renderWith(function (data) {
            return (data.expiryDate);
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Current Plan').renderWith(function (data) {
            return data.plan;
        }).withOption('defaultContent', ' '),
        DTColumnBuilder.newColumn(null).withTitle('Action').renderWith(function (data) {
            return '<button type="button" access="fireman" class="btn btn-warning btn-circle" tooltip-placement="top" tooltip="Login as Fireman" onclick="angular.element(this).scope().updateFireman(this.value)" value="' + data._id + ',' + data.userID + ',' + data.clientName + '"><i class="glyphicon glyphicon-log-in"></i></button>';
        }).withOption('defaultContent', ' ')
    ];
    $scope.dtInstanceCL = {};
    $scope.dtInstanceCLCall = function (instance) {
        $scope.dtInstance = instance;
    };

    //get client details
    $scope.getClientById = function (clientId) {
        $http.get('/superadmin/clients/' + clientId).then(function (res) {
            $scope.clientInfo = res.data;
            $scope.clientInfo.expiryDate = $filter('dateFormat')($scope.clientInfo.expiryDate);
            $state.go("clients.edit");
        });
    }

    //update fireman
    $scope.updateFireman = function (clientDetails) {
        $rootScope.clientDetails = clientDetails.split(',');
        var modalInstance = $modal.open({
            templateUrl: 'views/modal_fireman.html',
            backdrop: false,
            controller: 'loginCtrl',
            windowClass: "right fade modal-signup",
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/loginctrl.js']
                        }
                    ]);
                }
            }
        });
    }

    //get user agreement
    $scope.getUserAgreement = function (clientId) {
        $http.get('/superadmin/useragreement/' + clientId).then(function (res) {
            window.open('/superadmin/useragreement/' + clientId)
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: "Since user didn't accept the agreement, file not found",
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    $scope.activateClient = function (clientId) {
        $http.put('/superadmin/clients/activate/' + clientId).then(function (res) {
            $scope.clientInfo = {};
            if(res.data.message){
                toaster.pop({
                    type: 'success',
                    body: res.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            }else {
                toaster.pop({
                    type: 'success',
                    body: 'Client Activated successfully!',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
            // $state.go("clients.info");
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
    };

    $scope.deactivateClient = function (clientId) {
        ConfirmOnDelete.confirm("Are you sure want to deactivate client?", function (data) {
            if (data) {
                $http.put('/superadmin/clients/inactivate/' + clientId).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Client deactivated successfully!',
                        showCloseButton: true,
                        timeout: 2000
                    });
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
    $scope.clientID="";
    $scope.getExcelDownload= function (clientId) {
        $scope.clientID=clientId;
        $http.get('/client/excel/download/' + $scope.clientID).then(function (res) {
            var zip = new JSZip();
            for (var j = 0; j < res.data.length; j++) {
                var data = res.data[j]
                var wb = XLSX.utils.book_new();
                for (var i = 0; i < data.sheet.length; i++) {
                    var ws = XLSX.utils.json_to_sheet(data.data[i]);
                    XLSX.utils.book_append_sheet(wb, ws, data.sheet[i]);
                }
                var wbout = XLSX.write(wb, {bookType: 'xlsx', bookSST: true, type: 'binary'});
                zip.file(data.sheetName + ".xlsx", wbout, {binary: true});
            }
            var content = zip.generate({type: "blob"});
            saveAs(content, "Export.zip")
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: "something went wrong!",
                showCloseButton: true,
                timeout: 2000
            });
        });
    }

    //Update client details
    $scope.updateClientInfo = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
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
    };

    $scope.getIUActivities = function () {
        $http.get('/superadmin/activities/').then(function (res) {
            $scope.iuActivities = res.data;
        });
    };

    $scope.pwdResetByClientID = function (clientId) {
        ConfirmOnDelete.confirm("Are you sure want to reset the Password?", function (data) {
            if (data) {
                $http.put('/superadmin/clients/pwdreset/'+ clientId, {}).then(function (res) {
                    toaster.pop({
                        type: 'success',
                        body: 'Password reset successfully',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: err.message || 'Something went wrong!' ,
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        })
    };

    /***
     * Add new feature
     * @type {{}}
     */
    $scope.releasenotes = {};
    $scope.addFeature = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $scope.releasenotes.notes =  $scope.notes;
            $http.post('/clients/releasenotes',$scope.releasenotes).then(function(response) {
                toaster.pop({
                    type: 'success',
                    body: 'Added New Features successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                // Clear all field once get saved successful data
                $scope.notes = [{moduleName:'',description : ''}];
                $scope.releasenotes = {};
                $scope.getAllReleaseFeatures();
                $scope.$broadcast('show-errors-reset');
            },function(err){
                toaster.pop({
                    type: 'error',
                    body: err.data.message || 'Error occurred during new feature insertion',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        } else {
        }
    };

    /***
     * It helps to add new Feature HTML elements dynamically when clicking on "Add" button
     *
     * @type {{moduleName: string, description: string}[]}
     */
    $scope.notes = [{moduleName:'',description : ''}];
    $scope.insertFeature = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            if(!($scope.notes[$scope.notes.length-1].moduleName === '')){
                $scope.notes.push({moduleName:'', description : ''});
            } else {
                toaster.pop({
                    type: 'error',
                    body: 'Feature information should not be empty',
                    showCloseButton: true,
                    timeout: 2000
                });
            }
        }
    };

    /***
     * It helps to remove feature element
     */
    $scope.removeFeature = function () {
        var lastItem = $scope.notes.length - 1;
        $scope.notes.splice(lastItem);
        if($scope.notes.length - 1 < 0) {
            $scope.notes.push({moduleName:'',description : ''});
        }
        $scope.$broadcast('show-errors-reset');
    };

    /**
     * Send mail when new release feature is created
     */
    $scope.sendEmail = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to send this release features email to all active users?", function (data) {
            if (data) {
                $http.get('/clients/releasenotes/sendEmail/'+ id).then(function(response) {
                    toaster.pop({
                        type: response.data.status,
                        body: response.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllReleaseFeatures();
                    $scope.cancelUpdateFeatures();
                },function(err){
                    toaster.pop({
                        type: 'error',
                        body: 'Error occurred during mail sent',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    $scope.publishFeature = function (id) {
        ConfirmOnDelete.confirm("Are you sure want to publish this release features to all users?", function (data) {
            if (data) {
                $http.get('/clients/releasenotes/publish/' + id).then(function (response) {
                    toaster.pop({
                        type: response.data.status,
                        body: response.data.message,
                        showCloseButton: true,
                        timeout: 2000
                    });
                    $scope.getAllReleaseFeatures();
                }, function (err) {
                    toaster.pop({
                        type: 'error',
                        body: 'Error occurred during publish release features',
                        showCloseButton: true,
                        timeout: 2000
                    });
                });
            }
        });
    }

    $scope.dtOptionss = DTOptionsBuilder.newOptions()
        .withOption('search', {
            smart: false
        }).withOption('order', [0, 'desc']);

    $scope.dtColumnDefss = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    /***
     * Get all release features
     */
    $scope.allreleasenotes = [];
    $scope.releasenotesstatus = false;
    $scope.getAllReleaseFeatures = function () {
        $http.get('/clients/false/releasenotes').then(function (response) {
            $scope.allreleasenotes = response.data;
        }, function (error) {
            toaster.pop({
                type: 'error',
                body: err.data || 'Error occurred during release retrieval',
                showCloseButton: true,
                timeout: 2000
            });
        });
    };

    // Get all release notes features
    //$scope.getAllReleaseFeatures();

    /**
     * Get selected release features to edit or update
     * @param id
     */
    $scope.getReleaseFeaturesById = function (id) {
        $http.get('/clients/releasenotes/' + id).then(function (response) {
            $scope.releasenotes = response.data;
            $scope.notes = response.data.notes;
            $scope.releasenotesstatus = true;
        }, function (error) {

        });
    };

    /**
     * Update release features
     * @param form
     */
    $scope.updateFeature = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if(form.$valid) {
            $http.put('/clients/releasenotes', $scope.releasenotes).then(function (response) {
                $scope.clearAllReleaseFeatures();
                $scope.getAllReleaseFeatures();
                toaster.pop({
                    type: 'success',
                    body: 'Selected Release features are updated successfully.',
                    showCloseButton: true,
                    timeout: 2000
                });
                $scope.$broadcast('show-errors-reset');
            }, function (error) {
                toaster.pop({
                    type: 'error',
                    body: 'Selected Release features are not updated properly!!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        } else {}
    };

    /**
     * Cancel update feature functionality
     */
    $scope.cancelUpdateFeatures = function () {
        $scope.clearAllReleaseFeatures();
        $scope.$broadcast('show-errors-reset');
    };

    /**
     * Clear all release features details
     */
    $scope.clearAllReleaseFeatures = function () {
        $scope.releasenotesstatus = false;
        $scope.releasenotes = {};
        $scope.notes = [{moduleName:'',description : ''}];
    };
}

angular
    .module('reentry')
    .controller('clientsCtrl', clientsCtrl);

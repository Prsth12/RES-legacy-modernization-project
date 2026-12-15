function supplierCtrl($rootScope, $scope, $state, $http, DTOptionsBuilder, DTColumnBuilder, DTColumnDefBuilder, toaster,LookupService,ConfirmOnDelete,$filter, $compile) {

    $scope.regions = [];
    $scope.actualRegions = [];
    $scope.setRegions = [];
    LookupService.getRegions().then(function(res){
        if(!_.isEmpty(res.data)) {
            _.forEach(res.data, function (regions) {
                $scope.setRegions.push(regions._id);
                $scope.actualRegions.push(regions);
            })
            $scope.regions = res.data;
            $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
        } else{
            $scope.regions = [];
        }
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
        .withOption('search',{
            smart: false
        })
        .withOption('createdRow', function(row) {
            $compile(angular.element(row).contents())($scope);
        })
        .withPaginationType('full_numbers')
        .withButtons([
            {extend: 'csv', title: 'Reentry Suppliers',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            },
            {extend: 'excel', title: 'Reentry Suppliers',
                exportOptions: {
                    columns: ':not(:last-child)'
                }
            }
        ]).withColumnFilter({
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

    $scope.dtColumnDefs = [
        DTColumnDefBuilder.newColumnDef(-1).withOption('class','tdwrap'),
        DTColumnDefBuilder.newColumnDef(-1).notSortable()
    ];

    $scope.dtColumnsSP = [
        DTColumnBuilder.newColumn('name').withTitle('Partner Name').withOption('defaultContent', ' '),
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
            return "<button type='button' class='btn btn-default btn-circle' tooltip-placement='top' tooltip='View Partner' onclick='angular.element(this).scope().viewSupplier(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-eye-open'></i></button>"+
                "<button type='button'  access='supplier.write' class='btn btn-warning btn-circle' tooltip-placement='top' tooltip='Edit Partner' onclick='angular.element(this).scope().editSupplier(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-edit'></i></button>"+
                "<button type='button'  access='supplier.write' class='btn btn-danger btn-circle' tooltip-placement='top' tooltip='Delete Partner' onclick='angular.element(this).scope().deleteSupplier(this.value)' value='"+data._id+"'><i class='glyphicon glyphicon-remove'></i> </button>";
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
        if(!_.isEmpty($scope.regions)){
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                $scope.regions.pop();
            }
            if($scope.regions[0]._id !== "All"){
                $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        }else{
            $scope.regions = [];
        }
    };

    $scope.selectAllRegions = function (mode) {
        var supplier=[];
        if (mode == "add") {
            supplier = $scope.supplier.regions ? $scope.supplier.regions : [];
        } else if (mode == "edit") {
            supplier = $scope.supplieredit.regions ? $scope.supplieredit.regions : [];
        }
        if (supplier.indexOf("All") >= 0) {
            supplier = [];
            $scope.regions.splice(0, 1);
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id !== "Remove All") {
                $scope.regions.push({_id: "Remove All", regionDesc: "Remove All Regions"});
            }
            supplier = $scope.setRegions;
        } else if (supplier.indexOf("Remove All") >= 0) {
            supplier = [];
            $scope.regions = [];
            $scope.regions = $scope.actualRegions;
            if ($scope.regions[$scope.regions.length - 1]._id == "Remove All") {
                $scope.regions.pop();
            }
            if($scope.regions[0]._id !== "All"){
                $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
            }
        } else {
            if (supplier.length == $scope.setRegions.length) {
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
            $scope.supplier.regions = supplier;
        } else  {
            $scope.supplieredit.regions = supplier;
        }
    }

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
                if(resp.data.message === 'Already exists'){
                    toaster.pop({
                        type: 'warning',
                        body:  '"' + $scope.supplier.name + '"' + ' already exists.',
                        showCloseButton: true,
                        timeout: 3000
                    });
                    $scope.supplier.services=[];
                } else {
                    toaster.pop({
                        type : 'success',
                        body:resp.data.message,
                        showCloseButton: true,
                        timeout: 5000
                    });
                    $scope.resetAddSpplrForm();
                    $scope.$broadcast('show-errors-reset');
                    $state.go("suppliers.view_suppliers");
                }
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
            if (response.regions.length ==$scope.setRegions.length) {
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
                if($scope.regions[0]._id !== "All"){
                    $scope.regions.unshift({_id: "All", regionDesc: "All Regions"});
                }
            }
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

    $scope.cancelSupplierView = function () {
        $state.go("suppliers.view_suppliers");
    };

    $scope.updateSupplier = function (form) {
        $scope.$broadcast('show-errors-check-validity');
        if (form.$valid) {
            $scope.supplieredit.phone = $scope.phoneNums;
            $http.put('/supplier', $scope.supplieredit)
                .then(function (resp) {
                    if(resp.data.message === 'Already exists'){
                        toaster.pop({
                            type: 'warning',
                            body:  '"' + $scope.supplieredit.name + '"' + ' already exists.',
                            showCloseButton: true,
                            timeout: 3000
                        });
                    } else {
                        toaster.pop({
                            type: 'success',
                            body: resp.data.message,
                            showCloseButton: true,
                            timeout: 2000
                        });
                        $state.go("suppliers.view_suppliers");
                        $scope.getSuppliers();
                    }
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
        ConfirmOnDelete.confirm("Are you sure want to delete partner?",function(data){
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

angular
    .module('reentry')
    .controller('supplierCtrl', supplierCtrl);
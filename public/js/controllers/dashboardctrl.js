function DashboardHighChartCtrl($rootScope, $scope, $http, toaster, ConfirmOnDelete, $modal) {

   $scope.counter={};
   $http.get('/dashboard/cardnames').then(function(resp){
        if(resp.data.counter){
            $scope.counter=resp.data.counter;
        }
    },function(err){
        toaster.pop({
            type:'warning',
            body:'Something went wrong while getting Name!',
            showCloseButton: true,
            timeout: 2000
        });
    });

    $scope.getCardCount=function(cardName,count){
        if(cardName && count == ""){
            $http.get('/dashboard/counter/' + cardName).then(function(response){
                if(response.data.counter){
                    $scope.counter[cardName] = response.data.counter[cardName];
                }
            },function(err){
                toaster.pop({
                    type:'warning',
                    body:'Something went wrong while getting count!',
                    showCloseButton: true,
                    timeout: 2000
                });
            });
        }
    };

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
            controller:'EventModalCtrl',
            size: 'lg',
            resolve: {
                loadPlugin: function ($ocLazyLoad) {
                    return $ocLazyLoad.load([
                        {
                            files: ['js/controllers/eventmodalctrl.js']
                        },
                        {
                            name: 'ui.select',
                            files: ['js/plugins/moment/moment.min.js', 'js/plugins/ui-select/select.min.js', 'css/plugins/ui-select/select.min.css']
                        }
                    ]);
                }
            }
        });
    };

}

angular
    .module('reentry')
    .controller('DashboardHighChartCtrl', DashboardHighChartCtrl);
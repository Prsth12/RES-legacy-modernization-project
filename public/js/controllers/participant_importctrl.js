function participantImportCtrl($state, $stateParams, $scope, $http, $filter, toaster, Upload,$window) {

    //Upload Participants
    $scope.importStep="upload_file";
    $scope.uploadFile=[];
    $scope.headerFields=[];
    $scope.importError=false;
    $scope.participantImportBack=function(step){
        $scope.map={};
        $scope.importStep=step;
    }
    $scope.uploadParticipantFile = function (form) {
        $scope.map={};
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
                    body:resp.data.message,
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
                $scope.tableHeader=res.data.tableHeaders;
                $scope.previewRows=res.data.rows;
                $scope.participantsSaveStatus=res.data.participantsSaveStatus;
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
            if(res.data.status == 'success'){
                toaster.pop({
                    type:res.data.status,
                    body:res.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
            }else{
                toaster.pop({
                    type:'error',
                    body:res.data.message,
                    showCloseButton: true,
                    timeout: 2000
                });
                if(res.data.successCount){
                    toaster.pop({
                        type:'success',
                        body:res.data.successCount + ' clients added succssfully.',
                        showCloseButton: true,
                        timeout: 2000
                    });
                }
            }
            $scope.importStep="upload_file";
            if (res.data.errorCount) {
                $scope.importError = true;
            } else {
                $scope.importError = false;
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

angular
    .module('reentry')
    .controller('participantImportCtrl', participantImportCtrl);
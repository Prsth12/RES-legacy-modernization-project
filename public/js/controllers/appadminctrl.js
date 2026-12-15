function appAdminCtrl($scope, $http, $state, $filter, toaster){
    $scope.years = [];
    var minYear = 2015;
    var maxYear = new Date().getFullYear();

    for(var i = minYear; i< maxYear+1 ; i++){
        $scope.years.push(i);
    }

    $scope.clientsDrillPieChartConfig =  {
        loading: false,
        options: {
            chart: {
                type: 'pie'
            },
            plotOptions: {
                pie: {
                    dataLabels: {
                        formatter: function() {
                            return this.key+' : '+this.y;
                        }
                    },
                    allowPointSelect: true,
                    cursor: 'pointer'
                }
            }
        },
        title: {
            text: 'Clients By Status'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: 'FreeTrial Plan'
        },
        series: [{
            name: 'Status',
            colorByPoint: true,
            data: []
        }],
        noData: 'No data to display'
    };

    $scope.clientsPieChartConfig =  {
        title: {
            text: 'Clients By Category'
        },
        subtitle: {
            style: {
                fontSize: '15px'
            },
            text: 'Clients By Plan'
        },
        options: {
            chart: {
                type: 'pie'
            },
            plotOptions: {
                pie:{
                    dataLabels: {
                        formatter: function() {
                            return this.key+' : '+this.y;
                        }
                    }
                },
                column: {
                    stacking: 'normal'
                },
                series: {
                    cursor: 'pointer',
                    point: {
                        events: {
                            click: function () {
                                $scope.redrawChartByPlan(this.categoryInfo, this.name);
                            }
                        }
                    }
                }
            }
        },
        series: [{
            name: 'Plan',
            colorByPoint: true,
            data: []
        }]
    };

    $scope.clientHistory = {
        options: {
            chart: {
                type: 'column'
            },
            plotOptions: {
                column: {
                    stacking: 'normal'
                }
            },
            tooltip: {
                style: {
                    width: '200px'
                },
                formatter: function () {
                    return 'Total: ' +
                        '<b>' + this.y + '</b><br /><p><b>Clients:</b><br /></p><p style="word-wrap: break-spaces">'
                        + this.point.clientsName.join(':, ') + '</p>';
                }
            }
        },
        title: {
            text: 'Clients By Plan and Status'
        },
        subtitle: {
            text: ''
        },
        xAxis: {
            type: 'category',
            labels: {
                rotation: -45,
                style: {
                    fontSize: '13px',
                    fontFamily: 'Verdana, sans-serif'
                }
            },
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        },
        yAxis: {
            min: 0,
            title: {
                text: 'No of clients'
            },
            stackLabels: {
                enabled: true,
                style: {
                    fontWeight: 'bold',
                    color: 'black'
                }
            }
        },
        legend: {
            enabled: true
        },
        series: [],
        noData: 'No data to display'
    };

    $scope.paymentHistory = {
        options: {
            tooltip: {
                style: {
                    width: '200px'
                },
                formatter: function () {
                    return 'Total: ' +
                        '<b>' + this.y + '$</b><br /><p><b>Clients:</b><br /></p><p style="word-wrap: break-spaces">'
                        + this.point.clientsName.join(':, ') + '</p>';
                }
            }
        },
        title: {
            text: 'Monthly Recurring Payment',
            x: -20 //center
        },
        subtitle: {
            text: '',
            x: -20
        },
        xAxis: {
            type: 'category',
            labels: {
                rotation: -45,
                style: {
                    fontSize: '13px',
                    fontFamily: 'Verdana, sans-serif'
                }
            },
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        },
        yAxis: {
            title: {
                text: 'Amount ($)'
            },
            plotLines: [{
                value: 0,
                width: 1,
                color: '#808080'
            }]
        },
        legend: {
            layout: 'vertical',
            align: 'right',
            verticalAlign: 'middle',
            borderWidth: 0
        },
        series: []
    };

    $scope.redrawChartByPlan = function(data, name){
        if(data){
            $scope.clientsDrillPieChartConfig.subtitle.text = name;
            $scope.clientsDrillPieChartConfig.series[0].data = data;
        }
        if(!$scope.$$phase) {
            $scope.$apply();
        }
    };

    $scope.clientsSummary = [];
    $scope.manualPaymentClients = [];
    $scope.historyByYear = new Date().getFullYear(); //Initially set to current year
    $scope.paymentHistoryYear = new Date().getFullYear(); //Initially set to current year
    $http.get('/superadmin/clientssummary').then(function (res) {
        $scope.clientsPieChartConfig.series[0].data = res.data.clientListA;
        $scope.redrawChartByPlan(res.data.clientListA[0].categoryInfo, "FreeTrial Plan");
        $scope.clientsSummary = res.data.clientListB;
        $scope.getClientHistoryByYear($scope.historyByYear);
        $scope.getPaymentHistoryByYear($scope.paymentHistoryYear);
        $scope.manualPaymentClients = res.data.manualPaymentClients;
    }, function (err) {
        toaster.pop({
            type: 'error',
            body: err,
            showCloseButton: true,
            timeout: 2000
        });
    });

    $scope.getClientHistoryByYear = function (year) {
        $http.get('/superadmin/clientshistory/'+year).then(function (res) {
            $scope.clientHistory.series = res.data;
            $scope.clientHistory.subtitle.text = 'Choosed Year : '+year;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err,
                showCloseButton: true,
                timeout: 2000
            });
        })
    };

    $scope.getPaymentHistoryByYear = function (year) {
        $http.get('/superadmin/paymenthistory/'+year).then(function (res) {
            $scope.paymentHistory.series = res.data;
            $scope.paymentHistory.subtitle.text = 'Choosed Year : '+year;
        }, function (err) {
            toaster.pop({
                type: 'error',
                body: err,
                showCloseButton: true,
                timeout: 2000
            });
        })
    }
}

angular
    .module('reentry')
    .controller('appAdminCtrl', appAdminCtrl);
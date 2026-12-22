/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9999564687445586, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [1.0, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [1.0, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.9994845360824742, 500, 2000, "01 Login"], "isController": true}, {"data": [1.0, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.9994850669412977, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [1.0, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [1.0, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [1.0, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 18199, 0, 0.0, 13.96153634815095, 8, 976, 14.0, 16.0, 18.0, 45.0, 60.672231927349344, 1320.856316738955, 22.53560991028684], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 962, 0, 0.0, 13.189189189189188, 8, 61, 14.0, 16.0, 17.0, 20.0, 3.2449243244519552, 98.6926125952058, 1.2390287215436664], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 956, 0, 0.0, 12.911087866108783, 8, 31, 14.0, 15.0, 16.0, 17.42999999999995, 3.2424805654669036, 64.47277310521781, 1.2570945161038678], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 932, 0, 0.0, 13.662017167381983, 8, 54, 14.0, 15.0, 16.0, 45.66999999999996, 3.242663994600199, 4.5672979173625174, 1.1938323495744874], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 962, 0, 0.0, 12.848232848232842, 8, 37, 14.0, 15.0, 16.0, 17.370000000000005, 3.2448477080311666, 64.52013417778358, 1.2580122461800518], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 938, 0, 0.0, 13.921108742004266, 8, 54, 14.0, 15.0, 16.0, 48.0, 3.2436096049573973, 4.568491913885277, 1.1941804893251355], "isController": false}, {"data": ["04 Add to Cart", 953, 0, 0.0, 13.570828961175236, 8, 62, 14.0, 15.0, 16.0, 45.460000000000036, 3.248202922360111, 4.574988262330731, 1.1546346325576957], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 971, 0, 0.0, 20.44902162718848, 10, 224, 18.0, 33.80000000000007, 41.39999999999998, 49.0, 3.2480999785913083, 561.3886825636657, 1.1958336835243388], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 962, 0, 0.0, 13.794178794178778, 8, 96, 14.0, 16.0, 18.0, 31.370000000000005, 3.2448039288436763, 160.68378492928554, 1.2579952731942767], "isController": false}, {"data": ["01.5 GET web manifest", 970, 0, 0.0, 12.943298969072156, 8, 62, 14.0, 15.0, 16.0, 17.289999999999964, 3.2496138989671586, 2.9942001615594127, 1.1614830927949025], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 962, 0, 0.0, 13.187110187110186, 8, 131, 14.0, 15.0, 16.0, 19.74000000000001, 3.2448805431970507, 61.01556847494831, 1.2453496615980868], "isController": false}, {"data": ["03 View Product Details", 956, 0, 0.0, 26.573221757322177, 16, 71, 28.0, 30.0, 31.0, 63.0, 3.2423266067491947, 69.03634461908597, 2.4570756316771236], "isController": true}, {"data": ["01 Login", 970, 0, 0.0, 75.52164948453616, 44, 1245, 75.0, 94.89999999999998, 124.44999999999993, 151.0, 3.2348105634906608, 611.8286530536445, 5.806232241890464], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 962, 0, 0.0, 13.864864864864867, 8, 50, 14.0, 15.0, 16.0, 47.0, 3.2448039288436763, 4.569708658052646, 1.1692701657649576], "isController": false}, {"data": ["01.1 GET / (login page)", 971, 0, 0.0, 16.209062821833154, 8, 976, 14.0, 16.0, 43.0, 53.27999999999997, 3.237713527373851, 4.559905358982737, 1.1161258546513373], "isController": false}, {"data": ["04.1 GET /?/cart.html", 953, 0, 0.0, 13.570828961175236, 8, 62, 14.0, 15.0, 16.0, 45.460000000000036, 3.248202922360111, 4.574988262330731, 1.1546346325576957], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 932, 0, 0.0, 15.781115879828327, 8, 213, 15.0, 24.0, 29.0, 33.0, 3.242641430658966, 155.83190811791107, 1.21915717851924], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 944, 0, 0.0, 13.511652542372868, 8, 57, 14.0, 15.0, 16.0, 46.0, 3.239933553905081, 4.563362698806305, 1.1928270994357575], "isController": false}, {"data": ["02 Search Products (Inventory)", 962, 0, 0.0, 92.69958419958425, 60, 209, 100.0, 108.0, 113.0, 164.0, 3.2440161054271512, 479.1683318892769, 8.658101578254302], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 956, 0, 0.0, 13.662133891213383, 8, 54, 14.0, 15.0, 16.0, 46.42999999999995, 3.242436575769909, 4.566787680394452, 1.2000815060710894], "isController": false}, {"data": ["05 Checkout", 932, 0, 0.0, 56.87017167381976, 33, 258, 58.0, 73.70000000000005, 93.34999999999991, 109.66999999999996, 3.2388326301962067, 169.33418228163944, 4.7949904954857905], "isController": true}, {"data": ["01.4 GET favicon", 971, 0, 0.0, 12.939237899073131, 8, 79, 14.0, 15.0, 16.0, 17.0, 3.250992707865996, 9.089720080027655, 1.1556263141242409], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 962, 0, 0.0, 12.919958419958439, 8, 62, 14.0, 15.0, 16.0, 18.0, 3.244858653012625, 40.139759421516246, 1.2453412603847283], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 962, 0, 0.0, 12.896049896049895, 8, 49, 14.0, 15.0, 16.0, 17.0, 3.2448805431970507, 49.67095436633757, 1.2453496615980868], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 971, 0, 0.0, 12.98043254376932, 8, 22, 14.0, 15.0, 16.0, 17.279999999999973, 3.250981823295243, 36.33686203980695, 1.2000694621148458], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 18199, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

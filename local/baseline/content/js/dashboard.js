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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [1.0, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [1.0, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [1.0, 500, 2000, "01 Login"], "isController": true}, {"data": [1.0, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [1.0, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [1.0, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [1.0, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [1.0, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2321, 0, 0.0, 0.8625592417061606, 0, 27, 0.0, 1.0, 6.0, 7.7800000000002, 38.75308889334135, 922.0235584207824, 14.276446301258932], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 129, 0, 0.0, 0.24031007751937988, 0, 2, 0.0, 1.0, 1.0, 2.0, 2.225864895177293, 66.80420490574583, 0.8433941204382711], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 117, 0, 0.0, 0.2478632478632481, 0, 1, 0.0, 1.0, 1.0, 1.0, 2.09752599498028, 40.86693469321441, 0.8070559004123341], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 90, 0, 0.0, 0.6444444444444442, 0, 6, 1.0, 1.0, 1.0, 6.0, 1.8908754753450847, 1.9093410561590016, 0.6906127224404899], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 129, 0, 0.0, 0.2790697674418605, 0, 1, 0.0, 1.0, 1.0, 1.0, 2.225672877846791, 43.363671470626294, 0.8563624158902692], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 99, 0, 0.0, 0.6565656565656566, 0, 3, 1.0, 1.0, 1.0, 3.0, 1.9566377453208685, 1.975745535802518, 0.7146313640136767], "isController": false}, {"data": ["04 Add to Cart", 113, 0, 0.0, 0.5398230088495571, 0, 1, 1.0, 1.0, 1.0, 1.0, 2.0992401865165617, 2.1197405789630124, 0.7400641673168737], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 137, 0, 0.0, 6.890510948905109, 6, 12, 7.0, 8.0, 8.0, 12.0, 2.2887882787309755, 454.2417729703711, 0.8359441564896336], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 129, 0, 0.0, 0.2635658914728684, 0, 1, 0.0, 1.0, 1.0, 1.0, 2.225788084269372, 109.32879791267663, 0.8564067433614576], "isController": false}, {"data": ["01.5 GET web manifest", 137, 0, 0.0, 0.3065693430656932, 0, 1, 0.0, 1.0, 1.0, 1.0, 2.2909315897727462, 1.9307362909901171, 0.8121173506713935], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 129, 0, 0.0, 0.22480620155038764, 0, 2, 0.0, 1.0, 1.0, 1.6999999999999886, 2.2258264890606667, 40.96042417955, 0.8477268854820899], "isController": false}, {"data": ["03 View Product Details", 117, 0, 0.0, 0.9401709401709405, 0, 3, 1.0, 2.0, 2.0, 2.819999999999993, 2.0974883921048386, 42.98417373859379, 1.5772129510944588], "isController": true}, {"data": ["01 Login", 137, 0, 0.0, 9.737226277372267, 6, 39, 9.0, 11.200000000000003, 13.099999999999994, 33.680000000000064, 2.28512334662152, 490.9400058691808, 4.068144395401397], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 129, 0, 0.0, 0.6279069767441865, 0, 4, 1.0, 1.0, 1.0, 3.3999999999999773, 2.2256344783561364, 2.2473691900588326, 0.7954904483186971], "isController": false}, {"data": ["01.1 GET / (login page)", 137, 0, 0.0, 1.1167883211678844, 0, 27, 1.0, 1.0, 2.0, 21.300000000000068, 2.2879091516366064, 2.310252014445558, 0.7820001983132933], "isController": false}, {"data": ["04.1 GET /?/cart.html", 113, 0, 0.0, 0.5398230088495571, 0, 1, 1.0, 1.0, 1.0, 1.0, 2.0992791855539865, 2.1197799588504123, 0.740077916000966], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 90, 0, 0.0, 0.27777777777777785, 0, 2, 0.0, 1.0, 1.0, 2.0, 1.8909549322407815, 90.09735463283958, 0.7054148282382603], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 107, 0, 0.0, 0.6355140186915886, 0, 1, 1.0, 1.0, 1.0, 1.0, 2.0596331158206773, 2.0797467204673636, 0.7522488137860677], "isController": false}, {"data": ["02 Search Products (Inventory)", 129, 0, 0.0, 2.1782945736434103, 0, 12, 2.0, 3.0, 4.0, 10.799999999999955, 2.2255576833497233, 322.440709752342, 5.894250426996532], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 117, 0, 0.0, 0.6923076923076925, 0, 3, 1.0, 1.0, 1.0, 2.819999999999993, 2.0974883921048386, 2.1179716771839874, 0.7701715189759955], "isController": false}, {"data": ["05 Checkout", 90, 0, 0.0, 2.233333333333334, 0, 9, 2.0, 3.0, 4.0, 9.0, 1.8714131248440489, 94.83532214297597, 2.748638027114697], "isController": true}, {"data": ["01.4 GET favicon", 137, 0, 0.0, 0.4671532846715328, 0, 1, 0.0, 1.0, 1.0, 1.0, 2.290893281161165, 5.964376452710612, 0.807629369628106], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 129, 0, 0.0, 0.33333333333333326, 0, 7, 0.0, 1.0, 1.0, 6.699999999999989, 2.225711278662503, 26.615072858615573, 0.8476830065218516], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 129, 0, 0.0, 0.20930232558139542, 0, 1, 0.0, 1.0, 1.0, 1.0, 2.225788084269372, 33.154243798203844, 0.8477122586572804], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 137, 0, 0.0, 0.9562043795620437, 0, 2, 1.0, 1.0, 2.0, 2.0, 2.2908166677814195, 27.310829961206608, 0.8389221195488595], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2321, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

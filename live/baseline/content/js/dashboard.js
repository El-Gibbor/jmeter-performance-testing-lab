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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9999571348964807, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [1.0, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [1.0, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.9994934143870314, 500, 2000, "01 Login"], "isController": true}, {"data": [1.0, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.9994939271255061, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [1.0, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [1.0, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [1.0, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 18487, 0, 0.0, 5.527884459349769, 1, 961, 4.0, 9.0, 12.0, 23.0, 61.642236952665485, 1343.185328136045, 22.89595697368026], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 979, 0, 0.0, 5.115423901940757, 1, 66, 4.0, 8.0, 10.0, 19.0, 3.2952866293492566, 100.18016036647862, 1.2582588594487885], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 967, 0, 0.0, 4.807652533609098, 1, 114, 4.0, 7.0, 9.599999999999909, 16.319999999999936, 3.2836986603731937, 65.31227184746251, 1.2730745782892168], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 944, 0, 0.0, 5.276483050847455, 1, 49, 4.0, 9.0, 12.0, 22.749999999999773, 3.301022477725092, 4.678537283588953, 1.2153178458030858], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 979, 0, 0.0, 5.146067415730337, 1, 60, 4.0, 8.0, 11.0, 22.40000000000009, 3.295142441703915, 65.53973419240401, 1.2775112786684124], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 951, 0, 0.0, 5.658254468980025, 1, 102, 4.0, 9.0, 13.0, 32.48000000000002, 3.292685460248873, 4.666761123633242, 1.2122484555799073], "isController": false}, {"data": ["04 Add to Cart", 965, 0, 0.0, 5.580310880829022, 1, 58, 4.0, 10.0, 13.0, 28.020000000000095, 3.300160733217058, 4.677283849090318, 1.173104010635751], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 988, 0, 0.0, 8.442307692307692, 4, 353, 7.0, 12.0, 14.0, 24.33000000000004, 3.3051547702281825, 571.2459427803443, 1.2168392073984617], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 979, 0, 0.0, 5.183861082737488, 2, 69, 4.0, 9.0, 10.0, 21.0, 3.29522007963729, 163.20321821976495, 1.2775413785312542], "isController": false}, {"data": ["01.5 GET web manifest", 987, 0, 0.0, 4.644376899696041, 1, 30, 4.0, 8.0, 9.599999999999909, 15.120000000000005, 3.305713156537408, 3.0197477478363823, 1.1815341946217688], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 979, 0, 0.0, 5.135852911133809, 1, 57, 4.0, 8.0, 11.0, 21.200000000000045, 3.295275537543926, 61.98100107142737, 1.264690709233167], "isController": false}, {"data": ["03 View Product Details", 967, 0, 0.0, 10.427094105480855, 4, 286, 8.0, 16.0, 20.0, 40.63999999999987, 3.2836206076905317, 69.96451264486811, 2.488368741765481], "isController": true}, {"data": ["01 Login", 987, 0, 0.0, 30.73961499493416, 12, 1330, 25.0, 46.0, 54.59999999999991, 90.12, 3.290987296188857, 622.3646130297423, 5.907065088276482], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 979, 0, 0.0, 5.67415730337079, 2, 86, 4.0, 10.0, 14.0, 28.200000000000045, 3.2951313508692213, 4.670102294432945, 1.1874057309284596], "isController": false}, {"data": ["01.1 GET / (login page)", 988, 0, 0.0, 7.010121457489873, 1, 961, 4.0, 12.0, 17.0, 28.110000000000014, 3.294541331821668, 4.669290198072627, 1.1357159083330555], "isController": false}, {"data": ["04.1 GET /?/cart.html", 965, 0, 0.0, 5.580310880829022, 1, 58, 4.0, 10.0, 13.0, 28.020000000000095, 3.300160733217058, 4.677283849090318, 1.173104010635751], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 944, 0, 0.0, 5.870762711864406, 1, 132, 5.0, 9.0, 11.0, 27.549999999999955, 3.3010340209321924, 158.6348640356015, 1.2411114238856387], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 957, 0, 0.0, 5.653082549634275, 1, 85, 4.0, 10.0, 14.0, 25.41999999999996, 3.3019584029148326, 4.679914008265247, 1.2156624198231365], "isController": false}, {"data": ["02 Search Products (Inventory)", 979, 0, 0.0, 35.80796731358532, 13, 205, 31.0, 55.0, 64.0, 108.80000000000064, 3.2948541042641266, 486.6948856298169, 8.793785416947127], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 967, 0, 0.0, 5.619441571871766, 2, 172, 4.0, 9.0, 12.0, 28.95999999999981, 3.2836986603731937, 4.6539038756218485, 1.2153533127748442], "isController": false}, {"data": ["05 Checkout", 944, 0, 0.0, 22.36440677966102, 9, 149, 19.0, 33.0, 43.75, 69.54999999999995, 3.301530455219496, 172.69662224296852, 4.887812666125738], "isController": true}, {"data": ["01.4 GET favicon", 988, 0, 0.0, 5.069838056680165, 2, 99, 4.0, 8.0, 11.0, 18.33000000000004, 3.3077329976497687, 9.183259037677354, 1.1757957140083162], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 979, 0, 0.0, 4.7201225740551545, 1, 57, 4.0, 8.0, 9.0, 18.200000000000045, 3.295186805789297, 40.744429222063275, 1.2646566549562437], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 979, 0, 0.0, 4.832482124616951, 2, 39, 4.0, 8.0, 10.0, 18.0, 3.29522007963729, 50.43128472666335, 1.264669425095171], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 988, 0, 0.0, 5.562753036437242, 2, 57, 4.0, 9.0, 12.0, 25.110000000000014, 3.307622261503026, 36.94578417304422, 1.2209777488751405], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 18487, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

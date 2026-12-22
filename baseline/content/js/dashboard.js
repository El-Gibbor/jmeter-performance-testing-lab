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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9998715313463515, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [1.0, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [1.0, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.9984756097560976, 500, 2000, "01 Login"], "isController": true}, {"data": [1.0, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.9984756097560976, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [1.0, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [1.0, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [1.0, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 18499, 0, 0.0, 7.116654954321882, 5, 2047, 6.0, 8.0, 10.0, 21.0, 61.72711802195602, 1343.1404606374504, 22.928363866620508], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 979, 0, 0.0, 6.5464759959142, 5, 87, 6.0, 7.0, 8.0, 11.200000000000045, 3.309019867639205, 100.66396796562879, 1.263502703366142], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 973, 0, 0.0, 6.307297019527239, 5, 16, 6.0, 7.0, 7.0, 10.0, 3.3165065222355916, 65.93399786135606, 1.2857940325464159], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 949, 0, 0.0, 6.779768177028451, 5, 36, 6.0, 7.0, 8.0, 21.0, 3.3222707668179017, 4.711129114767125, 1.2231407022366687], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 979, 0, 0.0, 6.339121552604701, 5, 21, 6.0, 7.0, 8.0, 10.0, 3.308773827227254, 65.78013177850818, 1.2827961029386914], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 954, 0, 0.0, 6.643605870020967, 5, 26, 6.0, 7.0, 8.0, 21.0, 3.3213338253827893, 4.7097991641832095, 1.2227957540715932], "isController": false}, {"data": ["04 Add to Cart", 968, 0, 0.0, 6.795454545454548, 5, 25, 6.0, 7.0, 9.0, 21.0, 3.3240502590904875, 4.713573770393288, 1.1815959905360718], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 984, 0, 0.0, 11.119918699186996, 7, 248, 9.0, 16.0, 20.0, 26.0, 3.306273856244288, 571.4422951628525, 1.2172512146524381], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 979, 0, 0.0, 6.604698672114403, 5, 15, 6.0, 8.0, 9.0, 12.0, 3.3088856592422347, 163.88426834948626, 1.2828394596866868], "isController": false}, {"data": ["01.5 GET web manifest", 984, 0, 0.0, 6.206300813008126, 5, 12, 6.0, 7.0, 8.0, 9.0, 3.3076630889673972, 3.099010505780007, 1.182231143127019], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 979, 0, 0.0, 6.441266598569963, 5, 51, 6.0, 7.0, 8.0, 11.0, 3.3089751302972332, 62.2700938011218, 1.2699484630925904], "isController": false}, {"data": ["03 View Product Details", 973, 0, 0.0, 13.073997944501546, 10, 36, 12.0, 14.0, 16.0, 28.25999999999999, 3.3164273930767445, 70.63517823453925, 2.513230133815971], "isController": true}, {"data": ["01 Login", 984, 0, 0.0, 40.8668699186992, 29, 2318, 34.0, 45.0, 63.0, 79.29999999999995, 3.279770416070875, 620.3852253779735, 5.886931664783465], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 979, 0, 0.0, 6.80183861082738, 5, 27, 6.0, 7.0, 8.0, 22.200000000000045, 3.308762644441515, 4.691801243574275, 1.192317788866132], "isController": false}, {"data": ["01.1 GET / (login page)", 984, 0, 0.0, 10.83333333333332, 5, 2047, 6.0, 8.0, 22.0, 28.149999999999977, 3.2837325092855543, 4.656301777603876, 1.1319898200955085], "isController": false}, {"data": ["04.1 GET /?/cart.html", 968, 0, 0.0, 6.795454545454548, 5, 25, 6.0, 7.0, 9.0, 21.0, 3.324038844553109, 4.713557584337184, 1.181591933024738], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 949, 0, 0.0, 8.24130663856693, 5, 216, 7.0, 12.0, 13.0, 19.5, 3.3222707668179017, 159.65521334934078, 1.2490959426024337], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 960, 0, 0.0, 6.743749999999994, 5, 30, 6.0, 7.0, 8.0, 21.0, 3.3182055420945478, 4.705287288334779, 1.2216440325875437], "isController": false}, {"data": ["02 Search Products (Inventory)", 979, 0, 0.0, 46.038815117466804, 37, 208, 44.0, 52.0, 60.0, 93.20000000000027, 3.3083265747499326, 488.76716178570217, 8.829742703898013], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 973, 0, 0.0, 6.766700924974293, 5, 27, 6.0, 7.0, 8.0, 21.0, 3.3165065222355916, 4.702865711523582, 1.2274960663352434], "isController": false}, {"data": ["05 Checkout", 949, 0, 0.0, 28.416227608008448, 20, 236, 26.0, 35.0, 45.0, 52.0, 3.3269995302234596, 174.03587074747057, 4.925518835760512], "isController": true}, {"data": ["01.4 GET favicon", 984, 0, 0.0, 6.276422764227648, 5, 21, 6.0, 7.0, 7.0, 10.0, 3.3076408520536615, 9.191021800302865, 1.1757629591284502], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 979, 0, 0.0, 6.798774259448416, 5, 96, 6.0, 8.0, 8.0, 12.0, 3.3088297422898183, 40.92046234685255, 1.269892664765526], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 979, 0, 0.0, 6.506639427987739, 5, 152, 6.0, 7.0, 8.0, 10.0, 3.3088521088439973, 50.64119835622041, 1.2699012488043857], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 984, 0, 0.0, 6.430894308943084, 5, 14, 6.0, 7.0, 8.0, 9.149999999999977, 3.307596379123151, 36.99778642725809, 1.2209681946372568], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 18499, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

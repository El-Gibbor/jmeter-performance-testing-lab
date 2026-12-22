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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 307861, 0, 0.0, 0.7513000997203199, 0, 52, 0.0, 1.0, 6.0, 8.0, 512.7248139284293, 11691.444991056573, 188.94675239220007], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 16259, 0, 0.0, 0.19004858847407582, 0, 10, 0.0, 1.0, 1.0, 1.0, 27.16103004435238, 815.1757190948064, 10.291484040242894], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 16186, 0, 0.0, 0.24447053008772973, 0, 21, 0.0, 1.0, 1.0, 2.0, 27.11963232842468, 528.3826021332039, 10.434702282616527], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 15907, 0, 0.0, 0.504306280253975, 0, 14, 0.0, 1.0, 2.0, 6.0, 27.068464991542697, 27.332805469975735, 9.886333893395477], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 16259, 0, 0.0, 0.24577157266744612, 0, 13, 0.0, 1.0, 1.0, 2.0, 27.160893925675474, 529.1865182726087, 10.450578326871225], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 15985, 0, 0.0, 0.4959649671567089, 0, 18, 0.0, 1.0, 1.0, 6.0, 27.107463243399074, 27.37218456413539, 9.900577395538333], "isController": false}, {"data": ["04 Add to Cart", 16124, 0, 0.0, 0.5022326966013391, 0, 17, 0.0, 1.0, 2.0, 6.0, 27.086504120763742, 27.351020762568076, 9.549050769136437], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 16338, 0, 0.0, 7.112988125841615, 6, 32, 7.0, 8.0, 9.0, 13.0, 27.21879492942072, 5401.947301876353, 9.941239554300147], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 16259, 0, 0.0, 0.21360477274125214, 0, 13, 0.0, 1.0, 1.0, 1.0, 27.16093929841618, 1334.1219969059935, 10.450595784742164], "isController": false}, {"data": ["01.5 GET web manifest", 16338, 0, 0.0, 0.24452197331374795, 0, 16, 0.0, 1.0, 1.0, 2.0, 27.22165202671181, 22.941685252980754, 9.649862974312878], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 16259, 0, 0.0, 0.1902946060643333, 0, 11, 0.0, 1.0, 1.0, 1.0, 27.160984671308483, 499.8257765098995, 10.344515646299131], "isController": false}, {"data": ["03 View Product Details", 16186, 0, 0.0, 0.755158779191893, 0, 23, 1.0, 1.0, 2.0, 7.0, 27.119541450877037, 555.7652122525924, 20.39262394255402], "isController": true}, {"data": ["01 Login", 16338, 0, 0.0, 9.464622352797152, 6, 69, 9.0, 13.0, 15.0, 20.0, 27.21154150434622, 5846.176472532382, 48.44398453361636], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 16259, 0, 0.0, 0.5060581831600935, 0, 21, 0.0, 1.0, 2.0, 6.0, 27.160803180648827, 27.426045399209848, 9.707865199333467], "isController": false}, {"data": ["01.1 GET / (login page)", 16338, 0, 0.0, 0.5122414004162066, 0, 52, 0.0, 1.0, 2.0, 6.0, 27.215938431810233, 27.48171908055838, 9.302322706185139], "isController": false}, {"data": ["04.1 GET /?/cart.html", 16124, 0, 0.0, 0.5021706772513028, 0, 17, 0.0, 1.0, 2.0, 6.0, 27.086504120763742, 27.351020762568076, 9.549050769136437], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 15907, 0, 0.0, 0.2571195071352237, 0, 12, 0.0, 1.0, 1.0, 1.0, 27.068464991542697, 1289.7171942747736, 10.097806276141906], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 16063, 0, 0.0, 0.4940546597771254, 0, 16, 0.0, 1.0, 1.0, 6.0, 27.114301050947137, 27.37908914714779, 9.90307479790452], "isController": false}, {"data": ["02 Search Products (Inventory)", 16259, 0, 0.0, 1.7448182545052018, 0, 40, 1.0, 3.0, 5.0, 10.0, 27.160757808362888, 3935.0739325518566, 71.93356950808608], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 16186, 0, 0.0, 0.5106882491041624, 0, 16, 0.0, 1.0, 2.0, 6.0, 27.119541450877037, 27.384380722858257, 9.95795662649391], "isController": false}, {"data": ["05 Checkout", 15907, 0, 0.0, 1.7499214182435419, 0, 19, 1.0, 4.0, 6.0, 9.0, 26.968970509947, 1366.6736500997752, 39.610675436484655], "isController": true}, {"data": ["01.4 GET favicon", 16338, 0, 0.0, 0.5099767413392106, 0, 15, 0.0, 1.0, 1.0, 4.0, 27.221561315992044, 70.87176022308084, 9.596663706126101], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 16259, 0, 0.0, 0.20271849437234732, 0, 24, 0.0, 1.0, 1.0, 1.0, 27.16093929841618, 324.790724325299, 10.344498365607727], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 16259, 0, 0.0, 0.19626053262808277, 0, 18, 0.0, 1.0, 1.0, 1.0, 27.160984671308483, 404.5766593666683, 10.344515646299131], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 16338, 0, 0.0, 1.0848329048843208, 0, 18, 1.0, 2.0, 3.0, 7.0, 27.221470605876824, 324.5309698794378, 9.968800270706845], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 307861, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

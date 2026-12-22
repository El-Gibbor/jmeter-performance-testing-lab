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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9999563852058618, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [1.0, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [1.0, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.999484004127967, 500, 2000, "01 Login"], "isController": true}, {"data": [1.0, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.999484004127967, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [1.0, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [1.0, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [1.0, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 18166, 0, 0.0, 14.154464384014066, 8, 827, 14.0, 16.0, 19.0, 45.0, 60.606262802847816, 1319.5036099756287, 22.511772911884712], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 962, 0, 0.0, 13.345114345114329, 8, 65, 14.0, 16.0, 17.0, 20.0, 3.24615067943081, 98.71272987416104, 1.2394969879467252], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 955, 0, 0.0, 13.164397905759161, 8, 105, 14.0, 15.0, 16.0, 19.43999999999994, 3.2389130818173184, 64.42430028984882, 1.2557114194155035], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 928, 0, 0.0, 13.415948275862068, 8, 57, 14.0, 15.0, 16.0, 44.0, 3.2256606869127853, 4.510979911746202, 1.1875723427403517], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 962, 0, 0.0, 13.176715176715177, 8, 58, 14.0, 16.0, 16.0, 19.0, 3.245614035087719, 64.55743334071357, 1.2583093475877194], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 933, 0, 0.0, 13.84780278670954, 8, 49, 14.0, 15.0, 17.0, 46.65999999999997, 3.2234214563093375, 4.507858034498901, 1.186747938504512], "isController": false}, {"data": ["04 Add to Cart", 948, 0, 0.0, 13.767932489451466, 8, 51, 14.0, 15.0, 16.549999999999955, 46.0, 3.23145831486948, 4.519072378871444, 1.1486824478637607], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 969, 0, 0.0, 20.944272445820445, 10, 195, 18.0, 35.0, 45.0, 51.299999999999955, 3.242559513850314, 560.4153630060433, 1.1937938835171564], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 962, 0, 0.0, 14.069646569646586, 8, 73, 14.0, 17.0, 19.0, 34.0, 3.2455154870466143, 160.6822302281223, 1.258271140974127], "isController": false}, {"data": ["01.5 GET web manifest", 969, 0, 0.0, 13.477812177502575, 8, 84, 14.0, 16.0, 16.0, 25.299999999999955, 3.244959262198736, 3.0096394116460212, 1.1598194237936887], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 962, 0, 0.0, 13.125779625779616, 8, 38, 14.0, 15.0, 16.0, 19.0, 3.2458987630493903, 61.03599977878457, 1.2457404432406352], "isController": false}, {"data": ["03 View Product Details", 955, 0, 0.0, 27.313089005235614, 17, 119, 28.0, 31.0, 36.0, 64.0, 3.238748317037851, 68.95030283250584, 2.454363959005246], "isController": true}, {"data": ["01 Login", 969, 0, 0.0, 76.99484004127976, 45, 1055, 76.0, 97.0, 133.0, 152.29999999999995, 3.2321439888459347, 611.2855805027752, 5.801445948729324], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 962, 0, 0.0, 13.767151767151768, 8, 53, 14.0, 15.0, 17.0, 46.370000000000005, 3.2456578361381396, 4.53881009274754, 1.1695778725927475], "isController": false}, {"data": ["01.1 GET / (login page)", 969, 0, 0.0, 16.286893704850367, 8, 827, 14.0, 16.0, 44.0, 54.0, 3.2337403596826997, 4.522102309796664, 1.1147561982109306], "isController": false}, {"data": ["04.1 GET /?/cart.html", 948, 0, 0.0, 13.767932489451466, 8, 51, 14.0, 15.0, 16.549999999999955, 46.0, 3.2314693300155097, 4.5190877831370475, 1.1486863634039506], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 928, 0, 0.0, 15.928879310344794, 8, 173, 15.0, 26.0, 29.0, 32.710000000000036, 3.2256494747891855, 155.0087485803058, 1.2127686013611685], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 940, 0, 0.0, 13.852127659574466, 8, 58, 14.0, 15.0, 16.0, 45.0, 3.2339078680290365, 4.522502026567929, 1.1906086584442839], "isController": false}, {"data": ["02 Search Products (Inventory)", 962, 0, 0.0, 93.77650727650729, 59, 188, 101.0, 110.0, 117.0, 162.74, 3.2446616546425306, 479.18539838487857, 8.659824513806676], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 955, 0, 0.0, 14.148691099476437, 8, 61, 14.0, 15.0, 18.0, 47.0, 3.238902096977138, 4.529494888130696, 1.1987733347210305], "isController": false}, {"data": ["05 Checkout", 928, 0, 0.0, 57.053879310344875, 33, 217, 58.0, 74.0, 92.09999999999991, 109.71000000000004, 3.219583952039301, 168.22470142196846, 4.766493428995684], "isController": true}, {"data": ["01.4 GET favicon", 969, 0, 0.0, 13.139318885448919, 8, 70, 14.0, 15.0, 16.0, 19.0, 3.2449809955963365, 9.027605178281398, 1.153489338278385], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 962, 0, 0.0, 13.133056133056135, 8, 27, 14.0, 15.0, 16.0, 18.370000000000005, 3.2455921350058365, 40.141732659529964, 1.2456227627512635], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 962, 0, 0.0, 13.15904365904367, 8, 57, 14.0, 16.0, 17.0, 20.0, 3.245559285437155, 49.67286037579495, 1.2456101554460959], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 969, 0, 0.0, 13.146542827657374, 8, 28, 14.0, 15.0, 16.0, 18.0, 3.2450135962385973, 36.30481271474354, 1.1978663470490134], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 18166, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

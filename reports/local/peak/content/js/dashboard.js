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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9987937796589358, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [0.999393151278717, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.9994718774755743, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [0.9993955616958812, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.9993423936869794, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [0.9996954403063001, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [0.9974184665691421, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [0.9998273033416804, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [0.9997848722140952, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [0.9999568258354201, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [0.9986562635457303, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.9919972463643404, 500, 2000, "01 Login"], "isController": true}, {"data": [0.9993955616958812, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.9995697444281904, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [0.9996954403063001, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [0.9995158876859431, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [0.9997379225998078, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [0.9952508418962093, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [0.999479843953186, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [0.9950268462283249, 500, 2000, "05 Checkout"], "isController": true}, {"data": [0.9995267188710094, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [0.9997409550125205, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [0.9997841291771005, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [0.9993976421994665, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 219308, 0, 0.0, 7.512051543947223, 0, 1766, 1.0, 2.0, 11.0, 18.0, 364.4224953306436, 8305.793737815118, 134.29670474141153], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 11581, 0, 0.0, 2.7147914687850876, 0, 449, 1.0, 3.0, 10.0, 43.0, 19.32866236510326, 580.1052543620298, 7.323750974277407], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 11535, 0, 0.0, 4.741655830082365, 0, 1131, 1.0, 4.0, 14.0, 71.63999999999942, 19.295363759844232, 375.93926012954324, 7.424192696658816], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 11361, 0, 0.0, 7.880028166534664, 0, 1293, 1.0, 12.0, 30.0, 131.3799999999992, 19.231517954325778, 19.419325746848493, 7.0240114403494545], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 11581, 0, 0.0, 5.2738969000949885, 0, 1155, 1.0, 5.0, 15.899999999999636, 86.0, 19.32808171167262, 376.57671702107467, 7.436781439842786], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 11405, 0, 0.0, 8.172731258220056, 0, 1211, 1.0, 12.0, 28.0, 137.82000000000153, 19.254209589795018, 19.442238980320358, 7.0322992056477895], "isController": false}, {"data": ["04 Add to Cart", 11492, 0, 0.0, 6.835798816568026, 0, 1320, 1.0, 11.700000000000728, 25.0, 111.06999999999971, 19.26962552336685, 19.457805460118482, 6.793295716733822], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 11621, 0, 0.0, 37.81017124171758, 8, 1766, 18.0, 74.0, 114.0, 303.0, 19.330284889243007, 3836.363092955262, 7.060084520094613], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 11581, 0, 0.0, 3.585528020032793, 0, 944, 1.0, 3.0, 11.0, 59.0, 19.328468810083315, 949.3977775484088, 7.4369303820047135], "isController": false}, {"data": ["01.5 GET web manifest", 11621, 0, 0.0, 4.103691592806151, 0, 1003, 1.0, 5.0, 14.0, 66.0, 19.352238721463316, 16.309552750608244, 6.860217437393734], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 11581, 0, 0.0, 2.77178136603056, 0, 543, 1.0, 3.0, 10.0, 48.0, 19.328565587108724, 355.6909081283954, 7.361465409152738], "isController": false}, {"data": ["03 View Product Details", 11535, 0, 0.0, 11.74911140008668, 0, 1906, 2.0, 19.0, 41.0, 165.0, 19.29526693040489, 395.42107083451816, 14.509136266027115], "isController": true}, {"data": ["01 Login", 11621, 0, 0.0, 65.61776095000495, 9, 3136, 26.0, 128.0, 216.0, 679.4800000000105, 19.305301523857935, 4147.585668599315, 34.36871550585256], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 11581, 0, 0.0, 7.530351437699775, 0, 1266, 1.0, 13.0, 29.0, 118.0, 19.32792042524429, 19.51666964814707, 6.908221558241612], "isController": false}, {"data": ["01.1 GET / (login page)", 11621, 0, 0.0, 7.442905085620873, 0, 1323, 1.0, 12.0, 28.0, 117.56000000000131, 19.31967993935273, 19.508348688760474, 6.603406229270953], "isController": false}, {"data": ["04.1 GET /?/cart.html", 11492, 0, 0.0, 6.835189697180622, 0, 1320, 1.0, 11.700000000000728, 25.0, 111.06999999999971, 19.26962552336685, 19.457805460118482, 6.793295716733822], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 11361, 0, 0.0, 5.479447231757792, 0, 1177, 1.0, 5.0, 16.0, 101.3799999999992, 19.231550508846414, 916.3157708267738, 7.1742698187298135], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 11447, 0, 0.0, 7.108587402813003, 0, 1117, 1.0, 12.0, 27.0, 114.52000000000044, 19.241889393175324, 19.429798469280552, 7.027799446335519], "isController": false}, {"data": ["02 Search Products (Inventory)", 11581, 0, 0.0, 29.74518608064927, 0, 2500, 6.0, 51.0, 110.89999999999964, 426.5400000000009, 19.327759141507702, 2800.222354214648, 51.1883621013368], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 11535, 0, 0.0, 7.007368877329853, 0, 1179, 1.0, 12.0, 26.0, 104.0, 19.29533148325647, 19.48376245477265, 7.085004529008235], "isController": false}, {"data": ["05 Checkout", 11361, 0, 0.0, 28.704427427162962, 0, 2266, 6.0, 52.0, 99.89999999999964, 493.1399999999976, 19.23070412712814, 974.5309556298179, 28.245096686719457], "isController": true}, {"data": ["01.4 GET favicon", 11621, 0, 0.0, 6.1672833663195386, 0, 1376, 2.0, 10.0, 20.0, 84.0, 19.351723104335445, 50.382513472810835, 6.822238320962008], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 11581, 0, 0.0, 4.160435195578931, 0, 856, 1.0, 3.0, 12.0, 76.0, 19.32821074275338, 231.12689506349133, 7.361330263353338], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 11581, 0, 0.0, 3.7080562991106243, 0, 1007, 1.0, 3.0, 12.0, 61.0, 19.328339775556934, 287.9054361294628, 7.361379406706254], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 11621, 0, 0.0, 10.093709663540086, 1, 1396, 2.0, 18.0, 38.0, 125.0, 19.350434181715247, 230.69345751013648, 7.086340642717986], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 219308, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

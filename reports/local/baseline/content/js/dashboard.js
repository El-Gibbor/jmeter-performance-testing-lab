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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 18592, 0, 0.0, 1.9125430292598904, 0, 218, 1.0, 3.0, 9.0, 19.0, 62.021503367615516, 1416.9310364904243, 22.856029511045246], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 985, 0, 0.0, 0.7238578680203046, 0, 13, 1.0, 1.0, 2.0, 4.139999999999986, 3.305912717191753, 99.21935111079506, 1.2526309904984376], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 978, 0, 0.0, 0.8732106339468311, 0, 31, 1.0, 1.0, 2.0, 4.210000000000036, 3.3105633373728076, 64.50102455461413, 1.273790971606334], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 949, 0, 0.0, 1.5173867228661764, 0, 57, 1.0, 2.0, 3.0, 9.0, 3.303029459263797, 3.3352856063269196, 1.2063799001608007], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 985, 0, 0.0, 0.8934010152284266, 0, 19, 1.0, 1.0, 2.0, 6.0, 3.3057462932012376, 64.4071721637284, 1.2719375385950074], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 954, 0, 0.0, 1.3805031446540876, 0, 21, 1.0, 2.0, 3.0, 8.0, 3.2947449853566892, 3.3269202293543128, 1.2033541255111344], "isController": false}, {"data": ["04 Add to Cart", 970, 0, 0.0, 1.4927835051546405, 0, 32, 1.0, 2.0, 4.0, 8.0, 3.303184678671643, 3.3354423415492955, 1.1645016298832647], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 991, 0, 0.0, 13.590312815338047, 7, 218, 11.0, 22.0, 30.0, 48.08000000000004, 3.316766236591529, 658.2582538708854, 1.2113970434426091], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 985, 0, 0.0, 0.8314720812182745, 0, 46, 1.0, 1.0, 2.0, 6.139999999999986, 3.3058572406664073, 162.3808666904677, 1.2719802273657854], "isController": false}, {"data": ["01.5 GET web manifest", 991, 0, 0.0, 0.8779011099899093, 0, 17, 1.0, 1.0, 2.0, 6.080000000000041, 3.3185988882191415, 2.796826992708124, 1.1764173793198713], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 985, 0, 0.0, 0.7461928934010151, 0, 21, 1.0, 1.0, 2.0, 6.0, 3.3058905263581844, 60.83613386591174, 1.2590793996871992], "isController": false}, {"data": ["03 View Product Details", 978, 0, 0.0, 2.311860940695292, 0, 44, 2.0, 4.0, 5.0, 11.210000000000036, 3.3105185125007615, 67.84299900862156, 2.489354740845299], "isController": true}, {"data": ["01 Login", 991, 0, 0.0, 20.520686175580234, 10, 239, 16.0, 34.0, 46.0, 75.16000000000008, 3.3128411875415775, 711.7367534929414, 5.897763168836226], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 985, 0, 0.0, 1.799999999999999, 0, 145, 1.0, 2.3999999999999773, 4.0, 17.0, 3.3056797282966186, 3.3379617568932654, 1.181522246637268], "isController": false}, {"data": ["01.1 GET / (login page)", 991, 0, 0.0, 1.7749747729566094, 0, 98, 1.0, 3.0, 4.0, 11.240000000000123, 3.315834027617451, 3.3482152192934023, 1.1333417086583084], "isController": false}, {"data": ["04.1 GET /?/cart.html", 970, 0, 0.0, 1.4917525773195885, 0, 32, 1.0, 2.0, 4.0, 8.0, 3.3031959271934754, 3.3354536999199746, 1.1645055954266061], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 949, 0, 0.0, 0.9557428872497364, 0, 32, 1.0, 1.0, 2.0, 7.0, 3.30304095561952, 157.37828928191055, 1.2321891064908759], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 964, 0, 0.0, 1.4968879668049788, 0, 62, 1.0, 2.0, 3.0, 10.0, 3.3091668039764928, 3.3414828860465753, 1.2086214694211017], "isController": false}, {"data": ["02 Search Products (Inventory)", 985, 0, 0.0, 6.508629441624366, 1, 157, 5.0, 11.0, 16.0, 39.0, 3.3056353531828067, 478.9232907495067, 8.75476863069509], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 978, 0, 0.0, 1.438650306748464, 0, 21, 1.0, 2.0, 3.0, 7.210000000000036, 3.310529718604974, 3.342859110388226, 1.215585131050264], "isController": false}, {"data": ["05 Checkout", 949, 0, 0.0, 5.35405690200211, 1, 66, 4.0, 8.0, 11.5, 24.0, 3.292600842406201, 166.85512003334236, 4.836007487284108], "isController": true}, {"data": ["01.4 GET favicon", 991, 0, 0.0, 1.588294651866801, 0, 21, 1.0, 2.0, 4.0, 10.0, 3.318565549204181, 8.63993725993979, 1.1699239875612395], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 985, 0, 0.0, 0.7593908629441621, 0, 62, 1.0, 1.0, 2.0, 5.0, 3.3057684820985083, 39.53040533525023, 1.2590329179867366], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 985, 0, 0.0, 0.7543147208121823, 0, 30, 1.0, 1.0, 1.6999999999999318, 6.0, 3.305812860786683, 49.241761294511015, 1.2590498200261782], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 991, 0, 0.0, 2.685166498486374, 1, 68, 2.0, 4.0, 7.399999999999977, 17.0, 3.318421087879559, 39.56180140706412, 1.2152420976121432], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 18592, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

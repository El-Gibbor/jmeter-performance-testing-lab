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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9622595686807849, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9988412514484357, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [0.9982517482517482, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.9975932611311673, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [0.9988412514484357, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.9982057416267942, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [0.9976553341148886, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [0.9713631156930126, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [0.9971031286210892, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [0.9994259471871412, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [0.9935897435897436, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.7726750861079219, 500, 2000, "01 Login"], "isController": true}, {"data": [0.9994206257242179, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.9965675057208238, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [0.9976553341148886, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [0.9909747292418772, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [0.9976275207591934, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [0.4976825028968714, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [0.8977135980746089, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [0.9988412514484357, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [0.9994206257242179, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [0.9982798165137615, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 16312, 0, 0.0, 104.75190044139322, 65, 5266, 82.0, 155.0, 216.0, 381.869999999999, 54.35412820803316, 1185.2814414427735, 20.188742295430615], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 863, 0, 0.0, 99.86790266512163, 72, 1287, 86.0, 133.60000000000002, 158.0, 259.08000000000004, 2.91319817174029, 88.65265810872508, 1.1123637550297396], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 858, 0, 0.0, 98.04312354312349, 70, 1850, 82.0, 132.0, 161.0999999999999, 278.8699999999998, 2.9151151096735615, 58.014772873503375, 1.1301764634183633], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 831, 0, 0.0, 95.54151624548733, 67, 1014, 75.0, 137.4000000000002, 219.0, 304.0, 2.8702977718061464, 4.0963801078606785, 1.0567404882528488], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 863, 0, 0.0, 101.06952491309384, 70, 1359, 83.0, 143.0, 175.79999999999995, 333.72, 2.9123232105073114, 57.959114714276794, 1.1290940571986352], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 836, 0, 0.0, 96.10047846889952, 67, 1373, 76.0, 134.0, 222.14999999999998, 390.78, 2.879997795216999, 4.110183007754635, 1.0603116882781334], "isController": false}, {"data": ["04 Add to Cart", 853, 0, 0.0, 94.87807737397428, 65, 920, 76.0, 130.0, 216.29999999999995, 367.7400000000007, 2.911759685953234, 4.155419280167264, 1.0350395758661888], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 873, 0, 0.0, 223.06071019473077, 96, 5266, 166.0, 353.20000000000005, 545.7999999999997, 1311.8399999999992, 2.9152961212870045, 503.8985308988413, 1.0733072634035163], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 863, 0, 0.0, 114.35805330243336, 76, 806, 93.0, 172.0, 211.5999999999999, 386.88000000000045, 2.9128146970571462, 144.29452315738314, 1.129284604230163], "isController": false}, {"data": ["01.5 GET web manifest", 871, 0, 0.0, 84.11595866819748, 67, 601, 75.0, 101.0, 130.39999999999998, 215.83999999999992, 2.919605266686332, 2.7221342521905423, 1.0435307886789038], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 863, 0, 0.0, 93.37427578215528, 70, 416, 82.0, 125.60000000000002, 150.0, 248.24000000000012, 2.913040836579422, 54.766701857823016, 1.117993211695032], "isController": false}, {"data": ["03 View Product Details", 858, 0, 0.0, 187.2738927738928, 139, 2330, 158.0, 250.0, 316.2499999999998, 534.7899999999994, 2.914204198084369, 62.15550648308538, 2.208420368860811], "isController": true}, {"data": ["01 Login", 871, 0, 0.0, 590.4787600459238, 374, 5914, 484.0, 854.4000000000002, 1109.0, 2029.5999999999974, 2.9060553385003955, 549.793019670091, 5.21614229703489], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 863, 0, 0.0, 92.59907300115867, 67, 640, 76.0, 130.80000000000007, 194.39999999999986, 324.40000000000055, 2.910663212994442, 4.1537370023541635, 1.0488620367138175], "isController": false}, {"data": ["01.1 GET / (login page)", 874, 0, 0.0, 106.49084668192219, 68, 647, 76.0, 226.0, 253.0, 453.25, 2.913139124058396, 4.1572456367492165, 1.004236436320912], "isController": false}, {"data": ["04.1 GET /?/cart.html", 853, 0, 0.0, 94.87807737397428, 65, 920, 76.0, 130.0, 216.29999999999995, 367.7400000000007, 2.911759685953234, 4.155419280167264, 1.0350395758661888], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 831, 0, 0.0, 138.87364620938632, 76, 2519, 96.0, 193.80000000000007, 250.39999999999998, 1163.3999999999885, 2.870139155122214, 137.95657643623525, 1.0791050534395044], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 843, 0, 0.0, 98.07236061684463, 66, 1393, 76.0, 139.60000000000002, 225.79999999999995, 413.67999999999984, 2.8917398463227224, 4.126897784671721, 1.0646346895152992], "isController": false}, {"data": ["02 Search Products (Inventory)", 863, 0, 0.0, 688.7288528389354, 504, 3957, 603.0, 914.0, 1137.1999999999998, 1667.6000000000001, 2.906330614471708, 429.46072904423653, 7.7568374700695095], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 858, 0, 0.0, 89.23076923076925, 68, 480, 75.0, 117.10000000000002, 165.04999999999995, 279.8699999999998, 2.91491703697664, 4.159879287229741, 1.0788608955216274], "isController": false}, {"data": ["05 Checkout", 831, 0, 0.0, 428.64019253910953, 283, 3045, 356.0, 586.6000000000005, 703.3999999999999, 1849.7599999999934, 2.888756791707078, 151.21946759947267, 4.276714156472589], "isController": true}, {"data": ["01.4 GET favicon", 871, 0, 0.0, 84.74741676234218, 68, 500, 75.0, 104.80000000000007, 130.39999999999998, 218.55999999999995, 2.919575907297599, 8.139324745417003, 1.0378179982971933], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 863, 0, 0.0, 93.5944380069524, 69, 657, 81.0, 125.60000000000002, 167.0, 255.24000000000012, 2.91252961465512, 36.04751414606016, 1.1177970103119748], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 863, 0, 0.0, 93.86442641946684, 69, 1112, 81.0, 122.60000000000002, 156.39999999999986, 260.6800000000002, 2.91268689459651, 44.542202503248504, 1.1178573726332308], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 872, 0, 0.0, 91.77752293577971, 69, 803, 79.0, 116.70000000000005, 150.3499999999999, 292.80999999999995, 2.917588171722816, 32.66257615486471, 1.0770003212023675], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 16312, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

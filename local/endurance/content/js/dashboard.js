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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9999765382002789, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [0.9998929679974312, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [0.9999732419993578, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.9997591779942203, 500, 2000, "01 Login"], "isController": true}, {"data": [0.9999732118939191, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.9999732419993578, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [0.9999464237878382, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [0.9999730719517449, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [0.9999464839987157, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 354341, 0, 0.0, 1.571353583130355, 0, 830, 1.0, 1.0, 7.0, 9.0, 196.84594073750634, 4477.930591750155, 72.54204355257617], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 18665, 0, 0.0, 0.5821055451379544, 0, 196, 0.0, 1.0, 1.0, 3.0, 10.386408912334591, 311.72412607693263, 3.9354752519392786], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 18647, 0, 0.0, 0.7660213439159095, 0, 287, 1.0, 1.0, 1.0, 5.0, 10.391623839601076, 202.46414767957137, 3.9983396414090078], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 18568, 0, 0.0, 1.246445497630331, 0, 497, 1.0, 1.0, 2.0, 8.0, 10.389552255508677, 10.49101272675388, 3.7946216245705524], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 18665, 0, 0.0, 0.767961425127242, 0, 313, 1.0, 1.0, 1.0, 5.0, 10.386322218048774, 202.360854074503, 3.9962997596789225], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 18589, 0, 0.0, 1.2380440045187893, 0, 239, 1.0, 1.0, 2.0, 8.0, 10.392853089482303, 10.494345795434278, 3.795827202603888], "isController": false}, {"data": ["04 Add to Cart", 18629, 0, 0.0, 1.2193891244833344, 0, 306, 1.0, 1.0, 2.0, 8.0, 10.393831880927047, 10.495334145389226, 3.664231747084633], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 18686, 0, 0.0, 11.491223375789305, 6, 830, 8.0, 15.0, 22.0, 61.0, 10.38454955085128, 2060.9578628621616, 3.7927944648616987], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 18665, 0, 0.0, 0.6916688990088382, 0, 314, 1.0, 1.0, 1.0, 3.0, 10.386368454821106, 510.1694927154218, 3.996317549999527], "isController": false}, {"data": ["01.5 GET web manifest", 18686, 0, 0.0, 0.6717328481215886, 0, 543, 1.0, 1.0, 1.0, 5.0, 10.385940573477779, 8.75299483878059, 3.6817347931371422], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 18665, 0, 0.0, 0.5604607554245926, 0, 208, 0.0, 1.0, 1.0, 3.0, 10.386380014078512, 191.1337353372026, 3.9557502006744327], "isController": false}, {"data": ["03 View Product Details", 18647, 0, 0.0, 2.0634954684399633, 0, 378, 2.0, 2.0, 3.0, 13.0, 10.391612257499325, 212.95701486681966, 7.814005310814922], "isController": true}, {"data": ["01 Login", 18686, 0, 0.0, 16.977148667451534, 7, 1395, 12.0, 22.0, 32.0, 104.13000000000102, 10.381122645691828, 2230.2990427801865, 18.481236897554886], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 18665, 0, 0.0, 1.2697026520225052, 0, 604, 1.0, 1.0, 2.0, 8.0, 10.38630487936528, 10.487733637952832, 3.7122925643043874], "isController": false}, {"data": ["01.1 GET / (login page)", 18686, 0, 0.0, 1.241945841806696, 0, 596, 1.0, 1.0, 2.0, 8.0, 10.383678187107368, 10.485081294403338, 3.5491087553589638], "isController": false}, {"data": ["04.1 GET /?/cart.html", 18629, 0, 0.0, 1.2193891244833344, 0, 306, 1.0, 1.0, 2.0, 8.0, 10.393837680046778, 10.495340001140985, 3.664233791500866], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 18568, 0, 0.0, 0.8053102111159036, 0, 244, 1.0, 1.0, 1.0, 5.0, 10.389563882276974, 495.0261931799742, 3.875794338896293], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 18608, 0, 0.0, 1.2626827171109234, 0, 345, 1.0, 1.0, 2.0, 8.0, 10.387690631260986, 10.489132922581895, 3.7939416954019616], "isController": false}, {"data": ["02 Search Products (Inventory)", 18665, 0, 0.0, 5.02351995713901, 0, 734, 4.0, 6.0, 8.0, 30.0, 10.386281761210673, 1504.7734272750909, 27.507418101956393], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 18647, 0, 0.0, 1.2974204965946257, 0, 372, 1.0, 1.0, 2.0, 8.0, 10.391612257499325, 10.493092845951466, 3.8156701258005334], "isController": false}, {"data": ["05 Checkout", 18568, 0, 0.0, 4.554125376992618, 0, 616, 3.0, 5.0, 7.549999999999272, 32.0, 10.384038288065346, 526.219252777624, 15.251556235595979], "isController": true}, {"data": ["01.4 GET favicon", 18686, 0, 0.0, 1.1887509365300182, 0, 111, 1.0, 2.0, 2.0, 8.0, 10.385865529553529, 27.039763185341513, 3.6614232970398675], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 18665, 0, 0.0, 0.5972140369675849, 0, 169, 0.0, 1.0, 1.0, 3.0, 10.386339556790157, 124.19992956337448, 3.955734792136876], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 18665, 0, 0.0, 0.5542459148138225, 0, 190, 0.0, 1.0, 1.0, 2.0, 10.386351115983238, 154.70997419149643, 3.9557391945639293], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 18686, 0, 0.0, 2.3834421492026143, 1, 654, 2.0, 2.0, 4.0, 18.0, 10.385830894261948, 123.81857769252916, 3.8034048685041313], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 354341, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

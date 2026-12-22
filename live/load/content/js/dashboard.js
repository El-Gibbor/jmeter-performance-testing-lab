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

    var data = {"OkPercent": 19.539858651873242, "KoPercent": 80.46014134812675};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.18613408040004217, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.20003607503607504, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [0.19418181818181818, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.1705685618729097, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [0.20050125313283207, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.17664449371766444, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [0.18653986832479882, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [0.20389380530973453, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [0.2002514367816092, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [0.20608108108108109, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [0.2001798561151079, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [0.19236363636363638, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.13033428165007113, 500, 2000, "01 Login"], "isController": true}, {"data": [0.20042949176807445, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.20452937013446568, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [0.18653986832479882, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [0.16957976943101524, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [0.1815673289183223, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [0.09992784992784992, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [0.19440406976744187, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [0.1532168092227594, 500, 2000, "05 Checkout"], "isController": true}, {"data": [0.2059659090909091, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [0.20014347202295552, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [0.20028715003589376, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [0.20567375886524822, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 52636, 42351, 80.46014134812675, 347.0297704992802, 68, 7203, 357.0, 530.0, 673.9500000000007, 1504.0, 125.18580707458207, 721.489678862944, 45.70082470841667], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 2772, 2217, 79.97835497835497, 329.4361471861479, 73, 6653, 321.0, 474.0, 543.3999999999996, 1273.9399999999996, 6.661443889591133, 49.95814209142784, 2.471658786941936], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 2750, 2216, 80.58181818181818, 342.5934545454542, 71, 6496, 322.0, 489.9000000000001, 594.4499999999998, 1329.9799999999996, 6.6403788155012995, 35.07360133625551, 2.4620242017660994], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 2691, 2232, 82.94314381270902, 369.1371237458192, 68, 6518, 326.0, 491.0, 625.4000000000001, 1487.119999999999, 6.621131522097504, 11.271294812893368, 2.4376626795222256], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 2793, 2233, 79.9498746867168, 332.5273899033298, 72, 6369, 324.0, 488.5999999999999, 585.5999999999995, 1028.6599999999994, 6.704497990811021, 36.18095541421819, 2.485327253106201], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 2706, 2226, 82.26164079822617, 368.09571322985914, 68, 6263, 326.0, 498.0, 650.6500000000001, 1493.0099999999907, 6.631995333584954, 11.274825752349138, 2.4416623444936794], "isController": false}, {"data": ["04 Add to Cart", 2734, 2224, 81.34601316752011, 377.11119239210024, 68, 6326, 328.5, 520.0, 726.5, 1606.3500000000054, 6.629469860645343, 11.250436847267586, 2.356569364526274], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 2825, 2242, 79.36283185840708, 366.5932743362832, 73, 6525, 329.0, 493.0, 607.6999999999998, 1326.699999999999, 6.738994565865621, 249.79102314486812, 2.439290995898159], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 2784, 2226, 79.95689655172414, 340.4436063218397, 76, 6453, 326.0, 463.0, 538.0, 1303.4000000000015, 6.684097178705965, 75.76602493691642, 2.4675406231768187], "isController": false}, {"data": ["01.5 GET web manifest", 2812, 2232, 79.37411095305832, 325.2773826458033, 68, 2401, 325.0, 463.0, 535.3499999999999, 1332.0499999999984, 6.717405533498641, 10.669999876079157, 2.40094768091846], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 2780, 2223, 79.96402877697842, 331.8755395683451, 72, 6309, 322.0, 461.0, 553.0, 1328.9500000000003, 6.676689706850092, 34.540798957187526, 2.4593837211257186], "isController": false}, {"data": ["03 View Product Details", 2750, 2216, 80.58181818181818, 705.0465454545454, 140, 7060, 650.0, 990.0, 1346.649999999997, 3261.269999999842, 6.639176452410384, 46.3165641567763, 4.918851722745576], "isController": true}, {"data": ["01 Login", 2812, 2232, 79.37411095305832, 1712.6162873399762, 384, 8809, 1674.0, 2528.4000000000005, 3193.0499999999997, 4628.229999999997, 6.6862594040383865, 308.8015322690185, 11.918537517476532], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 2794, 2233, 79.92125984251969, 356.3106657122403, 68, 5743, 327.5, 503.5, 686.25, 1435.1500000000005, 6.706817958141198, 11.350065078068177, 2.4168123306192406], "isController": false}, {"data": ["01.1 GET / (login page)", 2826, 2242, 79.33474876150035, 364.65958952583037, 68, 6230, 325.0, 506.3000000000002, 667.6500000000001, 1396.0, 6.72554493335142, 11.368698259890191, 2.318473985813527], "isController": false}, {"data": ["04.1 GET /?/cart.html", 2734, 2224, 81.34601316752011, 377.11082662765233, 68, 6326, 328.5, 520.0, 726.5, 1606.3500000000054, 6.629485935984481, 11.250464127667314, 2.3565750788069835], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 2689, 2230, 82.93045741911492, 350.54704351059826, 75, 6266, 328.0, 486.0, 595.5, 1313.1999999999998, 6.61609662601216, 63.9333615372952, 2.4571359432243445], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 2718, 2224, 81.82487122884474, 369.8134657836637, 68, 6536, 325.0, 502.0, 653.0499999999997, 1561.1199999999972, 6.625390015600624, 11.254016322762284, 2.4392305037904642], "isController": false}, {"data": ["02 Search Products (Inventory)", 2772, 2217, 79.97835497835497, 2342.669191919188, 515, 9458, 2348.5, 3551.4000000000005, 4153.099999999999, 5451.129999999999, 6.6540243404786485, 263.1989411051634, 17.18450882462373], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 2752, 2217, 80.55959302325581, 362.4825581395346, 68, 6174, 321.0, 492.1000000000008, 645.3499999999999, 1712.6399999999976, 6.647792604330728, 11.264223769210236, 2.4604623017981893], "isController": false}, {"data": ["05 Checkout", 2689, 2230, 82.93045741911492, 1457.700632205277, 285, 7773, 1378.0, 2128.0, 2579.0, 6371.699999999993, 6.59537416300802, 97.36915437366633, 9.733979115057272], "isController": true}, {"data": ["01.4 GET favicon", 2816, 2236, 79.4034090909091, 329.9431818181819, 68, 7203, 325.0, 463.0, 526.0, 1320.4899999999998, 6.72455129858345, 13.252873150211098, 2.3903678444183356], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 2788, 2230, 79.98565279770445, 327.4418938307037, 70, 5590, 325.0, 469.0, 533.5499999999997, 997.1100000000001, 6.698525507494997, 26.016866107274915, 2.4880427986045537], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 2786, 2228, 79.97128499641063, 325.6241923905249, 71, 1641, 323.0, 462.0, 534.3000000000002, 1303.6500000000005, 6.690521361158473, 29.903553401395257, 2.4850855001681036], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 2820, 2240, 79.43262411347517, 326.39255319148896, 70, 6304, 322.0, 469.0, 535.0, 1049.7399999999998, 6.734778683709, 24.916446838534878, 2.444361205047741], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["429/Unknown Error", 42351, 100.0, 80.46014134812675], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 52636, 42351, "429/Unknown Error", 42351, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 2772, 2217, "429/Unknown Error", 2217, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 2750, 2216, "429/Unknown Error", 2216, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 2691, 2232, "429/Unknown Error", 2232, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 2793, 2233, "429/Unknown Error", 2233, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 2706, 2226, "429/Unknown Error", 2226, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["01.2 GET app bundle (JS)", 2825, 2242, "429/Unknown Error", 2242, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 2784, 2226, "429/Unknown Error", 2226, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["01.5 GET web manifest", 2812, 2232, "429/Unknown Error", 2232, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 2780, 2223, "429/Unknown Error", 2223, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["02.1 GET /?/inventory.html", 2794, 2233, "429/Unknown Error", 2233, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["01.1 GET / (login page)", 2826, 2242, "429/Unknown Error", 2242, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["04.1 GET /?/cart.html", 2734, 2224, "429/Unknown Error", 2224, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 2689, 2230, "429/Unknown Error", 2230, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 2718, 2224, "429/Unknown Error", 2224, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 2752, 2217, "429/Unknown Error", 2217, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["01.4 GET favicon", 2816, 2236, "429/Unknown Error", 2236, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 2788, 2230, "429/Unknown Error", 2230, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 2786, 2228, "429/Unknown Error", 2228, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 2820, 2240, "429/Unknown Error", 2240, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

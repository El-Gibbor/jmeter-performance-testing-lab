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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9849735387967935, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9980986829901688, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [0.994918888681708, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.989185811785062, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [0.9958271513353115, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [0.989868094054674, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [0.9937083294206028, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [0.9481454142830781, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [0.9970790059347181, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [0.9974155436588518, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [0.9974030792060842, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [0.9885791534588849, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.901790659036367, 500, 2000, "01 Login"], "isController": true}, {"data": [0.9940658321743162, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [0.989250784277542, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [0.9937083294206028, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [0.9919254061328463, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [0.9907100199071002, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [0.9615562975329253, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [0.9947324258810367, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [0.9590502739594348, 500, 2000, "05 Checkout"], "isController": true}, {"data": [0.9928479143595422, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [0.9968471810089021, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [0.9978208456973294, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [0.985374181046415, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 203586, 0, 0.0, 42.34541667894636, 0, 17171, 1.0, 18.0, 32.0, 88.0, 338.7922125684579, 7735.9836514703775, 124.85188327277311], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 10782, 0, 0.0, 12.729271007234246, 0, 7393, 1.0, 15.0, 42.0, 245.34000000000015, 17.994532546037764, 540.0644225950963, 6.818240847522121], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 10726, 0, 0.0, 25.812977810926736, 0, 6747, 1.0, 23.0, 69.64999999999964, 400.72999999999956, 17.951344258783205, 349.75319268260125, 6.9070601933208815], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 10403, 0, 0.0, 49.58656156877815, 0, 9627, 1.0, 50.0, 142.0, 925.0, 17.61995901153436, 17.792028923756373, 6.435414717103369], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 10784, 0, 0.0, 23.618045252225542, 0, 8167, 1.0, 31.0, 89.0, 398.8999999999978, 17.997239666690586, 350.6473912013124, 6.924719168628996], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 10462, 0, 0.0, 50.66688969604298, 0, 9635, 1.0, 37.0, 106.0, 1144.4800000000032, 17.642763549531107, 17.815056162319497, 6.443743718285775], "isController": false}, {"data": ["04 Add to Cart", 10649, 0, 0.0, 32.87144332801216, 0, 9437, 1.0, 27.0, 70.0, 509.0, 17.861935241469077, 18.03636820281155, 6.29702990446322], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 10838, 0, 0.0, 226.94768407455325, 8, 17171, 20.0, 390.2000000000007, 856.0999999999985, 4492.380000000034, 18.044897463091875, 3581.260133527121, 6.590616846871446], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 10784, 0, 0.0, 17.451038575667667, 0, 6065, 1.0, 19.0, 54.0, 305.2999999999993, 17.99750998841777, 884.0222240209348, 6.9248231791373085], "isController": false}, {"data": ["01.5 GET web manifest", 10834, 0, 0.0, 19.0371054088978, 0, 4651, 1.0, 32.0, 84.0, 311.64999999999964, 18.04403584157756, 15.207034112579528, 6.396469736809234], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 10782, 0, 0.0, 14.513355592654369, 0, 6235, 1.0, 17.0, 42.0, 290.34000000000015, 17.994412419515807, 331.13936292319914, 6.853340667589029], "isController": false}, {"data": ["03 View Product Details", 10726, 0, 0.0, 53.892783889614, 0, 11475, 2.0, 65.0, 182.0, 887.4599999999991, 17.951224084029, 367.8773802767076, 13.498479047560869], "isController": true}, {"data": ["01 Login", 10834, 0, 0.0, 402.01661436219644, 11, 22037, 30.0, 848.0, 1590.25, 8023.299999999985, 18.026682285132395, 3872.8848138325748, 32.092423638473], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 10785, 0, 0.0, 31.323968474733487, 0, 9247, 1.0, 39.0, 110.0, 513.0, 17.998848474228353, 18.174618478859486, 6.433182169499586], "isController": false}, {"data": ["01.1 GET / (login page)", 10838, 0, 0.0, 50.84757335301669, 0, 12532, 1.0, 60.0, 170.04999999999927, 826.2200000000012, 18.041172759460466, 18.217356087189568, 6.166416470518713], "isController": false}, {"data": ["04.1 GET /?/cart.html", 10649, 0, 0.0, 32.87116161141883, 0, 9437, 1.0, 27.0, 70.0, 509.0, 17.861935241469077, 18.03636820281155, 6.29702990446322], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 10403, 0, 0.0, 37.36845140824752, 0, 7506, 1.0, 47.0, 131.0, 797.9599999999991, 17.61995901153436, 839.5291017312122, 6.573070646880981], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 10549, 0, 0.0, 41.125509526969196, 0, 9676, 1.0, 27.0, 76.0, 829.5, 17.750264596559653, 17.92360702426043, 6.483006796009093], "isController": false}, {"data": ["02 Search Products (Inventory)", 10782, 0, 0.0, 136.1279910962721, 0, 15879, 7.0, 315.0, 681.8500000000004, 1933.380000000001, 17.993661665089594, 2606.9371653411736, 47.65508831613572], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 10726, 0, 0.0, 28.079526384486357, 0, 8738, 1.0, 27.0, 78.0, 416.1899999999987, 17.951224084029, 18.126529006724596, 6.591465093354398], "isController": false}, {"data": ["05 Checkout", 10403, 0, 0.0, 179.39007978467723, 0, 15935, 9.0, 277.60000000000036, 635.7999999999956, 3998.439999999988, 17.599867362337672, 891.8870284828384, 25.849805188433457], "isController": true}, {"data": ["01.4 GET favicon", 10836, 0, 0.0, 39.18032484311535, 0, 10187, 2.0, 55.0, 136.0, 581.6299999999992, 18.04706626917376, 46.98581901720434, 6.36229582340989], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 10784, 0, 0.0, 19.35738130563798, 0, 6617, 1.0, 26.0, 74.0, 319.14999999999964, 17.997329773030707, 215.21221003004004, 6.854451769025367], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 10784, 0, 0.0, 17.164224777448137, 0, 11144, 1.0, 20.0, 55.0, 259.4499999999989, 17.99738984442538, 268.0802610322464, 6.854474647779198], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 10837, 0, 0.0, 65.9303312724927, 1, 10379, 3.0, 90.0, 240.0, 1302.3600000000224, 18.04822074221372, 215.16863166107916, 6.609455838213031], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 203586, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

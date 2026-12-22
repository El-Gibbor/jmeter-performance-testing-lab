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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.99999482899486, 500, 2000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 2000, "02.7 GET image: Test.allTheThings() T-Shirt (Red)"], "isController": false}, {"data": [1.0, 500, 2000, "03.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.3 GET /?/checkout-complete.html"], "isController": false}, {"data": [1.0, 500, 2000, "02.2 GET image: Sauce Labs Backpack"], "isController": false}, {"data": [1.0, 500, 2000, "05.2 GET /?/checkout-step-two.html (overview)"], "isController": false}, {"data": [1.0, 500, 2000, "04 Add to Cart"], "isController": true}, {"data": [1.0, 500, 2000, "01.2 GET app bundle (JS)"], "isController": false}, {"data": [1.0, 500, 2000, "02.5 GET image: Sauce Labs Fleece Jacket"], "isController": false}, {"data": [1.0, 500, 2000, "01.5 GET web manifest"], "isController": false}, {"data": [1.0, 500, 2000, "02.6 GET image: Sauce Labs Onesie"], "isController": false}, {"data": [1.0, 500, 2000, "03 View Product Details"], "isController": true}, {"data": [0.9998771800540408, 500, 2000, "01 Login"], "isController": true}, {"data": [1.0, 500, 2000, "02.1 GET /?/inventory.html"], "isController": false}, {"data": [1.0, 500, 2000, "01.1 GET / (login page)"], "isController": false}, {"data": [1.0, 500, 2000, "04.1 GET /?/cart.html"], "isController": false}, {"data": [1.0, 500, 2000, "05.4 GET image: order complete (pony express)"], "isController": false}, {"data": [1.0, 500, 2000, "05.1 GET /?/checkout-step-one.html (your information)"], "isController": false}, {"data": [1.0, 500, 2000, "02 Search Products (Inventory)"], "isController": true}, {"data": [1.0, 500, 2000, "03.1 GET /?/inventory-item.html&id=4"], "isController": false}, {"data": [1.0, 500, 2000, "05 Checkout"], "isController": true}, {"data": [1.0, 500, 2000, "01.4 GET favicon"], "isController": false}, {"data": [1.0, 500, 2000, "02.3 GET image: Sauce Labs Bike Light"], "isController": false}, {"data": [1.0, 500, 2000, "02.4 GET image: Sauce Labs Bolt T-Shirt"], "isController": false}, {"data": [1.0, 500, 2000, "01.3 GET stylesheet (CSS)"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 76594, 0, 0.0, 2.0507611562263115, 0, 328, 1.0, 3.0, 10.0, 26.0, 182.24170092888687, 4157.761577422059, 67.15832450754007], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02.7 GET image: Test.allTheThings() T-Shirt (Red)", 4046, 0, 0.0, 0.749134948096884, 0, 57, 1.0, 1.0, 1.0, 5.0, 9.674426612085622, 290.35561823166734, 3.6657007084855673], "isController": false}, {"data": ["03.2 GET image: Sauce Labs Backpack", 4029, 0, 0.0, 1.0367336808140972, 0, 169, 1.0, 1.0, 2.0, 7.0, 9.666622680214493, 188.33866122359314, 3.719384117191905], "isController": false}, {"data": ["05.3 GET /?/checkout-complete.html", 3946, 0, 0.0, 1.5428281804358872, 0, 92, 1.0, 2.0, 3.0, 12.0, 9.657697522675765, 9.752010975045645, 3.527323118633531], "isController": false}, {"data": ["02.2 GET image: Sauce Labs Backpack", 4046, 0, 0.0, 0.9634206623826009, 0, 75, 1.0, 1.0, 2.0, 5.529999999999745, 9.674241554764912, 188.48710279210422, 3.7223155982200926], "isController": false}, {"data": ["05.2 GET /?/checkout-step-two.html (overview)", 3969, 0, 0.0, 1.56714537666919, 0, 164, 1.0, 2.0, 3.0, 12.0, 9.66347066872483, 9.757840499474097, 3.5294316700225457], "isController": false}, {"data": ["04 Add to Cart", 4007, 0, 0.0, 1.6069378587471934, 0, 116, 1.0, 2.0, 4.0, 14.0, 9.684873035592572, 9.779451873830782, 3.4142960603993346], "isController": true}, {"data": ["01.2 GET app bundle (JS)", 4071, 0, 0.0, 15.177352001965119, 7, 216, 11.0, 25.0, 34.399999999999636, 61.0, 9.69569659686051, 1924.2454416896198, 3.541201686743975], "isController": false}, {"data": ["02.5 GET image: Sauce Labs Fleece Jacket", 4046, 0, 0.0, 0.7941176470588234, 0, 82, 1.0, 1.0, 1.0, 5.0, 9.674334082540291, 475.1949762535268, 3.722351199727416], "isController": false}, {"data": ["01.5 GET web manifest", 4071, 0, 0.0, 1.0481454188160162, 0, 170, 1.0, 1.0, 2.0, 9.0, 9.701241787544948, 8.175948889307902, 3.4390144227332193], "isController": false}, {"data": ["02.6 GET image: Sauce Labs Onesie", 4046, 0, 0.0, 0.7402372713791362, 0, 69, 1.0, 1.0, 1.0, 5.0, 9.674380347091708, 178.03127271542593, 3.684578452505631], "isController": false}, {"data": ["03 View Product Details", 4029, 0, 0.0, 2.6120625465375924, 0, 184, 2.0, 3.0, 5.0, 19.699999999999818, 9.666553102462105, 198.09825864762428, 7.268794813374824], "isController": true}, {"data": ["01 Login", 4071, 0, 0.0, 22.67354458364042, 9, 561, 16.0, 36.80000000000018, 50.0, 99.0, 9.679052969693224, 2079.465132057197, 17.231360902100338], "isController": true}, {"data": ["02.1 GET /?/inventory.html", 4046, 0, 0.0, 1.6248146317350498, 0, 328, 1.0, 2.0, 3.0, 11.0, 9.674195291540936, 9.768669854934892, 3.4577690202187332], "isController": false}, {"data": ["01.1 GET / (login page)", 4071, 0, 0.0, 2.0400393023827097, 0, 282, 1.0, 2.0, 4.0, 20.0, 9.690942028123013, 9.785580133866402, 3.312333701018608], "isController": false}, {"data": ["04.1 GET /?/cart.html", 4007, 0, 0.0, 1.6069378587471934, 0, 116, 1.0, 2.0, 4.0, 14.0, 9.684873035592572, 9.779451873830782, 3.4142960603993346], "isController": false}, {"data": ["05.4 GET image: order complete (pony express)", 3946, 0, 0.0, 0.9731373542828193, 0, 176, 1.0, 1.0, 2.0, 6.0, 9.657744796663598, 460.1575865519697, 3.602791515942866], "isController": false}, {"data": ["05.1 GET /?/checkout-step-one.html (your information)", 3991, 0, 0.0, 1.534703081934354, 0, 121, 1.0, 2.0, 3.0, 13.0, 9.691456656775278, 9.7860997881891, 3.5396531148769084], "isController": false}, {"data": ["02 Search Products (Inventory)", 4046, 0, 0.0, 6.311665842807695, 0, 337, 5.0, 9.0, 14.0, 38.529999999999745, 9.674125897534605, 1401.5956737367567, 25.621317806751804], "isController": true}, {"data": ["03.1 GET /?/inventory-item.html&id=4", 4029, 0, 0.0, 1.5750806651774638, 0, 73, 1.0, 2.0, 3.0, 13.0, 9.666576294934945, 9.760976454065167, 3.5494459832964247], "isController": false}, {"data": ["05 Checkout", 3946, 0, 0.0, 5.614292954891032, 0, 209, 4.0, 8.0, 13.0, 31.0, 9.647119799332083, 488.8753326434966, 14.169207205269], "isController": true}, {"data": ["01.4 GET favicon", 4071, 0, 0.0, 1.6546303119626642, 0, 208, 1.0, 2.0, 3.0, 12.0, 9.701056845667171, 25.256853076707696, 3.4200014856307117], "isController": false}, {"data": ["02.3 GET image: Sauce Labs Bike Light", 4046, 0, 0.0, 0.7397429560059325, 0, 51, 1.0, 1.0, 1.0, 5.0, 9.674264686542825, 115.68493270187196, 3.684534402101271], "isController": false}, {"data": ["02.4 GET image: Sauce Labs Bolt T-Shirt", 4046, 0, 0.0, 0.7001977261492829, 0, 19, 1.0, 1.0, 1.0, 5.0, 9.67428781843136, 144.1034297798179, 3.684543212097881], "isController": false}, {"data": ["01.3 GET stylesheet (CSS)", 4071, 0, 0.0, 2.75337754851388, 1, 212, 2.0, 4.0, 6.0, 18.279999999999745, 9.700918143886229, 115.65313349664363, 3.5525823280833357], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 76594, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});

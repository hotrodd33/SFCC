'use strict';

// Creates rows based on warehouse data to be dynamically loaded into bootstrap table.
function getWarehouseRows(selectableWarehouses) {
    var rows = [];

    selectableWarehouses.forEach(w => {
        rows.push({
            name: w.description,
            country: w.countryDescription,
            warehouseid: w.warehouse
        });
    });

    return rows;
}

// Dynamically adds warehouse ID attribute to bootstrap table rows in refreshOptions.
function getRowAttributes(row, index) {
    return {
        'data-warehouse-id': row.warehouseid
    };
}

// Dynamically adds style classes to bootstrap table rows in refreshOptions.
function getRowStyle(row, index) {
    return {
        classes: "c-list-table__list-row"
    };
}

function loadWarehouseTable(selectableWarehouses) {
    var rows = getWarehouseRows(selectableWarehouses);
    $('.js-warehouse-table').bootstrapTable('removeAll');
    $('.js-warehouse-table').bootstrapTable('append', rows);
    $('.js-warehouse-table').bootstrapTable('refreshOptions', {
        rowAttributes: getRowAttributes,
        rowStyle: getRowStyle
    });
}

module.exports = {
    loadWarehouseTable: loadWarehouseTable
};

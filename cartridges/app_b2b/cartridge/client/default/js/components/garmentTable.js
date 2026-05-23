'use strict';

// Creates rows based on product data to be dynamically loaded into bootstrap table.
function getProductRows(products) {
    var rows = [];

    if (products && products.length) {
        products.forEach(product => {
            var colorSwatch = product.colorSwatch ? `<img alt="" src="${product.colorSwatch}" class="c-list-table__garment-cell__img mr-1"/>` : '';
            var colorDescription = product.color ? ` <span class="garment-color-description">${product.color}</span>` : '';

            rows.push({
                id: product.id,
                color: `${colorSwatch}${colorDescription}`,
                productName: product.productName
            });
        });
    }

    return rows;
}

// Dynamically adds style classes to bootstrap table cell in refreshOptions. This is needed for fixing the underline.
function getCellStyle(value, row, index, field) {
    var cellClass = 'c-list-table__garment-cell';
    if (field === 'color') {
        cellClass += ' c-list-table__garment-cell--swatch';
    }

    return {
        classes: [
            cellClass
        ]
    };
}

// Dynamically adds style classes to bootstrap table rows in refreshOptions.
function getRowStyle(row, index) {
    return {
        classes: "c-list-table__garment-row"
    };
}

// Dynamically adds style number attribute to bootstrap table rows in refreshOptions.
function getRowAttributes(row, index) {
    return {
        'data-product-id': row.id
    };
}

function loadGarmentTable(products) {
    // Need to define columns to add properties like cellStyle
    $('.js-garment-table').bootstrapTable({
        columns: [{
            title: 'Style Number',
            field: 'id',
            cellStyle: getCellStyle
        }, {
            title: 'Color',
            field: 'color',
            cellStyle: getCellStyle
        }, {
            title: 'Product Name',
            field: 'productName',
            cellStyle: getCellStyle
        }]
    });

    var rows = getProductRows(products);
    $('.js-garment-table').bootstrapTable('removeAll');
    $('.js-garment-table').bootstrapTable('append', rows);
    $('.js-garment-table').bootstrapTable('refreshOptions', {
        rowAttributes: getRowAttributes,
        rowStyle: getRowStyle
    });
}

module.exports = {
    loadGarmentTable: loadGarmentTable
};

'use strict';

var ArrayList = require('dw/util/ArrayList');
var CatalogMgr = require('dw/catalog/CatalogMgr');
var File = require('dw/io/File');
var FileReader = require('dw/io/FileReader');
var FileWriter = require('dw/io/FileWriter');
var HashMap = require('dw/util/HashMap');
var Pipelet = require('dw/system/Pipelet');
var ProductInventoryMgr = require('dw/catalog/ProductInventoryMgr');
var ProductMgr = require('dw/catalog/ProductMgr');
var StoreMgr = require('dw/catalog/StoreMgr');
var Site = require('dw/system/Site');
var System = require('dw/system/System');
var Logger = require('dw/system/Logger');
var XMLStreamConstants = require('dw/io/XMLStreamConstants');
var XMLStreamReader = require('dw/io/XMLStreamReader');

var productFeedFactory = require('*/cartridge/scripts/google/productFeedFactory');

var siteType = (function () {
    if (System.instanceType === System.PRODUCTION_SYSTEM) {
        return 'production';
    } else if (System.instanceType === System.DEVELOPMENT_SYSTEM) {
        return 'development';
    }
    return 'staging';
}());

var currentSite = Site.getCurrent();
var feedsExport = 'feeds/export/';
var srcFeedsExport = 'src/feeds/export/';
var baseFileName = `${siteType}-${currentSite.getID().toLowerCase()}-store-inventory`;
var xmlFileName = `${baseFileName}.xml`;
var txtFileName = `${baseFileName}.txt`;

var exportUrl = `https://${currentSite.httpsHostName}/on/demandware.servlet/webdav/Sites`;

exports.process = function (options) {
    var storeSearchResult = StoreMgr.searchStoresByCoordinates(0, 0, 'mi', 24902);
    var storeArray = storeSearchResult.keySet().toArray();
    var storeTypes = options.get('storeTypes').split(',');
    var buyOnlineOptions = options.get('buyOnlineOptions').split(',');

    var inventoryListArray = storeArray
        .filter(function (store) {
            var isStoreTypeValid = store.custom.storeType && storeTypes.includes(store.custom.storeType);
            var isBuyOnlineOptionValid = store.custom.buyOnlineOptions
                && store.custom.buyOnlineOptions.length > 0
                && buyOnlineOptions.includes(store.custom.buyOnlineOptions[0].value);
            return isStoreTypeValid && isBuyOnlineOptionValid;
        })
        .sort(function (a, b) { return a.ID.localeCompare(b.ID); })
        .map(function (store) { return ProductInventoryMgr.getInventoryList(store.custom.inventoryListId); })
        .filter(function (inventoryList) { return inventoryList !== null; });

    var inventoryListIterator = new ArrayList(inventoryListArray).iterator();

    var destDir = new File(File.IMPEX + '/' + srcFeedsExport);
    destDir.mkdirs();

    var exportFilePath = `${exportUrl}${destDir.fullPath}${xmlFileName}`;
    Logger.info('Exporting inventory xml to {0}', exportFilePath);

    return new Pipelet('ExportInventoryLists').execute({
        ExportFile : feedsExport + xmlFileName,
        InventoryLists : inventoryListIterator,
        OverwriteExportFile : true
    });
};

function isValidSiteProduct(product) {
    return product.variant
        ? product.online && product.masterProduct.online
        : product.product && !product.master && !product.productSet && product.online;
}

function getSiteProducts() {
    var productMap = new HashMap();
    var siteProductsIterator = ProductMgr.queryAllSiteProductsSorted();

    while (siteProductsIterator.hasNext()) {
        var product = siteProductsIterator.next();
        if (isValidSiteProduct(product)) {
            productMap.put(product.ID, product);
        }
    }

    siteProductsIterator.close();

    return productMap;
}

/**
 * Google Local Inventory feed. All possible file attributes:
 *
 * | Attribute                  | Requirement | Format/Example                                  |
 * |----------------------------|-------------|-------------------------------------------------|
 * | id                         | Required    | Max 50 chars, Example: A2B4                     |
 * | store_code                 | Required    | Max 64 chars, Example: A2B4 (case-sensitive)    |
 * | availability               | Required    | in_stock, limited_availability, on_display_to_order, out_of_stock |
 * | price                      | Optional    | Numeric ISO 4217, Example: 15.00 USD            |
 * | sale_price                 | Optional    | Numeric ISO 4217, Example: 15.00 USD            |
 * | sale_price_effective_date  | Optional    | ISO 8601, Example: 2016-02-24T11:07+0100/2016-02-29T23:07+0100 |
 * | quantity                   | Optional    | Numeric, Example: 5                             |
 * | pickup_method              | Optional    | buy, reserve, ship to store, not supported      |
 * | pickup_sla                 | Required if pickup | same day, next day, 2-day, ..., multi-week |
 * | local_shipping_label       | Optional    | Max 100 chars, Example: Sameday                 |
 *
 * For full attribute details, see:
 * https://support.google.com/merchants/answer/14819809?hl=en&ref_topic=15149063
 *
 * @returns {void}
 */
exports.processText = function () {
    var siteCatalog = CatalogMgr.siteCatalog;
    var locale = Site.current.defaultLocale;
    var impexPath = File.getRootDirectory(File.IMPEX).getFullPath();
    var xmlFile = new File(impexPath + '/' + srcFeedsExport + xmlFileName);
    var txtFile = new File(impexPath + '/' + srcFeedsExport + txtFileName);
    var catalogsDir = new File(File.CATALOGS + '/' + siteCatalog.ID + '/' + locale);
    var copyTxtFile = new File(catalogsDir.fullPath + '/' + txtFileName);
    var xmlFileReader = new FileReader(xmlFile);
    var xmlStreamReader = new XMLStreamReader(xmlFileReader);
    var txtFileWriter = new FileWriter(txtFile);
    var validProductMap = getSiteProducts();
    var exportTxtFilePath = `${exportUrl}${txtFile.fullPath}`;
    var headerAttributes = 'id\tstore_code\tavailability\tquantity\tpickup_method\tpickup_SLA';
    var currentStoreID = null;

    Logger.info('Writing inventory text to {0}', exportTxtFilePath);
    txtFileWriter.writeLine(headerAttributes);

    while (xmlStreamReader.hasNext()) {
        var eventType = xmlStreamReader.next();

        // Get StoreID from the header
        if (eventType === XMLStreamConstants.START_ELEMENT && xmlStreamReader.getLocalName() === 'header') {
            currentStoreID = xmlStreamReader.getAttributeValue(null, 'list-id');
        }

        // For each record, get product-id and ats
        if (eventType === XMLStreamConstants.START_ELEMENT && xmlStreamReader.getLocalName() === 'record') {
            var productID = xmlStreamReader.getAttributeValue(null, 'product-id');
            var apiProduct = validProductMap.get(productID);

            if (!apiProduct) continue;

            var primaryProduct = apiProduct.variant ? apiProduct.masterProduct : apiProduct;
            var googleProductID = productFeedFactory.getGoogleProductID(primaryProduct, apiProduct);

            var quantity = null;
            var availability = null;
            // Read until the end of the record to find ats
            while (xmlStreamReader.hasNext()) {
                var innerEvent = xmlStreamReader.next();
                if (innerEvent === XMLStreamConstants.START_ELEMENT && xmlStreamReader.getLocalName() === 'ats') {
                    xmlStreamReader.next(); // Move to CHARACTERS
                    quantity = xmlStreamReader.getText();
                    availability = quantity > 0 ? 'in_stock' : 'out_of_stock';
                    break;
                }
                if (innerEvent === XMLStreamConstants.END_ELEMENT && xmlStreamReader.getLocalName() === 'record') {
                    break;
                }
            }

            txtFileWriter.writeLine(`${googleProductID}\t${currentStoreID}\t${availability}\t${quantity}\tbuy\tsame_day`);
        }
    }

    xmlStreamReader.close();
    xmlFileReader.close();
    txtFileWriter.close();
    catalogsDir.mkdirs();

    Logger.info('Copy inventory text to {0}', `${exportUrl}${copyTxtFile.fullPath}`);
    if (copyTxtFile.exists()) {
        copyTxtFile.remove();
    }

    txtFile.copyTo(copyTxtFile);
}

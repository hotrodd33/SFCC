/**
 * Google Merchant Feed Generation
 */
var Status = require('dw/system/Status');
var CatalogMgr = require('dw/catalog/CatalogMgr');
var ProductMgr = require('dw/catalog/ProductMgr');
var io = require('dw/io');
var File = require('dw/io/File');
var Site = require('dw/system/Site');
var System = require('dw/system/System');
var Transaction = require('dw/system/Transaction');
var logger = require('dw/system/Logger').getLogger('googleMerchant', 'googleMerchant');

var csvFileWriter;
var csvStreamWriter;
var fileWriter;
var xmlWriter;
var destFile;
var destDir;
var products = [];
var productsIterator;
var jobParameters;
var lastRun;

var siteType = (function () {
    if (System.instanceType === System.PRODUCTION_SYSTEM) {
        return 'production';
    } else if (System.instanceType === System.DEVELOPMENT_SYSTEM) {
        return 'development';
    }
    return 'staging';
}());

function handleIncrementalMode(csvFile) {
    var csvFileReader = new io.FileReader(csvFile);
    var csvStreamReader = new io.CSVStreamReader(csvFileReader);

    var line;
    // eslint-disable-next-line no-cond-assign
    while ((line = csvStreamReader.readNext()) !== null) {
        var product = ProductMgr.getProduct(line[0]);

        if (product && product.isOnline()) {
            products.push(product); // Add product from CSV if it still matches criteria
        }
    }

    csvStreamReader.close();
}

function handleProductIteration(brandsToMatch, mode) {
    var allProducts = ProductMgr.queryAllSiteProducts();

    while (allProducts.hasNext()) {
        var product = allProducts.next();

        if (product.isOnline() && !product.isVariant() && brandsToMatch.indexOf(product.brand) !== -1) {
            if (!(mode === 'sinceLastRun' && product.lastModified.getTime() < lastRun)) {
                products.push(product); // Add matching product to the array
            }
        }
    }

    allProducts.close();

    var index = 0;
    productsIterator = {
        next: function () {
            if (index < products.length) {
                return { value: products[index++], done: false };
            }
            return { done: true };
        }
    };
}

exports.beforeStep = function (parameters) {
    jobParameters = parameters;
    var xmlFeed = require('./xmlFeed');

    Transaction.wrap(function () {
        lastRun = parseInt(Site.current.getCustomPreferenceValue('GoogleMerchantFeedLastRun'), 10);
        Site.current.setCustomPreferenceValue('GoogleMerchantFeedLastRun', new Date().getTime().toString());
    });

    var siteCatalog = CatalogMgr.siteCatalog;
    var locale = Site.current.defaultLocale;
    destDir = new File(File.CATALOGS + '/' + siteCatalog.ID + '/' + locale);
    destDir.mkdirs();

    if (!request.setLocale(locale)) {
        return new Status(Status.ERROR, 'ERROR', 'Cannot set locale for current site: ' + locale);
    }

    var exportFileName = 'temp_google_merchant_feed.xml';
    destFile = new io.File(destDir, exportFileName);
    fileWriter = new io.FileWriter(destFile);
    xmlWriter = new io.XMLIndentingStreamWriter(fileWriter);

    var brand = parameters.feedBrand || 'redwing';
    var iteration;
    if (parameters.mode === 'daily') {
        iteration = '1';
    } else if (parameters.mode === 'incremental') {
        iteration = '2';
    } else {
        iteration = '3';
    }
    var csvFile = new File(destDir, 'google_merchant_feed_' + brand + '_' + iteration + '_' + siteType + '_incremental.csv');
    csvFileWriter = new io.FileWriter(csvFile);
    csvStreamWriter = new io.CSVStreamWriter(csvFileWriter);

    xmlFeed.startDocument(xmlWriter, jobParameters);

    var brandsToMatch = parameters.brandToMatch.split(',').map(function (brandName) {
        return brandName.trim();
    });

    if (parameters.mode === 'incremental') {
        handleIncrementalMode(csvFile);
    } else {
        handleProductIteration(brandsToMatch, parameters.mode);
    }

    return new Status(Status.OK);
};

exports.getTotalCount = function () {
    return products.length;
};

exports.read = function () {
    if (productsIterator) {
        var result = productsIterator.next();
        if (!result.done) {
            return result.value;
        }
    }
    return undefined;
};

exports.process = function (product) {
    var productFeedFactory = require('./productFeedFactory');
    var xmlFeed = require('./xmlFeed');

    if (product.isOnline() && !product.isVariant() && !product.productSet) {
        var pvm = product.variationModel;
        var variants = pvm.variants.iterator();

        if (!product.master && empty(variants)) {
            var g = productFeedFactory.getObject(product, product);
            csvStreamWriter.writeNext([product.ID, productFeedFactory.serializeValues(g)]);
            xmlFeed.writeProduct(xmlWriter, g);
        }

        if (product.master && !empty(variants)) {
            while (variants.hasNext()) {
                var variant = variants.next();
                // eslint-disable-next-line no-continue
                if (!variant.isOnline()) continue;

                var o = productFeedFactory.getObject(product, variant);
                csvStreamWriter.writeNext([variant.ID, productFeedFactory.serializeValues(o)]);
                xmlFeed.writeProduct(xmlWriter, o);
            }
        }
    }
    return undefined;
};

exports.write = function (chunk) {};

exports.afterChunk = function () {
    fileWriter.flush();
    csvFileWriter.flush();
};

exports.afterStep = function () {
    var xmlFeed = require('./xmlFeed');

    try {
        xmlFeed.endDocument(xmlWriter);
    } catch (e) {
        logger.error('Error closing XML document: {0}', e.message);
    } finally {
        if (xmlWriter) xmlWriter.close();
        if (fileWriter) fileWriter.close();
        if (csvStreamWriter) csvStreamWriter.close();

        var brand = jobParameters.feedBrand || 'redwing';
        var iteration;
        if (jobParameters.mode === 'daily') {
            iteration = '1';
        } else if (jobParameters.mode === 'incremental') {
            iteration = '2';
        } else {
            iteration = '3';
        }
        var exportFileName = 'google_merchant_feed_' + brand + '_' + iteration + '_' + siteType + '.xml';
        var finalFile = new io.File(destDir, exportFileName);
        destFile.renameTo(finalFile);
        logger.info('Feed generated: {0}', finalFile.fullPath);
    }
};

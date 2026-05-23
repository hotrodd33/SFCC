var File = require('dw/io/File');
var Logger = require('dw/system/Logger');
var Pipeline = require('dw/system/Pipeline');
var Status = require('dw/system/Status');
var System = require('dw/system/System');
var log = Logger.getLogger('int_batch', 'int_batch');

var ZIP_FILENAME = /\.zip$/;
var GZ_FILENAME = /\.gz$/;

function extractCompressedFiles(files, dir) {
    files.toArray().forEach(function (file) {
        try {
            if (ZIP_FILENAME.test(file.name)) {
                file.unzip(dir);
                file.remove();
            } else if (GZ_FILENAME.test(file.name)) {
                file.gunzip(dir);
                file.remove();
            }
        } catch (e) {
            log.error('Invalid GZIP/Zip file (possibly zero bytes?): ' + file.name + ' - Deleting.');
            if (file.isFile()) {
                file.remove();
            }
        }
    });
}

function archiveFile(params, file, invalidFile) {
    var fileName = invalidFile ? 'INVALID_' + file.getName() : file.getName();
    var archiveDir = new File(File.IMPEX + '/archive/');
    var archiveDirFile = new File(archiveDir.fullPath + '/' + fileName);
    if (!archiveDir.exists()) {
        archiveDir.mkdir();
    }
    file.renameTo(archiveDirFile);
    if (invalidFile) {
        log.error('Archiving invalid file to: ' + archiveDirFile.fullPath);
    }
}

// Utility: Import and validate files
function validateAndImportFile(file, normalizedPath, schema, importPipeline, params, extra) {
    if (!empty(schema)) {
        var validationResult = Pipeline.execute('BatchJobs-Validate', { File: normalizedPath, Schema: schema });

        if (validationResult.Status.error) {
            log.error(validationResult.Status.code + ' ' + validationResult.Status.message + ' ' + validationResult.File);
            if (params.archiveFailedImports) {
                archiveFile(params, file, true);
            }

            return validationResult.Status;
        }
    }

    var importObject = { ImportFile: normalizedPath, ImportMode: params.importMode };
    if (extra) {
        Object.assign(importObject, extra);
    }

    var importResult = Pipeline.execute(importPipeline, importObject);
    if (importResult.Status.error) {
        log.error(importResult.Status.message);
        return importResult.Status;
    }

    log.info('Successfully imported: ' + file.fullPath);
    archiveFile(params, file, false);

    return null; // No error
}

// Main function: Import files from directory
function importFilesFromDir(schema, importPipeline, params, extra) {
    var dir = new File(File.IMPEX + '/src/' + params.directory);

    if (!dir.isDirectory()) {
        log.error('Path not found or is not a directory: ' + dir.fullPath);
        return new Status(Status.ERROR);
    }

    // Retrieve and process files
    var files = dir.listFiles(function (f) { return f.getName().startsWith(params.prefix); });

    // Unzip Compressed files
    extractCompressedFiles(files, dir);

    // Refresh file list after extraction
    files = dir.listFiles(function (f) { return f.getName().startsWith(params.prefix); });

    if (empty(files)) {
        return new Status(255, 'NO_FILES_FOUND');
    }

    // Sort files
    if (params.sortByFileName) {
        files.sort((lhs, rhs) => { return lhs.getName().localeCompare(rhs.getName()) });
    } else {
        files.sort((lhs, rhs) => { return lhs.lastModified() - rhs.lastModified() });
    }

    // Validate and import files
    var exportStatus = null;
    files.toArray().forEach(function (file) {
        var normalizedPath = params.directory + File.SEPARATOR + file.getName();
        var status = validateAndImportFile(file, normalizedPath, schema, importPipeline, params, extra);
        if (status && status.error) {
            exportStatus = status;
        }
    });

    return exportStatus ? new Status(Status.ERROR) : new Status(Status.OK);
}

exports.importCatalog = function (params) {
    var CatalogConfiguration = require('*/cartridge/scripts/CatalogConfiguration');
    var customAttributesExclusions = CatalogConfiguration.CUSTOM_ATTRIBUTES_EXCLUSIONS;

    if (params.replaceCustomAttributesExclusions) {
        customAttributesExclusions = customAttributesExclusions.concat(params.replaceCustomAttributesExclusions.split(','));
    }

    return importFilesFromDir('catalog.xsd', 'BatchJobs-ImportCatalog', params, {
        ImportConfiguration: {
            replaceCustomAttributes: params.replaceCustomAttributes,
            replaceCustomAttributesExclusions: customAttributesExclusions.join(',')
        }
    });
};

exports.importInventoryLists = function(params) {
    return importFilesFromDir('inventory.xsd', 'BatchJobs-ImportInventoryLists', params, null);
};

exports.importPriceBooks = function(params) {
    return importFilesFromDir('pricebook.xsd', 'BatchJobs-ImportPriceBooks', params, null);
};

exports.importCustomObjects = function(params) {
    return importFilesFromDir('customobject.xsd', 'BatchJobs-ImportCustomObjects', params, null);
};

exports.importGiftCertificates = function(params) {
    return importFilesFromDir('giftcertificate.xsd', 'BatchJobs-ImportGiftCertificates', params, null);
};

exports.importContent = function(params) {
    return importFilesFromDir('library.xsd', 'BatchJobs-ImportContent', params, null);
};

exports.importTax = function(params) {
    return importFilesFromDir('tax.xsd', 'BatchJobs-ImportTax', params, null);
};

exports.importShipping = function(params) {
    return importFilesFromDir('shipping.xsd', 'BatchJobs-ImportShipping', params, null);
};

exports.importCoupons = function(params) {
    return importFilesFromDir('coupon.xsd', 'BatchJobs-ImportCoupons', params, null);
};

exports.importPromotions = function(params) {
    return importFilesFromDir('promotion.xsd', 'BatchJobs-ImportPromotions', params, null);
};

exports.importCustomers = function(params) {
    return importFilesFromDir('customer.xsd', 'BatchJobs-ImportCustomers', params, null);
};

exports.importSourceCodes = function(params) {
    return importFilesFromDir('sourcecode.xsd', 'BatchJobs-ImportSourceCodes', params, null);
};

exports.importSlots = function(params) {
    return importFilesFromDir('slot.xsd', 'BatchJobs-ImportSlots', params, null);
};

exports.importKeyValueMappings = function(params) {
    return importFilesFromDir(null, 'BatchJobs-ImportKeyValueMappings', params, {
        MappingName: params.mappingName
    });
};

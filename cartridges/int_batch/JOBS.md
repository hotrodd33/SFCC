# int_batch Job Reference

This document describes the pipelines and scripts available in this cartridge and the arguments they support.

## Pipelines

### BatchJobs-ExportOrders

Exports orders that are paid and ready to export, respecting the `exportAfter` attribute.

* `prefix` - Export Filename Prefix
* `directory` - Export Directory


### BatchJobs-ImportCatalogs

Import a catalog.xsd feed.

* `prefix` - Import prefix 
* `directory` - Directory to search for files starting with the prefix
* `importMode` - mode (MERGE, REPLACE, DELETE, UPDATE) to import with (default: MERGE)

### BatchJobs-ImportInventoryLists

* `prefix` - Import prefix 
* `directory` - Directory to search for files starting with the prefix
* `importMode` - mode (MERGE, REPLACE, DELETE, UPDATE) to import with (default: MERGE)

### BatchJobs-ImportPriceBooks

* `prefix` - Import prefix 
* `directory` - Directory to search for files starting with the prefix
* `importMode` - mode (MERGE, REPLACE, DELETE, UPDATE) to import with (default: MERGE)

### BatchJobs-ImportCustomObjects

* `prefix` - Import prefix 
* `directory` - Directory to search for files starting with the prefix
* `importMode` - mode (MERGE, REPLACE, DELETE, UPDATE) to import with (default: MERGE)

### BatchJobs-ImportGiftCertificates

* `prefix` - Import prefix 
* `directory` - Directory to search for files starting with the prefix
* `importMode` - mode (MERGE, REPLACE, DELETE, UPDATE) to import with (default: MERGE)

### BatchJobs-ImportContent

library.xsd import

* `prefix` - Import prefix 
* `directory` - Directory to search for files starting with the prefix
* `importMode` - mode (MERGE, REPLACE, DELETE, UPDATE) to import with (default: MERGE)

### BatchJobs-PurgeAnonymousProductLists

Removes product lists created by anonymous customers that have not been modified in X days

* `maxAgeDays` - Maximum age of a product list since it's last modification time

## Scripts

### Cleanup.js

Removes files who's last modified time is older than X number of days

Path: `int_batch/cartridge/scripts/batch/jobs/Cleanup.js`

* `maxAgeDays` - Maximum age of the file
* `regexp` - Regular expression to match file names against
* `directory` - Directory to search for files

### DownloadFilesFromS3.js

Downloads files from AWS S3 using the `batch.s3` service. Files are deleted from bucket after download.

* `directory` - Directory to save files
* `prefix` - Prefix of files on bucket to query

### UploadFilesToS3.js

Uploads files to AWS S3 using the `batch.s3` service. Files are deleted from folder after upload.

* `directory` - Directory to find files
* `prefix` - Prefix of files in directory to query

### DownloadFilesFromFTP.js

Downloads files from an FTP site using the given service name.

* `servicename` - Name of the service for the (S)FTP server as configured in business manager
* `directory` - Directory to save files
* `prefix` - Prefix of files on bucket to query
* `remotepath` - Remote path Prepended to prefix

### UploadFilesToFTP.js

Uploads matching files from the instance to an (S)FTP server.

**NOTE** This requires configuring an (S)FTP service in service framework first and providing a stub service implementation. An example stub has been provided in the `int_batch/cartridge/scripts/batch/services/FTPService.js` file. Integrators can modify or copy that file.

* `servicename` - Name of the service for the (S)FTP server as configured in business manager
* `directory` - Directory to find files
* `prefix` - Prefix of files in the directory to query




/**
 * Batch Job Component for uploading files in directory to an FTP site
 */

var File = require('dw/io/File');
var ftpService = require('*/cartridge/scripts/batch/services/FTPService');
var Logger = require('dw/system/Logger');

/**
 * Download files using an (S)FTP Service
 * @param {Object} params - Parameter object
 * @param {string} params.servicename - Service
 * @param {string} params.directory - Directory in commerce cloud
 * @param {string} params.prefix - File name prefix import from remote sftp
 * @param {string} params.remotePathProd - sftp folder for production settings
 * @param {string} params.remotePathStg - sftp folder for staging settings
 * @param {string} params.remotePathDev - sftp folder for development settings
 * @returns {dw.system.Status} Commerce Cloud System Status
 */
exports.uploadFiles = function(params) {
    var log = Logger.getLogger('int_batch', 'int_batch');
    var svc = ftpService.get(params.servicename);

    var dir = new File(File.IMPEX + '/src/' + params.directory);
    var prefix = params.prefix;

    var filesInDir = dir.listFiles(function(f) {
        return f.getName().substr(0, prefix.length) === prefix;
    });

    if (empty(filesInDir) || filesInDir.size() === 0) {
        log.info('No files found for upload');
        return new dw.system.Status(255, 'NO_FILES_FOUND');
    }

    var baseDir = svc.configuration.credential.custom.ftpBaseDir;
    var remotePath = null;
    if (!empty(params.remotepath)) {
        remotePath = params.remotepath;
    }
    if (!empty(baseDir)) {
        remotePath = baseDir + '/' + remotePath;
    }

    for (var i = 0; i < filesInDir.size(); i++) {
        var file = filesInDir[i];

        var fileDest = !empty(remotePath) ? remotePath + '/' + file.getName() : file.getName()
        svc.setOperation('putBinary', [fileDest, file]);
        var resp = svc.call();

        if (!resp.OK || !resp.object) {
            log.error('Cannot upload file ' + file.fullPath);
            return new dw.system.Status(dw.system.Status.ERROR);
        }

        log.info('Uploaded ' + file.fullPath + ' to ' + fileDest);
        file.remove();
    }
};

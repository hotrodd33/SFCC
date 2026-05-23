'use strict';

var File = require('dw/io/File');
var Logger = require('dw/system/Logger');
var System = require('dw/system/System');

var ftpService = require('*/cartridge/scripts/batch/services/FTPService');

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
exports.downloadFiles = function(params) {
    var log = Logger.getLogger('int_batch', 'int_batch');
    var svc = ftpService.get(params.servicename);
    var baseDir = svc.configuration.credential.custom.ftpBaseDir;
    var ftpDirectory = baseDir ? [baseDir] : [];
    var prefix = params.prefix;

    svc.setThrowOnError();

    var directory = new File(File.IMPEX + File.SEPARATOR + 'src' + File.SEPARATOR + params.directory);

    if (!directory.exists()) {
        directory.mkdir();
    }

    if (!directory.isDirectory()) {
        log.error(directory.fullPath + ' dest path not found or is not a directory');
        return new dw.system.Status(dw.system.Status.ERROR);
    }

    switch (System.getInstanceType()) {
        case System.PRODUCTION_SYSTEM:
            ftpDirectory.push(params.remotePathProd);
            break;
        case System.STAGING_SYSTEM:
            ftpDirectory.push(params.remotePathStg);
            break;
        case System.DEVELOPMENT_SYSTEM:
            ftpDirectory.push(params.remotePathDev);
            break;
        default:
            break;
    }

    var remotePath = ftpDirectory.join('/');

    svc.setOperation('list', [remotePath]);

    var resp = svc.call();

    if (!resp.OK || !resp.object) {
        log.error('Cannot list directory on server: ' + remotePath);
        return new dw.system.Status(dw.system.Status.ERROR);
    }

    var files = resp.object;
    var foundFiles = 0;
    for (var i = 0; i < files.length; i++) {
        if (files[i].directory) {
            continue;
        }

        var filename = files[i].name;

        if (filename.length < prefix.length || filename.substr(0, prefix.length) !== prefix) {
            continue;
        }

        foundFiles += 1;

        var file = new File(File.IMPEX + '/src/' + params.directory + '/' + filename);

        var remoteFilename = filename;

        if (!empty(remotePath)) {
            remoteFilename = remotePath + '/' + remoteFilename;
        }

        svc.setOperation('getBinary', [remoteFilename, file]);
        resp = svc.call();

        if (!resp.OK) {
            log.error('Cannot download file' + remoteFilename + ' to ' + file.fullPath);
            return new dw.system.Status(dw.system.Status.ERROR);
        }

        log.info('Downloaded ' +  remoteFilename + ' to ' + file.fullPath);

        svc.setOperation('del', [remoteFilename]);
        resp = svc.call();

        if (!resp.OK) {
            log.error('Cannot delete file on server: ' + remoteFilename);
            return new dw.system.Status(dw.system.Status.ERROR);
        }
    }

    if (foundFiles === 0) {
        return new dw.system.Status(255, 'NO_FILES_FOUND');
    }
};

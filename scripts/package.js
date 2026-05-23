/**
 * Example command using b2c-tools
 *
 * Simply uses ocapi to list the sites on the current instance
 */
const {findCartridges, logger} = require('@SalesforceCommerceCloud/b2c-tools');
const archiver = require('archiver');
const fs = require('fs');

async function packageCodeVersion(codeVersion, excludeCartridges) {
    const output = fs.createWriteStream(`./${codeVersion}.zip`);
    var cartridges = findCartridges();
    if (!excludeCartridges) {
        excludeCartridges = [];
    } else {
        excludeCartridges = excludeCartridges[0].split(',');
    }
    cartridges = cartridges.filter((c) => !excludeCartridges.includes(c.dest));
    logger.info('Packaging Cartridges...')
    cartridges.forEach(c => logger.info(`\t${c.dest}`));
    var archive = archiver('zip', {
        zlib: { level: 9 } // Sets the compression level.
    });
    archive.pipe(output);
    output.on('close', function () {
        // eslint-disable-next-line no-console
        console.log(`Cartridges written to ./${codeVersion}.zip; ` + archive.pointer() + ' total bytes');
    });
    cartridges.forEach(c => {
        archive.directory(c.src, `${codeVersion}/${c.dest}`);
    });

    archive.finalize();
}

module.exports = {
    command: 'package',
    desc: 'package cartridges to zip file',
    builder: (yargs) => yargs,
    handler: async (argv) => await packageCodeVersion(argv['code-version'], argv['exclude-cartridges'])
};

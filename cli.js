#!/usr/bin/env node

// Use b2c-tools to implement this projects CLI
const {cli, commands, logger} = require('@SalesforceCommerceCloud/b2c-tools');
require('dotenv').config({ override: true })

// extend b2c-tools cli
cli
    .epilogue('Devops CLI')
    .command(require('./scripts/package.js'))
    .command(commands)
    .fail(function (msg, err, yargs) {
        if (err) {
            logger.error(err.message);
            logger.debug(err.stack);
        } else {
            // eslint-disable-next-line no-console
            console.error(yargs.help());
            // eslint-disable-next-line no-console
            console.error();
            // eslint-disable-next-line no-console
            console.error(msg);
        }
        process.exit(1);
    })
    .demandCommand()
    .help()
    .parse()

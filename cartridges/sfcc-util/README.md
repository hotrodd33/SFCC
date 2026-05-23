# Pixel SFCC Utility Libraries

This repository contains a cartridge (`lib_util`) with a number of utility functions.

See the `docs/` folder

See the `test/` folder for examples in the form of unit tests.


## Building

```sh
# build docs
$ npm run doc
```

## Testing

```sh
$ npm run test
```

## Reference

See the documentation for reference. This section contains only a high level overview of some of the modules.

### Cleaner

```js
var Cleaner = require('*/cartridge/scripts/util/Cleaner');

Cleaner.CleanFormValues(session.forms.billing);
```

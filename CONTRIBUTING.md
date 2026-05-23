# Red Wing Shoe Company Development

## Environment Setup

* Install latest stable version of [Yarn](https://yarnpkg.com/lang/en/docs/install/#mac-stable_)
* Install [NVM](https://github.com/creationix/nvm).
    * Once installed `$ nvm install` command will install version defined in .nvmrc file in project root.
    * Add .nvmrc file to your home(~) directory to set default version. e.g. "lts/*" for latest LTS version. Then place command `$ nvm use` at the end of your .bash_profile file. This will automatically find the nearest .nvmrc file and set your node version for that bash terminal session.
* Install [editorconfig](https://editorconfig.org/#download) for your editor of choice. Recommended VS Code or VIM.
    * *Note: Highy recommend using [Prophet Debugger](https://marketplace.visualstudio.com/items?itemName=SqrTT.prophet) extension if using [VS Code](https://code.visualstudio.com/)*
* Make sure your editor supports eslint highlighting or has a plugin available.
* Read documentation for [b2c-tools]('https://github.com/SalesforceCommerceCloud/b2c-tools/blob/main/README.md).

## Development Workflow

1. Begin new task by moving it to "Active" along with the parent story or bug.
2. Create new branch from the current integration branch, using one of the following paths. The name of the branch should include your TFS story or bug number, and a brief description. Example: feature/tfs-12345-brief-title.
    * /feature
    * /bugfix
    * /integration
    * /release
    * /hotfix
3. "Commit early and often"
    * Every git commit should be small "atomic" changes (With some exceptions, i.e. adding link cartridge code). Commits should be as minimal as possible but also only be related changes.
    * All commit messages should include the TFS ticket ID. Commit messages should follow the format of "TFS-12345 - Short and descriptive commit message."

## Development
1. Test your work. If working on client-side task be sure to test in all supported browsers.
2. Coding standards
    * [SCSS/CSS]('https://github.com/PixelMEDIA/idiomatic-css')
    * [JS]('https://github.com/PixelMEDIA/idiomatic.js')
3. Front-end styling approach
    * Leverage [bootstrap](https://getbootstrap.com/docs/4.3/getting-started/introduction/) SCSS as much as possible.
    * Use [BEMit-style](https://csswizardry.com/2015/08/bemit-taking-the-bem-naming-convention-a-step-further/) class naming conventions for new patterns and components.
    * Do not target elements in selectors, especially 'span' and 'div'.
    * Apply new classes to elements as necessary and avoid removing existing classes or IDs.
    * Avoid using !important. If you find yourself needing to use it then review your selector specificity.

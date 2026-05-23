# Red Wing Shoes SFCC Website

## Attitude Requirements

- Critical thinking
- Positive attitude

## Development Requirements

- nodejs >= 18.9.1
- npm (<https://www.npmjs.com/get-npm>)
- [b2c-tools](https://github.com/SalesforceCommerceCloud/b2c-tools/blob/main/README.md)

### Node Options

--openssl-legacy-provider Was added to package.json as a quality of life improvement.
warnings and deprecation errors were not added due to the fact that it does not prevent
the scripts from running. This can be removed when dependencies are updated to more
current versions.

#### Git Bash

`export NODE_OPTIONS='--openssl-legacy-provider --no-warnings --no-deprecation'`

#### Command Prompt

`set NODE_OPTIONS=--openssl-legacy-provider --no-warnings --no-deprecation`

#### Powershell

`$env:NODE_OPTIONS='--no-warnings --no-deprecation --openssl-legacy-provider'`

#### To confirm options have been set

`$env:node_options`

## Initial Development Setup

### Example

```json
{
    "defaultProject": "rws",
    "projects": {
        "rws": {
            "defaultEnvironment": "dev0n",
            "environments": {
            "dev0n": {
                "username": "yourUsername",
                "password": "yourPwd",
                "codeVersion": "yourUsernameVersion",
                "server": "dev0n-na01-redwing.demandware.net"
            }
        }
    }
}
```

#### or with Account Manager login

```json
{
    "accountManager": {
        "username": "first.last@redwingshoes.com"
    },
    "defaultProject": "rws",
    "projects": {
        "rws": {
        "defaultEnvironment": "dev0n",
        "environments": {
            "dev0n": {
                "useAccountManager": true,
                "server": "dev0n-na01-redwing.demandware.net",
                "codeVersion": "yourUsernameVersion"
            }
        }
    }
}
```

- Or a `dw.json` file in the project root. If using [Prophet debugger](https://marketplace.visualstudio.com/items?itemName=SqrTT.prophet) VSCode extension or similar plugin, this is mandatory.

```json
{
    "hostname": "dev0n-na01-redwing.demandware.net",
    "username": "yourUsername",
    "password": "yourPwd",
    "code-version": "yourUsernameVersion",
    "useAccountManager": true
}
```

### Editor config

Install [editor config plugin](https://editorconfig.org/#download) for your IDE of choice.

### Clone Repository

```sh
git clone https://tfsweb.redwingshoes.com/tfs/DefaultCollection/RWSC%20Projects/_git/WD.SFCC
```

### Apply Migrations

**Note:** Only run this command from the `develop` or an integration branch

```sh
dwre migrate apply
```

### Install Dependencies

```sh
npm install
```

### Build and Deploy to sandbox

```sh
npm run build && dwre sync -d
```

Tip: run the following commend everytime you switch to a new branch to always be sure you're fully in sync and up to date.

```sh
npm install && dwre sync -d && npm run start
```

### Watch and Upload for Development

Run this command while developing. This will watch for changes, build scss and js, then upload them to your sandbox.

```sh
npm run start
```

### Linting

Use this command to lint your code. Also recommend making sure you have an up to date eslint plugin installed in your IDE if it doesn't already have that built in.

```sh
npm run lint
```

Tip: to automatically lint your code when you push, create a git hook `pre-push` file in `.git/hooks` directory with the following:

```bash
#!/bin/sh

# Uncomment if using non command-line git push. i.e. VS-Code
# source ~/.bash_profile

# https://github.com/yarnpkg/yarn/issues/2998
# https://github.com/typicode/husky/issues/627
# Uncomment if using Windows and run into `stdin is not a tty` errors
# if [ -t 1 ]; then
#   exec < /dev/tty
# fi

    npm run lint
x=$?
echo exit code = $x
exit $x
```

This file must be executable. Set permissions:

```sh
chmod 775 .git/hooks/pre-push
```

## Adding New Tasks

See example in `scripts/compilesvgs.js` and the `tasks` attribute of package.json

Each task will be called once with a null first argument and called for each file change (if the `task.src` attribute is present an a valid file glob).

## Adding New Subtrees (plugins/etc)

It is recommended to use git subtrees to handle project dependencies wherever possible and where another dependency tool isn't appropriate (i.e. npm).

See [https://www.atlassian.com/blog/git/alternatives-to-git-submodule-git-subtree](https://www.atlassian.com/blog/git/alternatives-to-git-submodule-git-subtree) and [https://git-scm.com/book/en/v1/Git-Tools-Subtree-Merging](https://git-scm.com/book/en/v1/Git-Tools-Subtree-Merging) to learn about git subtrees

Example of adding a plugin for git subtrees:

**Note: Omit the `--squash` if you want to bring in full history of the subtree; which is recommended where this knowledge would be useful (i.e. SFRA)**

```sh
git subtree add --prefix=dependencies/sfra-webpack-builder https://github.com/SalesforceCommerceCloud/sfra-webpack-builder.git develop --squash
```

### Updating a subtree from upstream

```sh
git subtree pull --prefix plugin_productcompare plugin_productcompare master --squash
```

### Listing Subtrees

```sh
 git log | grep git-subtree-dir | tr -d ' ' | cut -d ":" -f2 | sort | uniq | xargs -I {} bash -c 'if [ -d $(git rev-parse --show-toplevel)/{} ] ; then echo {}; fi'
```

## Contributing

see [CONTRIBUTING.md](./CONTRIBUTING.md)

## Add b2c-tools to global

npm install -g ./dependencies/b2c-tools

## Add alias 

navigate to cd ~
touch .bashrc
open with IDE
add:
alias letsgo='npm run start'
alias syncd='b2c-tools code deploy'
alias b2c-tools='npx b2c-tools'

## Vaildate b2c-tools is working

b2c-tools --help

## Run migrations

b2c-tools import migrate

## Create new migration

b2c-tools export site

### Sample commands

b2c-tools tail
b2c-tools import migrate [option]
b2c-tools export site -o migrations
b2c-tools code deploy [options]
b2c-tools

## MCP / local dev server

This repository includes a local MCP server configuration used for editor integration and local tooling. The MCP server requires a `dw.json` file in the project root with your instance credentials (do NOT commit real credentials).

Example `dw.json` (project root):

```json
{
    "hostname": "dev0n-na01-redwing.demandware.net",
    "username": "yourUsername",
    "password": "yourPwd",
    "code-version": "yourUsernameVersion",
    "useAccountManager": true
}
```

To run the MCP server from the project root (uses `npx` to run the tool):

```bash
npx sfcc-dev-mcp --dw-json dw.json
```

You can also use the VS Code MCP server entry in `.vscode/mcp.json` (server id `sfcc-dev`) which runs the same command. Ensure `dw.json` exists before starting the MCP server from the editor.

Notes:

- `npx` will fetch `sfcc-dev-mcp` if it's not installed globally.
- Keep `dw.json` out of source control; use environment-specific credentials per developer.

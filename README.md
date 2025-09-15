# Configuration Service UI

This is Angular Components-based solution that can be taken as Front-end app to help users better identify the Configuration Profile Management process, update Config Profile page to new design system.

## Technology stack

- **UI**: `Angular`, `CNH Design System`, `PrimeNG`
- **Lang**: `Typescript`
- **Lint**: `ESlint`, `Airbnb`
- **Tools**: `AG Grid`

##  Install

1. Install Node.js and NPM
2. Get the solution files from the [repository](https://dev.azure.com/cnhi/Device%20management%20platform/_git/configuration-ui)
3. Project setup
```
npm install
```
4. CNH Design System setup 

**Note**: You can use external links or continue reading instructions below.

### External links with documentation:

1. Open [Connect to feed](https://dev.azure.com/cnhi/Device%20management%20platform/_packaging?_a=connect&feed=) and select `NPM` section
2. [Set up your project and connect to Azure Artifacts](https://docs.microsoft.com/en-us/azure/devops/artifacts/npm/npmrc?view=azure-devops&tabs=windows#set-up-authentication-on-your-dev-box)

Add a `.npmrc` to your project, in the same directory as your `package.json`
```
registry=https://pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/registry/

always-auth=true
```

### For Windows

Run this command in `Command Prompt`:

```sh
npm install -g vsts-npm-auth --registry https://registry.npmjs.com --always-auth false
```

Then, run `vsts-npm-auth` to get an Azure Artifacts token added to your user-level `.npmrc` file

```sh
vsts-npm-auth -config .npmrc
```

**Note**: You don't need to do this every time. npm will give you a 401 Unauthorized error when you need to run it again.

### Mac/Linux

#### Step 1

Copy the code below to your user `.npmrc`.

```text
; begin auth token
//pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/registry/:username=cnhi
//pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/registry/:_password=[BASE64_ENCODED_PERSONAL_ACCESS_TOKEN]
//pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/registry/:email=npm requires email to be set but doesn't use the value
//pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/:username=cnhi
//pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/:_password=[BASE64_ENCODED_PERSONAL_ACCESS_TOKEN]
//pkgs.dev.azure.com/cnhi/_packaging/cnh-design-system/npm/:email=npm requires email to be set but doesn't use the value
; end auth token
```

#### Step 2

Generate a [Personal Access Token](https://dev.azure.com/cnhi/_usersSettings/tokens) (if you don't have access, contact your DevOps) with Packaging read & write scopes.

#### Step 3

Base64 encode the personal access token from Step 2.

One safe and secure method of Base64 encoding a string is to:

1. From a command/shell prompt run:

```sh
node -e "require('readline') .createInterface({input:process.stdin,output:process.stdout,historySize:0}) .question('PAT> ',p => { b64=Buffer.from(p.trim()).toString('base64');console.log(b64);process.exit(); })"
```

2. Paste your personal access token value and press Enter/Return.
3. Copy the Base64 encoded value

#### Step 4

Replace both `[BASE64_ENCODED_PERSONAL_ACCESS_TOKEN]` values in your user `.npmrc` file with your personal access token from Step 3.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

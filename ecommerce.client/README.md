# EcommerceClient

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## E-commerce API setup

Start the API on `http://localhost:5003` and Angular on `http://localhost:4200`.
The API requires a `Jwt:SigningKey` configuration value containing at least 32
UTF-8 bytes. Supply it with the `Jwt__SigningKey` environment variable; do not
commit the signing key. The API uses `ecommerce-api` and `ecommerce-client` as
the default JWT issuer and audience.

Apply the `Day4ShoppingCartAndAuthentication` EF Core migration to create the
Identity users and cart tables before registering accounts. Register or sign in
from the app to receive an in-memory bearer token. The token is cleared when the
page is reloaded or the customer signs out.

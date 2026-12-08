# Authentication setup

The API requires a JWT signing key of at least 32 characters. Keep signing keys
and sample account passwords out of source control. For local development,
configure them with .NET user-secrets from the `ECommerce.API` directory:

```powershell
dotnet user-secrets init
dotnet user-secrets set "Jwt:SigningKey" "<random secret of at least 32 characters>"
dotnet user-secrets set "SeedUsers:AdminEmail" "admin@example.test"
dotnet user-secrets set "SeedUsers:AdminPassword" "<strong development password>"
dotnet user-secrets set "SeedUsers:CustomerEmail" "customer@example.test"
dotnet user-secrets set "SeedUsers:CustomerPassword" "<strong development password>"
```

Use `dotnet user-secrets list` in this project directory to view the local
development values when testing the sample accounts.

Set `Jwt:SigningKey` in the deployment secret store in non-development
environments. Development seed accounts are created only when all four
`SeedUsers` values are configured; their passwords are hashed with ASP.NET
Core's `PasswordHasher<User>`. They are not inserted with plaintext SQL.

The Users table can be created with EF Core migrations or with the `Users`
DDL at the start of `ECommerceProject.sql`. Public registration always assigns
the `Customer` role. Do not expose a public role-selection field.

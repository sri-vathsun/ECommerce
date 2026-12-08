namespace ECommerce.API.Services;

public static class PasswordPolicy
{
    public static void Validate(string password)
    {
        if (password.Length is < 8 or > 128 ||
            !password.Any(char.IsLower) ||
            !password.Any(char.IsUpper) ||
            !password.Any(char.IsDigit) ||
            !password.Any(character => !char.IsLetterOrDigit(character)))
        {
            throw new ArgumentException(
                "Password must be 8 to 128 characters and include lower-case, upper-case, numeric, and special characters.",
                nameof(password));
        }
    }
}

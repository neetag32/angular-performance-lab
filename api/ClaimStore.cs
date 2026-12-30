namespace Claims;

public sealed record Claim(int Id, string Member, string Status, decimal Amount);

/// <summary>Total counts every match; Next is the cursor for the following page.</summary>
public sealed record Page(IReadOnlyList<Claim> Items, int Total, int? Next);

public sealed class ClaimStore
{
    public const int MaxPageSize = 200;
    private static readonly string[] Names = ["Asha", "Ben", "Carla", "Dev", "Elena", "Farid", "Grace", "Hiro"];
    private static readonly string[] Statuses = ["Submitted", "In review", "Approved", "Denied"];
    private readonly Claim[] _claims;

    // Made-up data, ordered by ID and the same on every run.
    public ClaimStore(int count) =>
        _claims = Enumerable.Range(0, count)
            .Select(i => new Claim(i + 1, $"{Names[i % Names.Length]} {1000 + i * 37L % 9000}",
                Statuses[i * 7L % Statuses.Length], 50 + i * 7919L % 500_000 / 100m))
            .ToArray();

    public IReadOnlyList<Claim> All => _claims;

    /// <summary>Keyset paging: returns matches with an ID greater than <paramref name="after"/>.</summary>
    public Page Search(string? search, int after, int pageSize)
    {
        var term = search?.Trim() ?? "";
        var size = Math.Clamp(pageSize, 1, MaxPageSize);
        var items = new List<Claim>(size);
        var total = 0;
        var more = false;

        foreach (var claim in _claims)
        {
            if (term.Length > 0 && !$"{claim.Member} {claim.Status}".Contains(term, StringComparison.OrdinalIgnoreCase))
                continue;
            total++;
            if (claim.Id <= after) continue;
            if (items.Count < size) items.Add(claim);
            else more = true;
        }

        return new Page(items, total, more ? items[^1].Id : null);
    }
}

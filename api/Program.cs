using Claims;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(new ClaimStore(builder.Configuration.GetValue("ClaimCount", 50_000)));
builder.Services.AddResponseCompression(o => o.EnableForHttps = true); // public sample data only
var app = builder.Build();

app.UseResponseCompression();

// Deliberately returns everything, as the "before" case.
app.MapGet("/api/claims/all", (ClaimStore store) => store.All);

app.MapGet("/api/claims", (ClaimStore store, string? search, int after = 0, int pageSize = 100) =>
    search is { Length: > 100 }
        ? Results.BadRequest(new { error = "Search is limited to 100 characters." })
        : Results.Ok(store.Search(search, after, pageSize)));

app.Run();

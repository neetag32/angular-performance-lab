// Dependency-free test runner: exits with code 1 if any check fails.
using Claims;

var failures = 0;
void Check(string name, bool passed)
{
    Console.WriteLine($"{(passed ? "PASS" : "FAIL")}  {name}");
    if (!passed) failures++;
}

var store = new ClaimStore(1_000);
var first = store.Search(null, 0, 100);
var second = store.Search(null, first.Next!.Value, 100);
Check("returns one page", first.Items.Count == 100 && first.Total == 1_000);
Check("next page continues without overlap", second.Items[0].Id == 101);
Check("last page has no cursor", store.Search(null, 900, 100).Next is null);
Check("caps the page size", store.Search(null, 0, 5_000).Items.Count == ClaimStore.MaxPageSize);
var denied = store.Search("DENIED", 0, 50);
Check("searches on the server", denied.Total == 250 && denied.Items.All(c => c.Status == "Denied"));

Console.WriteLine(failures == 0 ? "All tests passed." : $"{failures} test(s) failed.");
return failures == 0 ? 0 : 1;

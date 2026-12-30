# Angular Performance Lab

An Angular 22 app and a .NET 10 API serving 50,000 made-up claims, built two ways: `/unoptimized` and `/optimized`.

## Results

Median of 3 runs, production configuration, headless Chromium, with the API on the same Linux machine. Your numbers will differ, and a real network would add transfer time.

| Measure | Unoptimized | Optimized |
|---|---|---|
| Page load until rows are painted | 2,835 ms | 211 ms |
| Response to one keystroke | 1,098 ms | 11 ms |
| Elements on the page | 250,025 | 128 |

| First API response | All claims | One page of 100 |
|---|---|---|
| Uncompressed | 3.5 MB | 6.8 KB |
| Brotli compressed | 822 KB | 1.7 KB |

The optimized keystroke figure is how quickly the input responds. The search request is sent 300 ms after typing pauses, and that wait and the later update are not included.

## Techniques

| Technique | Why it helps |
|---|---|
| Keyset pagination | The API returns 100 claims at a time, using the last ID as the cursor |
| Server-side search | The browser never needs the full data set |
| Response compression | Smaller transfers |
| CDK virtual scrolling | Only rows near the visible area are in the DOM |
| Debounce and `switchMap` | Fewer requests, and a late reply never overwrites a newer one |
| Signals and `OnPush` change detection | Less work on each update |
| Lazy-loaded routes | Each page's code downloads only when visited |

The results measure these together, not the effect of each one.

## Run it

Requires the [.NET 10 SDK](https://dotnet.microsoft.com/download) and [Node.js 24](https://nodejs.org).

Terminal 1:

```bash
dotnet run -c Release --project api --urls http://localhost:5084
```

Terminal 2:

```bash
npm install
npm start -- --configuration production
```

Open http://localhost:4200.

## Tests

```bash
dotnet run --project tests/Claims.Tests
npm test -- --watch=false
```

## Trade-offs and limitations

- Data is in memory. Each request scans it to count matches; a real system would use an indexed database.
- Virtual scrolling needs a fixed row height, and find-on-page only sees rendered rows.
- Loaded pages stay in memory as you scroll.
- `/api/claims/all` exists only for the comparison. There is no authentication.

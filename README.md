# Angular Performance Lab

The same list of 10,000 made-up claims, built two ways: `/unoptimized` and `/optimized`.

## Results

Median of 5 runs, production configuration, headless Chromium in a Linux container. Your numbers will differ.

| Measure | Unoptimized | Optimized |
|---|---|---|
| Page load until rows are painted | 928 ms | 206 ms |
| Response to one keystroke | 302 ms | 9 ms |
| Elements on the page | 50,024 | 127 |

The optimized keystroke figure is how quickly the input responds. Filtering runs 200 ms after typing pauses, and that wait and the later update are not included.

## Techniques

| Technique | Why it helps |
|---|---|
| CDK virtual scrolling | Only rows near the visible area are in the DOM |
| `signal` and `computed` | Filtering reruns only when the search term changes |
| Debounced search | No filtering while the user is still typing |
| `OnPush` change detection (the default in Angular 22) | The component is checked only when something relevant changes |
| `trackBy` on claim ID | Rows keep their identity when the list changes |
| Lazy-loaded routes | Each page's code downloads only when visited |

The results measure these together, not the effect of each one. The unoptimized page uses `Eager` change detection, a method call in the template, `track $index` and renders every row.

## Run it

Requires [Node.js 24](https://nodejs.org).

```bash
npm install
npm start -- --configuration production
```

Open http://localhost:4200.

```bash
npm test -- --watch=false
```

## Trade-offs

Virtual scrolling needs a fixed row height, and the browser's find-on-page only sees rendered rows. For very large real datasets, filter and page on the server.

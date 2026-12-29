# Two tills, one last burger

A small practice shop: two tills, one server, one database and a kitchen screen. It exists to be broken.
It uses made-up data and contains no code, data or screens from any client.

The write-up, with diagrams and results: https://solithx.com/labs/two-tills/

## Run it

Needs Node 24 or newer. Nothing to install.

```bash
node lab/two-tills/run.mjs             # everything, a little over a minute
node lab/two-tills/run.mjs failures    # one part: failures, orders, report or incident
```

Results are written to `src/data/twoTillsLab.json`, which the page reads.

## What is where

| File | What it does |
|---|---|
| `shop.mjs` | The server and database, in a simple first version and the final version |
| `till.mjs` | A till that saves sales on its own disk before sending them |
| `network.mjs` | A network that loses answers, sends copies, slows down or drops |
| `process.mjs` | Runs a shop or till as its own process, so a test can kill it |
| `failures.mjs` | Twelve failures, each run against both versions and counted from the database |
| `speed.mjs` | Orders per second, and a report on a million orders before and after an index |
| `incident.mjs`, `report.mjs` | A practice incident: a report locks the database while tills keep selling |

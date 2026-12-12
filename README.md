# Amer Karim - Chromatography and Rf Values

An Arabic study tool for the analysis chapter of the Thanawiya Amma chemistry course: the retention factor of a spot on a paper or thin-layer chromatogram, identifying an unknown by comparing it with known substances, and deciding whether two spots separate.

**Live page:** https://amerkarim8.github.io/Amer-Karim-Chromatography-and-Rf-Values/

## What it does

- **Measure a spot.** Give the distance the spot moved and the distance the solvent moved, and the page gives Rf and refuses a spot that claims to have run past the solvent front.
- **Identify an unknown.** The measured Rf is compared with the known substances on the plate, and the page names the closest one and says whether the difference is inside the tolerance.
- **Predict a spot.** A known Rf and a solvent front give the distance that substance would travel.
- **Separate or not.** Two Rf values are compared with the smallest difference that counts as a clean separation.

## The chemistry

    Rf = (distance the spot moved) / (distance the solvent front moved)

Rf has no units and stays between 0 and 1 for a spot that does not reach the front. It depends on the substance, the solvent and the paper, so a comparison only means something when the plate and the solvent are the same.

Two spots are treated as separate when their Rf values differ by at least 0.05, the usual working tolerance for a school plate.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The calculations live in `lib.js` and run unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Ten tests in `test/chromatography.test.js` with the built-in `node:test` runner: Rf from two distances, a spot at the solvent front, the refusal of a spot past the front and of a negative or zero measurement, the prediction and its round trip, identifying the closest known substance inside the tolerance, the no-match report and a wider tolerance, the separation threshold with its own minimum, the refusals for empty or unnamed standards, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.
# Conservative Values

A browser-only, seven-axis political self-assessment. The quiz includes 42 original statements, ranging from ordinary policy disagreements to pointed questions about concentrated executive power, cultural enforcement, and institutional rupture. It is an informal tool for exploring political trade-offs, not a scientific measure or an endorsement.

The design format was inspired by [LeftValues](https://leftvalues.github.io/) and [8values](https://8values.github.io/). This project does not use their source code, question text, or artwork.

## Local use

Open `index.html` in a modern browser, or run `python3 -m http.server 8000` from the project root. Run tests with `node --test test.cjs`.

## GitHub Pages

Publish from the repository’s `main` branch, folder `/` (root), in Settings → Pages. No build or dependencies.

## Scoring and privacy

Each statement belongs to one axis and has a direction of +1 or −1. Responses range from −2 to +2. Multiply by direction and compute the mean of answered statements, then multiply by 50. This yields a signed value between −100 and +100. The UI shows an unsigned strength and names the pole. Skipped statements are omitted, neutral answers count as zero, and mixed answers can cancel. No answers are stored, sent, or recorded by the quiz. Copying results requires the visitor to press the button.

### Closest alignment

The 11 profile vectors in `profiles.js` are stylized comparisons, not learned or surveyed distributions. An axis enters matching after three responses; the matcher needs at least five measured axes and 21 counted responses in total. It ranks by root-mean-square distance on those axes, flags gaps under seven points, and avoids a firm label for near-centered patterns or distant matches. Profiles include nearby non-conservative options rather than assigning every respondent a conservative label.

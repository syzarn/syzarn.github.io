# Toolbox data and dependencies

## Historical signs

The local signs.js bundle uses Pratna Directory’s public/unicode/cuneiform/signs.json and src/lib/linguistics/gardiner-signs.ts. The cuneiform index combines Unicode sign names, Andrew Senior’s Cuneify work following Steve Tinney’s ORACC cuneify, the [ORACC Global Sign List](https://oracc.museum.upenn.edu/osl/), and Akkadian and Sumerian readings from ORACC and [ETCSL](https://etcsl.orinst.ox.ac.uk/). It lists possible readings without choosing a translation. The Gardiner list follows Unicode code point order from U+13000 to U+1342F.

The numerical tools implement the Eastern [Abjad order](https://en.wikipedia.org/wiki/Abjad_numerals), standard and extended [gematria](https://en.wikipedia.org/wiki/Gematria), and Greek [isopsephy](https://en.wikipedia.org/wiki/Isopsephy). The Roman [chronogram](https://en.wikipedia.org/wiki/Chronogram) reader adds the values of highlighted numeral letters. The runic tool uses the [Elder Futhark](https://en.wikipedia.org/wiki/Elder_Futhark) and accepts ASCII digraphs for selected runes.

## IPA

The simple and detailed datasets in ipa-data.js come from Pratna Directory’s ipa-chart.json and ipa-detailed.json. Chart adapted from the [International Phonetic Association chart](https://www.internationalphoneticassociation.org/content/full-ipa-chart) © 2015 under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) and the [extended chart](https://en.wikipedia.org/wiki/International_Phonetic_Alphabet_chart). See the [audio manifest](../../assets/audio/ipa/manifest.json) for recording authors, sources and license details.

## Local libraries

Package versions and licenses are in [NOTICES.txt](NOTICES.txt), [MPL-1.1.txt](MPL-1.1.txt) and [DEVELOPER-NOTICES.txt](DEVELOPER-NOTICES.txt). Libraries are loaded on first use. The bundled Kobiguru fallback represents the existing font/Kobiguru.ttf for local file previews.


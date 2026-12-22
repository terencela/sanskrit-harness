# How a Sanskrit boundary changes

![giri and īśa join into girīśa](../assets/sandhi-light.svg)

Run `npm run auto -- --json "sandhi: giri + īśa"`. The last i and first ī belong to the same vowel family. The general glide rule would turn i into y. The more specific same-family rule merges i + ī into ī, producing girīśa. Change only the following vowel and the outcome changes. In iti + api, i becomes y, giving ityapi.

| Sūtra | Effect in this implementation | Example |
|---|---|---|
| 6.1.77 इको यणचि | i, u, ṛ families yield y, v, r before a different vowel | su + āgata → svāgata |
| 6.1.87 आद्गुणः | a or ā and a following simple vowel yield a single guṇa substitution | mahā + ṛṣi → maharṣi |
| 6.1.88 वृद्धिरेचि | inherit the preceding a/ā condition and substitute ai or au before e, ai, o, au | sadā + eva → sadaiva |
| 6.1.101 अकः सवर्णे दीर्घः | merge two vowels of the same supported family into the long vowel | deva + ālaya → devālaya |

The carried condition is an example of anuvṛtti. The program represents it by sharing the afterA condition. The trace exposes which applicable rules were blocked. This is a restricted teaching model of regular vowel junctions. It assumes continuous pronunciation and no special lexical, morphological or Vedic exceptions. Left e/o/ai/au, consonants, visarga and pragṛhya detection are outside scope. Inputs use lowercase IAST. A successful transformation says nothing about whether the supplied words form a meaningful expression.

Study references: [vowel rules and inherited conditions](https://www.learnsanskrit.org/panini/vowel/), [worked overview](https://www.learnsanskrit.org/static/pdf/vyakarana.pdf#page=56). Run `node bench/lab/compare-sandhi.js` with local Gemma to repeat the development examples.

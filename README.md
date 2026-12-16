# jpeg2000

This module helps with decoding JPEG 2000 code stream. All in vanilla javascript with no dependencies. Typings included.

```javascript
import { JpxImage } from 'jpeg2000'

const codestream = Buffer.from('ff4fff5100290000...', 'hex')

const jpx = new JpxImage()
jpx.parse(codestream)

console.log('width: %d', jpx.width)
console.log('height: %d', jpx.height)
console.log('components: %d', jpx.componentsCount)
console.log('tiles:')
console.log(jpx.tiles)
```

## Testing

Use Node.js 24 for the full suite. From an existing checkout, run

```sh
git submodule update --init --depth 1 test/openjpeg-data
npm install
npm test
```

The [OpenJPEG data](https://github.com/uclouvain/openjpeg-data) submodule
is pinned to a specific commit. The shallow checkout downloads about 370 MiB.
It is only needed for tests. To run the fast unit test without downloading
the corpus, use `npm run test:unit`.

`npm run test:openjpeg` runs two checks on Node.js 24 in CI.

- Eight cases compare decoded samples directly with OpenJPEG PGX or PNM
  references, including the RLCP regression in [#2](https://github.com/runk/jpeg2000/issues/2).
- The corpus runner discovers all 235 JPEG 2000 files under `input` and
  `baseline`, including nested directories. It runs each in a separate
  process with error recovery disabled. Encoder source images such as
  PNG and TIFF are outside this decoder's scope.

The [snapshot file](test/openjpeg-results.json) records dimensions, component
count and a SHA-256 digest of tile geometry and pixels for 105 outputs.
It also tracks 111 exceptions and five inputs that return no tiles.
Matching a snapshot establishes unchanged behavior, not conformance.
Fourteen known resource-intensive cases run with a five-second timeout
and a 384 MiB V8 heap limit. Mocha reports them as pending if they hit
either limit. Unexpected failures, new files and changed outcomes fail CI.

When updating the submodule, review each changed result against the upstream
references before editing its snapshot. To inspect one result, run

```sh
node --max-old-space-size=384 test/openjpeg-case.js test/openjpeg-data/input/conformance/p0_16.j2k
```

## Credits

This library is heavily based on [Mozilla's PDF.js](https://github.com/mozilla/pdf.js) source code.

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

Run `npm install` and `npm test` for the unit suite.

CI also checks the RLCP codestream from [issue #2](https://github.com/runk/jpeg2000/issues/2)
against all 16,384 reference pixels with error recovery disabled. The fixtures
come from the pinned [OpenJPEG data](https://github.com/uclouvain/openjpeg-data)
submodule. To run the same check locally, fetch the fixtures (about 370 MiB)
and run the Node.js snippet in the [build workflow](.github/workflows/build.yml).

```sh
git submodule update --init --depth 1 test/openjpeg-data
```

## Credits

This library is heavily based on [Mozilla's PDF.js](https://github.com/mozilla/pdf.js) source code.

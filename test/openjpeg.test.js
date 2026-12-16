const fs = require('fs')
const assert = require('assert').strict
const path = require('path')
const { JpxImage } = require('../src')

const root = path.join(__dirname, 'openjpeg-data')
const read = (dir, name) => fs.readFileSync(path.join(root, dir, 'conformance', name))

// These lossless cases have 8-bit references in the decoder's output format.
// PGX stores one component per file. P5/P6 store interleaved samples.
const references = {
  'p0_16.j2k': ['c0p0_16.pgx'], // RLCP with empty initial packets (#2)
  'p0_01.j2k': ['c0p0_01.pgx'],
  'p0_09.j2k': ['c1p0_09_0.pgx'],
  'p0_11.j2k': ['c1p0_11_0.pgx'],
  'p0_14.j2k': ['c1p0_14_0.pgx', 'c1p0_14_1.pgx', 'c1p0_14_2.pgx'],
  'a1_mono.j2c': ['a1_mono.ppm'],
  'a2_colr.j2c': ['a2_colr.ppm'],
  'd1_colr.j2c': ['d1_colr.ppm'],
}

describe('OpenJPEG reference pixels', () => {
  for (const [input, files] of Object.entries(references)) {
    it(input, () => {
      const image = new JpxImage()
      image.failOnCorruptedImage = true
      image.parse(read('input', input))
      assert.equal(image.tiles.length, 1)
      const actual = image.tiles[0].items

      files.forEach((file, component) => {
        const data = read('baseline', file)
        const header = data.toString('ascii', 0, 128)
        const pgx = /^PG ML +\+? *8 (\d+) (\d+)\r?\n/.exec(header)
        const pnm = /^P[56]\n(?:#.*\n)*(\d+) (\d+)\n255\n/.exec(header)
        const match = pgx || pnm
        assert.ok(match, 'Unsupported reference header in ' + file)
        const expected = data.subarray(match[0].length)
        const channels = pgx ? files.length : header.startsWith('P6') ? 3 : 1
        assert.equal(image.width, Number(match[1]))
        assert.equal(image.height, Number(match[2]))
        assert.equal(image.componentsCount, channels)
        assert.equal(actual.length, image.width * image.height * channels)
        assert.equal(expected.length * files.length, actual.length)
        for (let i = 0; i < expected.length; i++) {
          const index = i * files.length + component
          if (actual[index] !== expected[i]) {
            assert.equal(actual[index], expected[i], file + ' sample ' + i)
          }
        }
      })
    })
  }
})

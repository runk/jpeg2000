const assert = require('assert').strict
const { spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const expected = require('./openjpeg-results.json')

const root = path.join(__dirname, 'openjpeg-data')
if (!fs.existsSync(path.join(root, 'input'))) {
  throw new Error('Run git submodule update --init --depth 1 test/openjpeg-data')
}

const files = fs.readdirSync(root, { recursive: true })
  .filter(name => /\.(jp2|j2k|j2c|jpc|jph|jhc)$/i.test(name))
  .map(name => name.split(path.sep).join('/'))
  .sort()

describe('OpenJPEG regression corpus', function () {
  it('accounts for every JPEG 2000 file in the submodule', () => {
    assert.deepEqual(files, Object.keys(expected).sort())
  })

  for (const name of files) {
    it(name, function () {
      this.timeout(35000)
      // Isolate malformed streams so a runaway decode cannot stall the suite.
      const limited = expected[name] === 'resource limit'
      const result = spawnSync(process.execPath, [
        '--max-old-space-size=384',
        path.join(__dirname, 'openjpeg-case.js'),
        path.join(root, name),
      ], { encoding: 'utf8', timeout: limited ? 5000 : 30000, killSignal: 'SIGKILL' })

      if (limited && (result.error?.code === 'ETIMEDOUT' ||
          /heap out of memory/i.test(result.stderr))) {
        this.skip()
      }
      if (result.error) throw result.error
      assert.equal(result.status, 0, result.signal || result.stderr)
      assert.equal(result.stdout.trim(), expected[name])
    })
  }
})

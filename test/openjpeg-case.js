const fs = require('fs')
const crypto = require('crypto')
const { JpxImage } = require('../src')

const image = new JpxImage()
image.failOnCorruptedImage = true
const input = fs.readFileSync(process.argv[2])
try {
  image.parse(input)
} catch (err) {
  console.log(err.constructor.name + ': ' + err.message)
  process.exit(0)
}
if (!image.tiles) {
  console.log('No tiles')
  process.exit(0)
}

const hash = crypto.createHash('sha256')
for (const { left, top, width, height, items } of image.tiles) {
  hash.update(JSON.stringify([left, top, width, height]))
  hash.update(items)
}
console.log([image.width, image.height, image.componentsCount].join('x'), hash.digest('hex'))

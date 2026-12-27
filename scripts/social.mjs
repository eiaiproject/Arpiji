import { openSync } from 'fontkit'
import sharp from 'sharp'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Activity, Route } from 'lucide-react'

const display = openSync(
  'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2',
)
const body = openSync(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
).getVariation({ wght: 550 })
const orange = '#fc4c02'
const ink = '#18181b'

// Outline the bundled fonts so Linux and Windows builds use identical lettering.
function text(font, string, x, y, size, color = '#fafafa', skew = 0) {
  const scale = size / font.unitsPerEm
  const { glyphs, positions } = font.layout(string)
  let offset = 0
  const paths = glyphs.map((glyph, i) => {
    const path = `<path transform="translate(${offset} 0)" d="${glyph.path.toSVG()}"/>`
    offset += positions[i].xAdvance
    return path
  })
  return `<g fill="${color}" transform="translate(${x} ${y}) skewX(${skew}) scale(${scale} ${-scale})">${paths.join('')}</g>`
}

const icon = (component, size, strokeWidth, color) =>
  renderToStaticMarkup(createElement(component, { size, strokeWidth, color }))

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${ink}"/>
  <g transform="translate(74 60)">${icon(Activity, 62, 2.7, orange)}</g>
  ${text(display, 'ARPIJI', 146, 113, 76, '#fafafa', -12)}
  ${text(display, 'YOUR RUN.', 74, 262, 142)}
  ${text(display, 'YOUR PACE.', 74, 372, 142)}
  ${text(display, 'YOUR PLAN.', 74, 482, 142, orange)}
  ${text(body, 'Running planner & pace calculator', 80, 563, 32, '#dedee4')}
  <g transform="translate(694 95) rotate(-20 216 216)">
    ${icon(Route, 432, 1.8, orange)}
  </g>
</svg>`

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og-image.png')

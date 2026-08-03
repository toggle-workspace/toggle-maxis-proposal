// Assembles slides-png/*.png into slides-export.pdf.
// ponytail: slidev's built-in PDF export renders Mermaid inside a shadow root,
// which Chromium's print-to-PDF pipeline drops. PNG screenshots don't hit that
// code path, so we screenshot each slide and paste them into a PDF ourselves.
import { PDFDocument } from 'pdf-lib'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const dir = 'slides-png'
const files = (await readdir(dir))
  .filter(f => f.endsWith('.png'))
  .sort((a, b) => Number.parseInt(a) - Number.parseInt(b))

const pdf = await PDFDocument.create()
for (const file of files) {
  const bytes = await readFile(`${dir}/${file}`)
  const png = await pdf.embedPng(bytes)
  const page = pdf.addPage([png.width, png.height])
  page.drawImage(png, { x: 0, y: 0, width: png.width, height: png.height })
}
await writeFile('slides-export.pdf', await pdf.save())
console.log(`slides-export.pdf built from ${files.length} slides`)

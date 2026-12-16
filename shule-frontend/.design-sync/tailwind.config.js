// Tailwind build for the Claude Design sync. Same theme as the app; the content
// globs add the authored previews so classes used only there are compiled too.
// Output: .design-sync/.cache/tailwind.css (cfg.cssEntry). See NOTES.md.
import base from '../tailwind.config.js'

export default {
  ...base,
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
    './.design-sync/entry.jsx',
    './.design-sync/previews/**/*.tsx',
  ],
  // The design agent writes its own layout glue with Tailwind utilities, but only
  // classes present in this compiled sheet will render. Guarantee the brand
  // palette in the common color utilities on top of what the app already uses.
  safelist: [
    {
      pattern: /^(bg|text|border|ring)-(primary|secondary|purple|accent|success|danger|surface|sidebar|ink)$/,
      variants: ['hover', 'focus'],
    },
    { pattern: /^bg-(primary|secondary|purple|accent|success|danger)\/(5|10|20)$/ },
  ],
}

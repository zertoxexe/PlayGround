#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

run_timed() {
  local label="$1"
  shift
  echo "[timing] $label: starting"
  /usr/bin/time -p "$@"
}

: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the capture output directory.}"

mkdir -p "$CAPTURE_DIR"

cat > "$CAPTURE_DIR/.capture.mjs" <<'NODE'
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')

const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
mkdirSync(output, { recursive: true })

let browser
try {
  const configPath = join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
  const config = JSON.parse((await import('node:fs')).readFileSync(configPath, 'utf8'))
  if (process.platform === 'linux') {
    process.env.DISPLAY ||= ':' + (await import('node:fs')).readFileSync(join(runtime, 'display'), 'utf8').trim()
  }
  browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })

  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: name === 'mobile', hasTouch: name === 'mobile' })
    const page = await context.newPage()
    page.setDefaultTimeout(30000)

    let response
    try {
      response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 })
    } catch (error) {
      const transient = /Timeout|Navigation|net::|ERR_/i.test(error.message)
      throw Object.assign(error, { exitCode: transient ? 75 : 1 })
    }

    if (!response?.ok()) {
      const status = response?.status() || 0
      throw Object.assign(new Error(`Navigation rendered HTTP ${status}`), {
        exitCode: status === 0 || [408, 429, 500, 502, 503, 504].includes(status) ? 75 : 1
      })
    }

    await page.locator('body').waitFor({ state: 'visible', timeout: 30000 })
    await page.waitForFunction(() => document.fonts?.status === 'loaded', null, { timeout: 30000 })

    const startButton = page.locator('#start-button')
    await startButton.waitFor({ state: 'visible', timeout: 30000 })
    await startButton.click({ timeout: 10000 })
    await page.waitForTimeout(1500)

    const canvas = page.locator('#game')
    await canvas.waitFor({ state: 'visible', timeout: 30000 })

    const path = join(output, `final-${name}.png`)
    await page.screenshot({ path, fullPage: false, timeout: 30000 })

    await context.close()
  }

  console.log(`Captured desktop and mobile renders in ${output}`)
} catch (error) {
  console.error(error)
  process.exitCode = error.exitCode || 1
} finally {
  await browser?.close().catch(error => {
    console.error(error)
    process.exitCode ||= 75
  })
}
NODE

run_timed "capture desktop/mobile" node "$CAPTURE_DIR/.capture.mjs"
CAPTURE_STATUS=$?
rm -f "$CAPTURE_DIR/.capture.mjs"

exit "$CAPTURE_STATUS"

const assert = require('node:assert/strict')
const { mkdtemp, rm, writeFile } = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')

const plugin = require('../dist/plugin.js')

test('opens URL files with an uppercase extension', async t => {
    const folder = await mkdtemp(path.join(os.tmpdir(), 'hfs-url-file-'))
    t.after(() => rm(folder, { recursive: true, force: true }))
    const file = path.join(folder, 'Example.URL')
    await writeFile(file, '[InternetShortcut]\nURL=https://example.com/\n')

    let redirectedTo
    const middleware = plugin.init({ require }).middleware
    const after = middleware({
        get() { return '' },
        query: {},
        state: { fileSource: file },
        redirect(url) { redirectedTo = url },
    })
    await after()

    assert.equal(redirectedTo, 'https://example.com/')
})

exports.version = 1.3
exports.description = "Windows URL files (redirect on open)"
exports.apiRequired = 13
exports.repo = "rejetto/windows-url-files"
exports.changelog = [
    { "version": 1.1, "message": "Fix for WebDAV" },
    { "version": 1.2, "message": "Fix: Open URL files regardless of extension capitalization" },
    { "version": 1.3, "message": "Fix: Ignore URL files opened through WebDAV" }
]

exports.init = api => ({
    middleware: ctx => async () => { // wait for it to be processed, so that permissions and the rest is taken care of
        if (ctx.state.webdavDetected) return
        if ('dl' in ctx.query) return // forced download
        const file = ctx.state.fileSource
            || ctx.fileSource // legacy
        if (!/\.url$/i.test(file || '')) return
        const { readFile } = api.require('fs/promises')
        const content = await readFile(file)
        if (!content.includes('[InternetShortcut]')) return
        const url = /^URL=(.+)$/m.exec(content)?.[1]
        if (!url) return
        ctx.redirect(url)
    }
})

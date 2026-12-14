import { execFileSync } from 'node:child_process'
import path from 'node:path'

// electron-builder afterPack hook.
//
// Without a Developer ID certificate electron-builder skips code signing, and the
// app is left with the stale ad-hoc signature that came with the Electron binary
// (invalid for the arm64 slice, missing on the x64 slice and on the frameworks).
// Apple Silicon requires arm64 code to carry a valid signature, so sign the whole
// bundle ad-hoc here. If electron-builder finds a real identity, it signs the app
// again after this hook and that signature replaces this one.
export default async function afterPack(context) {
  if (context.electronPlatformName !== 'darwin') {
    return
  }
  // A universal build calls this hook for the temporary x64 and arm64 apps before
  // merging them. Signing those makes the merge fail, so sign only the final app.
  if (context.appOutDir.endsWith('-temp')) {
    return
  }

  const appPath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`)
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', appPath], { stdio: 'inherit' })
  execFileSync('codesign', ['--verify', '--deep', '--strict', appPath], { stdio: 'inherit' })
}

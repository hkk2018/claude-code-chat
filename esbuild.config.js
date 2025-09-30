const esbuild = require('esbuild');
const path = require('path');

const production = process.argv.includes('--production');
const watch = process.argv.includes('--watch');

// Extension build configuration
const extensionConfig = {
  entryPoints: ['src/extension.ts'],
  bundle: true,
  outdir: './out',
  external: ['vscode'],
  format: 'cjs',
  platform: 'node',
  target: 'node20',
  sourcemap: !production,
  minify: production,
};

// Webview build configuration
const webviewConfig = {
  entryPoints: ['src/webview/app.ts'],
  bundle: true,
  outdir: './out/webview',
  format: 'esm',
  platform: 'browser',
  target: ['chrome114', 'firefox114', 'safari16'],
  sourcemap: !production,
  minify: production,
  loader: {
    '.html': 'text',
    '.css': 'text',
  },
};

async function build() {
  try {
    if (watch) {
      // Watch mode
      console.log('👀 Starting watch mode...');

      const extensionCtx = await esbuild.context(extensionConfig);
      const webviewCtx = await esbuild.context(webviewConfig);

      await extensionCtx.watch();
      await webviewCtx.watch();

      console.log('✅ Watching for changes...');
    } else {
      // Build mode
      console.log('📦 Building extension...');
      await esbuild.build(extensionConfig);

      console.log('📦 Building webview...');
      await esbuild.build(webviewConfig);

      console.log('✅ Build complete!');
    }
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

build();
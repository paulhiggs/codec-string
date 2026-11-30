const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const { merge } = require('webpack-merge');

const common = require('./webpack.common.cjs');

// the CommonJS build only ships the library: drop the demo page and its script from the emitted assets
class OmitAssetsPlugin {
	constructor(names) {
		this.names = names;
	}

	apply(compiler) {
		const { Compilation } = compiler.webpack;
		compiler.hooks.thisCompilation.tap('OmitAssetsPlugin', (compilation) => {
			compilation.hooks.processAssets.tap({ name: 'OmitAssetsPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_REPORT }, () => {
				for (const name of this.names) if (compilation.getAsset(name)) compilation.deleteAsset(name);
			});
		});
	}
}

module.exports = merge(
	common.webpackSettings({
		chunks: ['codec-string'],
		scriptLoading: 'defer',
	}),
	{
		output: {
			enabledLibraryTypes: ['commonjs'],
			path: path.resolve(__dirname, 'dist/cjs'),
			library: {
				type: 'commonjs',
			},
			filename: `[name].cjs`,
			globalObject: 'this',
		},
		plugins: [
			new CopyPlugin({
				patterns: [
					{
						from: 'examples/*.cjs',
						to({ _context, absoluteFilename }) {
							return path.basename(absoluteFilename);
						},
					},
				],
			}),
			new OmitAssetsPlugin(['index.html', 'app.cjs']),
		],
	}
);

import { registerHooks } from 'node:module';

const ASSET_EXT_REGEX = /\.(?:jpg|jpeg|png|webp|gif|svg|woff2?)$/i;

registerHooks({
  load(url, context, nextLoad) {
    if (ASSET_EXT_REGEX.test(url)) {
      return {
        format: 'module',
        shortCircuit: true,
        source: `export default ${JSON.stringify(url)};`,
      };
    }
    return nextLoad(url, context);
  },
});

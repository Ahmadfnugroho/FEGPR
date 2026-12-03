const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

for (const file of ['src/api/constants.ts', 'src/api/axiosInstance.ts', 'src/env.d.ts', 'docker/entrypoint.sh', '.env.example', 'test-api.js']) {
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /VITE_API_KEY|\bAPI_KEY\b|X-API-KEY/i, `${file} must not require or publish browser credentials`);
}
const constants = ts.transpileModule(fs.readFileSync('src/api/constants.ts', 'utf8').replace('import.meta.env', '({})'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const publicConfig = { exports: {}, window: { __ENV__: { VITE_API_URL: 'http://localhost' } } };
require('node:vm').runInNewContext(constants, publicConfig);
assert.equal(publicConfig.exports.API_BASE_URL, 'http://localhost/api');

const source = fs.readFileSync('src/pages/BrowseProduct.tsx', 'utf8');
const tree = ts.createSourceFile('BrowseProduct.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let productParams;
let filterUpdater;
function visit(node) {
  if (ts.isCallExpression(node) && node.expression.getText(tree) === 'axiosInstance.get' && node.arguments[0]?.getText(tree) === '`/products`') {
    productParams = node.arguments[1].properties.find(property => property.name.getText(tree) === 'params').initializer.getText(tree);
  }
  if (ts.isCallExpression(node) && node.expression.getText(tree) === 'setFilter' && ts.isArrowFunction(node.arguments[0]) && node.arguments[0].getText(tree).includes('JSON.stringify')) {
    filterUpdater = node.arguments[0].getText(tree);
  }
  ts.forEachChild(node, visit);
}
visit(tree);
assert.ok(productParams);
assert.ok(filterUpdater);
const filter = { category: ['camera', 'lens'], brand: ['a', 'b'], subcategory: [], available: ['true'], q: '' };
const params = new Function('filter', 'buildParams', 'p', `return (${productParams});`)(filter, p => new URLSearchParams({ page: String(p), limit: '10' }), 2);
assert.deepEqual(params.category, ['camera', 'lens']);
assert.deepEqual(params.brand, ['a', 'b']);
assert.equal(params.page, '2');
const update = new Function('nextFilter', `return (${filterUpdater});`)({ ...filter });
assert.equal(update(filter), filter, 'URL synchronization must preserve unchanged filter identity');
assert.notEqual(update({ ...filter, q: 'changed' }), filter);
const booking = fs.readFileSync('src/pages/BookProduct.tsx', 'utf8');
assert.match(booking, /setFormErrors\(\[\{ path: \[\], message: data/);
assert.match(booking, /role="alert"/);
assert.match(booking, /alt="Bank BCA"/);
assert.match(booking, />Dissa Mustika<\/p>/);
assert.match(booking, /<p>0910079531<\/p>/);
assert.doesNotMatch(booking, /FirstOffice|\bAngga\b|8008129839|12379834983281|mandiri|verify\.svg/i);
const navigation = fs.readFileSync('src/components/BottomNavigation.tsx', 'utf8');
assert.match(navigation, /href=\{`\$\{ADMIN_BASE_URL\}\/register`\}/);
const vm = require('node:vm');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function loadPage(name, state, slug = 'brand & lens') {
  const code = ts.transpileModule(fs.readFileSync(`src/pages/${name}.tsx`, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports, URLSearchParams,
    require(id) {
      if (id === 'react-router-dom') return {
        useLocation: () => ({ state }), useParams: () => ({ slug }),
        Navigate: props => React.createElement('a', { href: props.to }),
        Link: ({ to, children }) => React.createElement('a', { href: to }, children),
      };
      if (id === '../components/Layout') return { MainLayout: ({ children }) => children };
      return require(id);
    },
  });
  return renderToStaticMarkup(React.createElement(exports.default));
}
for (const state of [undefined, null, {}, { booking: {} }, { booking: { booking_trx_id: {} } }, { booking: { booking_trx_id: 'TEST', grand_total: 'bad' } }]) {
  const html = loadPage('SuccessBooking', state);
  assert.match(html, /Konfirmasi booking tidak tersedia/);
  assert.doesNotMatch(html, /Booking Berhasil/);
}
for (const booking of [{ booking_trx_id: 'TEST', grand_total: 0 }, { data: { booking_trx_id: 'TEST', grand_total: '12000' } }]) {
  const html = loadPage('SuccessBooking', { booking });
  assert.match(html, /Booking Berhasil/);
  assert.match(html, /TEST/);
  assert.doesNotMatch(html, /NaN/);
}
assert.match(loadPage('BrandDetails'), /browse-product\?brand=brand\+%26\+lens/);
assert.match(loadPage('SubCategoryDetails'), /browse-product\?subcategory=brand\+%26\+lens/);
assert.match(loadPage('CheckBooking'), /belum tersedia/);
assert.match(loadPage('CheckBooking'), /https:\/\/wa.me\/6281212349564/);
assert.match(fs.readFileSync('src/App.tsx', 'utf8'), /path="\*"/);
console.log('Regression checks passed: existing filters/alerts/navigation, catalogue redirects, unavailable lookup, success state validation, catchall.');

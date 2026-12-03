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
function declaration(file, name) {
  const text = fs.readFileSync(file, 'utf8');
  const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let found;
  function walk(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === name) found = node.initializer.getText(ast);
    ts.forEachChild(node, walk);
  }
  walk(ast);
  assert.ok(found, `Missing declaration: ${name}`);
  return ts.transpileModule(`const value = ${found.replaceAll('import.meta.env.DEV', 'false')};`, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText + '\nvalue;';
}
const browseFile = 'src/pages/BrowseProduct.tsx';
const silentConsole = { log() {}, error() {} };
const context = {
  URLSearchParams, AbortController, console: silentConsole,
  filter, priceRange: { min: 100, max: 500 }, sort: 'price', order: 'desc', pageSize: 2,
  useCallback: fn => fn, safeForEach: (items, fn) => items.forEach(fn),
};
const build = vm.runInNewContext(declaration(browseFile, 'buildParams'), context);
assert.deepEqual(build(3).getAll('category'), ['camera', 'lens']);
assert.equal(build(3).get('filter_logic'), 'or');
assert.equal(build(3).get('price_min'), '100');
assert.equal(build(3).get('page'), '3');
assert.equal(build(3).get('order'), 'desc');
assert.equal(build(1, { ...filter, brand: [] }, null).has('price_min'), false);
assert.equal(build(1, { ...filter, brand: [] }, null).get('filter_logic'), 'and');

const priceState = declaration(browseFile, '[priceRange, setPriceRange]');
const restored = vm.runInNewContext(priceState, {
  params: new URLSearchParams('price_min=100&price_max=500'),
  useState: value => typeof value === 'function' ? value() : value,
});
assert.equal(restored?.min, 100, 'N10: reload must restore minimum price from URL');
assert.equal(restored?.max, 500, 'N10: reload must restore maximum price from URL');
for (const query of ['', 'price_min=bad&price_max=500', 'price_min=-1&price_max=500', 'price_min=600&price_max=500', 'price_min=0&price_max=Infinity']) {
  assert.equal(vm.runInNewContext(priceState, {
    params: new URLSearchParams(query), useState: value => typeof value === 'function' ? value() : value,
  }), null, `N10: invalid range ${query}`);
}

const bookingAst = ts.createSourceFile('BookProduct.tsx', booking, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let calculations = [];
function findCalculations(node) {
  if (ts.isVariableStatement(node) && node.declarationList.declarations.some(d => ['unitPrice', 'subTotal', 'grandTotal'].includes(d.name.getText(bookingAst)))) calculations.push(node.getText(bookingAst));
  ts.forEachChild(node, findCalculations);
}
findCalculations(bookingAst);
const calculate = new Function('product', 'formData', `${calculations.join('\n')} return { subTotal, grandTotal };`);
for (const [quantity, duration, subtotal, total] of [['2', '3', 200000, 600000], ['4', '3', 400000, 1200000], ['4', '1', 400000, 400000], ['', '1', 0, 0], ['4', '', 400000, 0]]) {
  assert.deepEqual(calculate({ price: '100000' }, { quantity, duration }), { subTotal: subtotal, grandTotal: total });
}

async function paginationChecks() {
  let products = [], page = 1, hasMore = true;
  const calls = [];
  const scope = {
    ...context, buildParams: build, productAbortRef: { current: null },
    axiosInstance: { get: async (url, options) => {
      calls.push({ url, params: options.params });
      const p = Number(options.params.page);
      return { data: { data: [{ id: p, price: 100 }], meta: { last_page: 2, min_price: 100, max_price: 500 } } };
    } },
    setLoading() {}, setLoadingMore() {}, setPriceBounds() {}, setTotalPages() {}, setError() {},
    setHasMore: value => { hasMore = value; },
    setProducts: value => { products = typeof value === 'function' ? value(products) : value; },
    setPage: value => { page = value; },
  };
  const fetchProducts = vm.runInNewContext(declaration(browseFile, 'fetchProducts').replaceAll('import.meta.env.DEV', 'false'), scope);
  await fetchProducts(1, false);
  const loadMore = () => vm.runInNewContext(declaration(browseFile, 'loadMoreProducts'), { hasMore, loadingMore: false, page, fetchProducts })();
  loadMore();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(products.map(p => p.id).join(','), '1,2', 'P07: page two appends rather than replacing');
  assert.equal(page, 2);
  assert.equal(hasMore, false);
  loadMore();
  assert.equal(calls.length, 2, 'P07: last page must stop further requests');
  await fetchProducts(1, false);
  assert.equal(products.map(p => p.id).join(','), '1', 'P07: changed filters replace accumulated pages');
  assert.equal(page, 1);
  assert.equal(hasMore, true);
  assert.equal(calls[1].params.category.length, 2);
  console.log('Regression checks passed: existing checks; N12 quantity/duration totals; N10 repeated filters, OR/AND, price reset/reload; P07 append, terminal page, replacement. No network or booking writes.');
}
paginationChecks().catch(error => { console.error(error); process.exitCode = 1; });

import { addItem, MAX_QTY, MIN_QTY, removeItem, summarize } from './cart.js';
import { filterProducts } from './search.js';
import { loadCart, saveCart } from './storage.js';

const productList = document.querySelector('ul#products');
const productMessage = document.querySelector('#message');
const productCount = document.querySelector('#count');
const searchInput = document.querySelector('#search');
const resetButton = document.querySelector('#reset');
const cartList = document.querySelector('#cart');
const summary = document.querySelector('#summary');
const state = { cart: [], products: [] };

function createProductCard(product) {
  const card = document.createElement('li');
  card.className = 'product-card';

  const image = document.createElement('img');
  image.className = 'product-art';
  image.src = new URL(product.image, import.meta.url).href;
  image.setAttribute('alt', `${product.name} 상품 사진`);
  image.loading = 'lazy';
  image.decoding = 'async';

  const info = document.createElement('div');
  info.className = 'product-info';

  const nameGroup = document.createElement('div');
  const name = document.createElement('h3');
  name.className = 'product-name';
  name.textContent = product.name;

  const id = document.createElement('span');
  id.className = 'product-id';
  id.textContent = product.id;

  const price = document.createElement('p');
  price.className = 'product-price';
  price.textContent = `${product.price.toLocaleString('ko-KR')}원`;

  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'product-button';
  addButton.textContent = `${product.name} 담기`;
  addButton.addEventListener('click', () => {
    update(() => addItem(state.cart, product.id, 1));
  });

  nameGroup.append(name, id);
  info.append(nameGroup, price);
  card.append(image, info, addButton);
  return card;
}

function renderProducts(products) {
  productList.replaceChildren(...products.map(createProductCard));
  productCount.textContent = `상품 ${products.length}개`;
}

function renderCart() {
  const totals = summarize(state.cart, state.products);
  const rows = state.cart.map((item) => {
    const product = state.products.find(({ id }) => id === item.productId);
    const row = document.createElement('li');
    const description = document.createElement('span');
    description.textContent = `${product.name} - ${product.price.toLocaleString('ko-KR')}원`;

    const quantityId = `cart-quantity-${product.id}`;
    const quantityLabel = document.createElement('label');
    quantityLabel.htmlFor = quantityId;
    quantityLabel.textContent = `${product.name} 수량`;

    const quantityInput = document.createElement('input');
    quantityInput.id = quantityId;
    quantityInput.type = 'number';
    quantityInput.min = MIN_QTY;
    quantityInput.max = MAX_QTY;
    quantityInput.step = 1;
    quantityInput.value = item.quantity;
    quantityInput.addEventListener('change', () => {
      update(() => {
        const cartItem = state.cart.find(({ productId }) => productId === item.productId);
        cartItem.quantity = parseInt(quantityInput.value, 10);
        return state.cart;
      });
    });

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.textContent = `${product.name} 삭제`;
    removeButton.addEventListener('click', () => {
      update(() => removeItem(state.cart, item.productId));
    });

    row.append(description, quantityLabel, quantityInput, removeButton);
    return row;
  });

  if (rows.length === 0) {
    const emptyRow = document.createElement('li');
    emptyRow.textContent = '장바구니가 비어 있습니다.';
    rows.push(emptyRow);
  }

  cartList.replaceChildren(...rows);
  summary.textContent = `소계 ${totals.subtotal.toLocaleString('ko-KR')}원 · 배송비 ${totals.shipping.toLocaleString('ko-KR')}원 · 합계 ${totals.payable.toLocaleString('ko-KR')}원`;
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }

    productMessage.textContent = `${error.message} (${MIN_QTY}~${MAX_QTY} 사이의 정수만 입력할 수 있습니다)`;
    return;
  }

  saveCart(localStorage, state.cart);
  productMessage.textContent = '';
  renderCart();
}

async function showProducts() {
  try {
    const response = await fetch(new URL('./products.json', import.meta.url));
    if (!response.ok) {
      productMessage.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      productMessage.textContent = '상품 데이터 형식이 올바르지 않습니다.';
      return;
    }

    const originalProducts = products.filter(
      (product) => product && Number.isInteger(product.price) && product.price >= 0,
    );
    state.products = originalProducts;
    const restoredCart = loadCart(localStorage, originalProducts);
    state.cart = restoredCart.cart;
    renderProducts(originalProducts);
    renderCart();
    productMessage.textContent = restoredCart.warning
      || (originalProducts.length ? '' : '등록된 상품이 없습니다.');

    searchInput.addEventListener('input', () => {
      const filteredProducts = filterProducts(originalProducts, searchInput.value);
      renderProducts(filteredProducts);
      productMessage.textContent = filteredProducts.length
        ? ''
        : '검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.';
    });

    resetButton.addEventListener('click', () => {
      searchInput.value = '';
      productMessage.textContent = '';
      renderProducts(originalProducts);
    });
  } catch (error) {
    productMessage.textContent = '상품 데이터를 불러오지 못했습니다.';
    console.error('상품 데이터를 불러오는 중 오류가 발생했습니다.', error);
  }
}

showProducts();

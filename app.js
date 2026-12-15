import { filterProducts } from './search.js';

const productList = document.querySelector('ul#products');
const productMessage = document.querySelector('#message');
const searchInput = document.querySelector('#search');
const resetButton = document.querySelector('#reset');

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

  nameGroup.append(name, id);
  info.append(nameGroup, price);
  card.append(image, info, addButton);
  return card;
}

function renderProducts(products) {
  productList.replaceChildren(...products.map(createProductCard));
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
    renderProducts(originalProducts);
    productMessage.textContent = originalProducts.length ? '' : '등록된 상품이 없습니다.';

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

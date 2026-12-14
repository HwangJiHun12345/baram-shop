const productList = document.querySelector('#product-list');
const productStatus = document.querySelector('#product-status');

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  const image = document.createElement('img');
  image.className = 'product-art';
  image.src = product.image;
  image.alt = `${product.name} 상품 사진`;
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

  nameGroup.append(name, id);
  info.append(nameGroup, price);
  card.append(image, info);
  return card;
}

async function showProducts() {
  try {
    const response = await fetch('./products.json');
    if (!response.ok) {
      throw new Error(`상품 목록 요청에 실패했습니다. (${response.status})`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error('상품 목록 형식이 올바르지 않습니다.');
    }

    productList.replaceChildren(...products.map(createProductCard));
    productStatus.textContent = products.length ? '' : '등록된 상품이 없습니다.';
  } catch (error) {
    productStatus.textContent = '상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
    console.error('상품 목록을 불러오는 중 오류가 발생했습니다.', error);
  }
}

showProducts();

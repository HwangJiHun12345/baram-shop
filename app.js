const productList = document.querySelector('ul#products');
const productMessage = document.querySelector('#message');

function createProductCard(product) {
  const card = document.createElement('li');
  card.className = 'product-card';

  const image = document.createElement('img');
  image.className = 'product-art';
  image.src = product.image;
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

async function showProducts() {
  try {
    const response = await fetch('./products.json');
    if (!response.ok) {
      productMessage.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      productMessage.textContent = '상품 데이터 형식이 올바르지 않습니다.';
      return;
    }

    const validProducts = products.filter(
      (product) => product && Number.isInteger(product.price) && product.price >= 0,
    );
    productList.replaceChildren(...validProducts.map(createProductCard));
    productMessage.textContent = validProducts.length ? '' : '등록된 상품이 없습니다.';
  } catch (error) {
    productMessage.textContent = '상품 데이터를 불러오지 못했습니다.';
    console.error('상품 데이터를 불러오는 중 오류가 발생했습니다.', error);
  }
}

showProducts();

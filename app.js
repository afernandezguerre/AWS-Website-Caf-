// Lógica compartida por las páginas Products y Orders.
// Los productos se cargan desde products.json.

let products = [];
let cart = {}; // { idProducto: cantidad }

async function initProducts(withCart) {
  cart = {};
  if (products.length === 0) {
    try {
      const res = await fetch("products.json");
      products = await res.json();
    } catch (e) {
      document.getElementById("product-list").textContent =
        "No se pudieron cargar los productos (abre la web desde un servidor).";
      return;
    }
  }

  const search = document.getElementById("search");
  search.value = "";
  search.oninput = () => render(withCart, search.value);
  render(withCart, "");
}

function render(withCart, filter) {
  const list = document.getElementById("product-list");
  list.innerHTML = "";
  const text = filter.toLowerCase();

  products
    .filter(p => p.name.toLowerCase().includes(text))
    .forEach(p => {
      const div = document.createElement("div");
      div.className = "product";
      div.innerHTML = `
        <img src="${p.image}" alt="${p.name}">
        <div class="info">
          <h3>${p.name}</h3>
          <p>${p.description}</p>
          <p class="price">${p.price.toFixed(2)} €</p>
        </div>`;

      if (withCart) {
        const counter = document.createElement("div");
        counter.className = "counter";
        counter.innerHTML = `
          <button class="minus">-</button>
          <span>${cart[p.id] || 0}</span>
          <button class="plus">+</button>`;
        const span = counter.querySelector("span");
        counter.querySelector(".plus").onclick = () => change(p.id, 1, span);
        counter.querySelector(".minus").onclick = () => change(p.id, -1, span);
        div.appendChild(counter);
      }
      list.appendChild(div);
    });

  if (withCart) updateTotal();
}

function change(id, delta, span) {
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  span.textContent = cart[id];
  updateTotal();
}

function updateTotal() {
  const total = products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price, 0);
  document.getElementById("total").textContent = `Total: ${total.toFixed(2)} €`;
}

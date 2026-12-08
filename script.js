
const events = [
  {
    id: "concert01",
    name: "Live Music Experience",
    category: "Concert",
    date: "20 juin 2027",
    place: "Paris, France",
    price: 35,
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=700"
  },
  {
    id: "festival01",
    name: "Summer Festival",
    category: "Festival",
    date: "15 juillet 2027",
    place: "Lyon, France",
    price: 49,
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=700"
  },
  {
    id: "sport01",
    name: "Football Championship",
    category: "Sport",
    date: "10 août 2027",
    place: "Marseille, France",
    price: 25,
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=700"
  },
  {
    id: "show01",
    name: "Theatre Night",
    category: "Spectacle",
    date: "22 septembre 2027",
    place: "Bordeaux, France",
    price: 30,
    image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=700"
  },
  {
    id: "party01",
    name: "Electro Night",
    category: "Soirée",
    date: "5 octobre 2027",
    place: "Toulouse, France",
    price: 20,
    image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=700"
  }
];

let cart = [];

function renderEvents() {
  const search = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("category").value;

  const filtered = events.filter(event =>
    (event.name.toLowerCase().includes(search) ||
     event.place.toLowerCase().includes(search)) &&
    (category === "Tous" || event.category === category)
  );

  document.getElementById("event-counter").textContent =
    filtered.length + " événement(s)";

  document.getElementById("event-grid").innerHTML =
    filtered.map(event => `
      <article class="event-card">
        <img src="${event.image}" alt="${event.name}" loading="lazy">
        <div class="event-info">
          <span class="category">${event.category}</span>
          <h3>${event.name}</h3>
          <p>📅 ${event.date}</p>
          <p>📍 ${event.place}</p>
          <div class="event-bottom">
            <span class="price">${event.price} €</span>
            <button onclick="addToCart('${event.id}')">
              Ajouter +
            </button>
          </div>
        </div>
      </article>
    `).join("") || '<p class="empty">Aucun événement trouvé.</p>';
}

function addToCart(id) {
  const event = events.find(e => e.id === id);
  const item = cart.find(e => e.id === id);

  if (item) item.quantity++;
  else cart.push({...event, quantity: 1});

  updateCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cart-count").textContent = count;

  document.getElementById("cart-items").innerHTML =
    cart.map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <p>${item.quantity} × ${item.price} €</p>
        </div>
        <button onclick="removeItem('${item.id}')">Supprimer</button>
      </div>
    `).join("") || '<p class="empty">Votre panier est vide.</p>';

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("cart-total").textContent =
    total.toFixed(2).replace(".", ",") + " €";
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function openCart() {
  document.getElementById("cart-modal").style.display = "flex";
  updateCart();
}

function closeCart() {
  document.getElementById("cart-modal").style.display = "none";
}

async function checkout() {
  const message = document.getElementById("checkout-message");

  if (!cart.length) {
    message.textContent = "Votre panier est vide.";
    return;
  }

  message.textContent = "Connexion au paiement sécurisé...";

  try {
    const response = await fetch(
      "https://TON-BACKEND.onrender.com/api/create-checkout-session",
      {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity
          }))
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.url) {
      throw new Error(data.error || "Paiement indisponible.");
    }

    window.location.href = data.url;

  } catch (error) {
    message.textContent =
      "Paiement indisponible : " + error.message;
  }
}

renderEvents();
updateCart();

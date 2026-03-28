const simpleProducts = {
  fighter: { key: "fighter", name: "سمكة الفايتر", price: 2 },
  turtle: { key: "turtle", name: "سلحفاة الأذن الحمراء", price: 4 },
  turtleHouse: { key: "turtleHouse", name: "منزل السلحفاة", price: 2 },
  fishFood: { key: "fishFood", name: "أكل السمكة", price: 0.5 },
  turtleFood: { key: "turtleFood", name: "أكل السلحفاة", price: 0.5 },
};

const featuredOffer = {
  key: "turtleOffer",
  name: "عرض السلحفاة",
  price: 6,
};

const tankSizes = {
  small: { key: "small", name: "منزل سمكة صغير", price: 4 },
  medium: { key: "medium", name: "منزل سمكة متوسط", price: 6 },
  large: { key: "large", name: "منزل سمكة كبير", price: 8 },
};

const tankAddons = {
  spongebob: { key: "spongebob", name: "سبونج بوب", price: 1 },
  mermaid: { key: "mermaid", name: "حورية بحر", price: 1 },
  crab: { key: "crab", name: "سلطعون", price: 1 },
  house: { key: "house", name: "بيت سبونج بوب", price: 1 },
  gravel: { key: "gravel", name: "حصى", price: 1 },
};

const phoneNumber = "96899447115";
const simpleQuantities = {
  fighter: 1,
  turtle: 1,
  turtleHouse: 1,
  fishFood: 1,
  turtleFood: 1,
};
const tankState = {
  size: "small",
  quantity: 1,
  addons: { spongebob: 0, mermaid: 0, crab: 0, house: 0, gravel: 0 },
};
const offerState = {
  gravel: 0,
};
const cartLines = [];

const views = document.querySelectorAll(".view");
const tabButtons = document.querySelectorAll(".tab-button");
const viewLinks = document.querySelectorAll("[data-view-link]");
const cartBadge = document.getElementById("cartBadge");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");
const whatsappNumberLink = document.getElementById("whatsappNumberLink");
const whatsappDirectLink = document.getElementById("whatsappDirectLink");
const offerAddButton = document.getElementById("offerAddButton");
const offerGravelQty = document.getElementById("offerGravelQty");
const offerSummary = document.getElementById("offerSummary");
const tankToggleButton = document.getElementById("tankToggleButton");
const tankConfig = document.getElementById("tankConfig");
const tankSummary = document.getElementById("tankSummary");
const addTankButton = document.getElementById("addTankButton");

function formatPrice(value) {
  return `${value} ر.ع`;
}

function setActiveView(nextView) {
  views.forEach((view) => {
    view.classList.toggle("active", view.dataset.view === nextView);
  });

  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.viewLink === nextView);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function getCartTotal() {
  return cartLines.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
}

function getCartCount() {
  return cartLines.reduce((total, item) => total + item.quantity, 0);
}

function buildOrderMessage() {
  if (!cartLines.length) {
    return "السلام عليكم، أريد الاستفسار عن منتجات Maris Oman.";
  }

  const lines = ["السلام عليكم، هذا طلبي من Maris Oman:", ""];

  cartLines.forEach((item, index) => {
    lines.push(
      `${index + 1}- ${item.name}`,
      `الكمية: ${item.quantity}`,
      `السعر: ${formatPrice(item.unitPrice)}`,
      `المجموع الفرعي: ${formatPrice(item.unitPrice * item.quantity)}`,
      ""
    );
  });

  lines.push(`إجمالي الطلب: ${formatPrice(getCartTotal())}`);
  lines.push("الرجاء تأكيد الطلب وموعد الاستلام أو التوصيل.");

  return lines.join("\n");
}

function buildWhatsappUrl(message) {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}

function syncLinks() {
  const orderUrl = buildWhatsappUrl(buildOrderMessage());

  whatsappNumberLink.href = orderUrl;
  whatsappDirectLink.href = orderUrl;
}

function mergeCartLine(newLine) {
  const existing = cartLines.find(
    (line) => line.name === newLine.name && line.unitPrice === newLine.unitPrice
  );

  if (existing) {
    existing.quantity += newLine.quantity;
    return;
  }

  cartLines.push(newLine);
}

function renderCart() {
  cartBadge.textContent = getCartCount();
  cartTotal.textContent = formatPrice(getCartTotal());
  checkoutButton.disabled = cartLines.length === 0;

  if (!cartLines.length) {
    cartItems.innerHTML = '<p class="empty-state">السلة فارغة حاليًا.</p>';
    syncLinks();
    return;
  }

  cartItems.innerHTML = cartLines
    .map((item) => {
      return `
        <article class="cart-line">
          <div class="cart-line-main">
            <strong>${item.name}</strong>
            <span>الكمية: ${item.quantity} | السعر: ${formatPrice(item.unitPrice)}</span>
          </div>
          <strong>${formatPrice(item.unitPrice * item.quantity)}</strong>
          <button class="remove-button" type="button" data-remove-name="${item.name}" data-remove-price="${item.unitPrice}">
            حذف
          </button>
        </article>
      `;
    })
    .join("");

  syncLinks();
}

function updateSimpleQuantity(productKey, action) {
  simpleQuantities[productKey] =
    action === "increase"
      ? simpleQuantities[productKey] + 1
      : Math.max(1, simpleQuantities[productKey] - 1);

  document.getElementById(`qty-${productKey}`).textContent = simpleQuantities[productKey];
}

function updateTankQuantity(action) {
  tankState.quantity =
    action === "increase" ? tankState.quantity + 1 : Math.max(1, tankState.quantity - 1);

  document.getElementById("qty-tank").textContent = tankState.quantity;
  renderTankSummary();
}

function updateAddonQuantity(addonKey, action) {
  tankState.addons[addonKey] =
    action === "increase"
      ? tankState.addons[addonKey] + 1
      : Math.max(0, tankState.addons[addonKey] - 1);

  document.getElementById(`addon-${addonKey}`).textContent = tankState.addons[addonKey];
  renderTankSummary();
}

function updateOfferAddon(action) {
  offerState.gravel =
    action === "increase" ? offerState.gravel + 1 : Math.max(0, offerState.gravel - 1);

  offerGravelQty.textContent = offerState.gravel;
  renderOfferSummary();
}

function getTankCurrentTotal() {
  const sizeTotal = tankSizes[tankState.size].price * tankState.quantity;
  const addonsTotal = Object.entries(tankState.addons).reduce((sum, [key, quantity]) => {
    return sum + tankAddons[key].price * quantity;
  }, 0);

  return sizeTotal + addonsTotal;
}

function renderTankSummary() {
  tankSummary.textContent = `المجموع الحالي: ${formatPrice(getTankCurrentTotal())}`;
}

function renderOfferSummary() {
  const total = featuredOffer.price + offerState.gravel * tankAddons.gravel.price;
  offerSummary.textContent = `المجموع الحالي: ${formatPrice(total)}`;
}

function addSimpleProductToCart(productKey) {
  const product = simpleProducts[productKey];

  mergeCartLine({
    name: product.name,
    unitPrice: product.price,
    quantity: simpleQuantities[productKey],
  });

  renderCart();
}

function addTankToCart() {
  const selectedSize = tankSizes[tankState.size];

  mergeCartLine({
    name: selectedSize.name,
    unitPrice: selectedSize.price,
    quantity: tankState.quantity,
  });

  Object.entries(tankState.addons).forEach(([key, quantity]) => {
    if (quantity > 0) {
      mergeCartLine({
        name: tankAddons[key].name,
        unitPrice: tankAddons[key].price,
        quantity,
      });
    }
  });

  renderCart();
}

function addOfferToCart() {
  mergeCartLine({
    name: "عرض السلحفاة (سلحفاة + أكل السلحفاة + منزل السلحفاة)",
    unitPrice: featuredOffer.price,
    quantity: 1,
  });

  if (offerState.gravel > 0) {
    mergeCartLine({
      name: tankAddons.gravel.name,
      unitPrice: tankAddons.gravel.price,
      quantity: offerState.gravel,
    });
  }

  renderCart();
}

viewLinks.forEach((element) => {
  element.addEventListener("click", () => {
    setActiveView(element.dataset.viewLink);
  });
});

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    addSimpleProductToCart(button.dataset.product);
  });
});

document.querySelectorAll(".qty-button").forEach((button) => {
  button.addEventListener("click", () => {
    const { kind, action, product, addon } = button.dataset;

    if (kind === "simple") {
      updateSimpleQuantity(product, action);
    }

    if (kind === "tank") {
      updateTankQuantity(action);
    }

    if (kind === "addon") {
      updateAddonQuantity(addon, action);
    }

    if (kind === "offer-addon") {
      updateOfferAddon(action);
    }
  });
});

document.querySelectorAll('input[name="tankSize"]').forEach((input) => {
  input.addEventListener("change", () => {
    tankState.size = input.value;
    renderTankSummary();
  });
});

tankToggleButton.addEventListener("click", () => {
  tankConfig.classList.toggle("hidden");
  tankToggleButton.textContent = tankConfig.classList.contains("hidden") ? "فتح الخيارات" : "إخفاء الخيارات";
});

addTankButton.addEventListener("click", () => {
  addTankToCart();
});

offerAddButton.addEventListener("click", () => {
  addOfferToCart();
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-button");

  if (!removeButton) {
    return;
  }

  const name = removeButton.dataset.removeName;
  const price = Number(removeButton.dataset.removePrice);
  const itemIndex = cartLines.findIndex((item) => item.name === name && item.unitPrice === price);

  if (itemIndex >= 0) {
    cartLines.splice(itemIndex, 1);
    renderCart();
  }
});

checkoutButton.addEventListener("click", () => {
  if (checkoutButton.disabled) {
    return;
  }

  window.open(buildWhatsappUrl(buildOrderMessage()), "_blank", "noopener");
});

syncLinks();
renderTankSummary();
renderOfferSummary();
renderCart();

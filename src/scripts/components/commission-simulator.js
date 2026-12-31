// CommissionSimulator: recalcula comisión y valor a recibir mientras se escribe.
// Soporta varios simuladores por página y evita inicializar dos veces el mismo.
document.querySelectorAll("[data-commission-simulator]:not([data-simulator-ready])").forEach((root) => {
  const input = root.querySelector("[data-simulator-input]");
  const net = root.querySelector("[data-simulator-net]");
  const total = root.querySelector("[data-simulator-total]");
  const cta = root.querySelector("[data-simulator-cta]");
  const rates = Array.from(root.querySelectorAll("[data-simulator-rate]"));
  
  if (!input || !net || !rates.length) {
    return;
  }

  root.setAttribute("data-simulator-ready", "");

  const number = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
  const money = (value) => `$ ${number.format(value)}`;
  const digits = (text) => text.replace(/\D/g, "");

  const update = () => {
    // Conserva la posición del cursor al agregar los puntos de miles.
    const caret = digits(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
    const base = Number(digits(input.value).slice(0, 12));
    input.value = base ? number.format(base) : "";
    if (document.activeElement === input) {
      let position = 0;
      for (let seen = 0; position < input.value.length && seen < caret; position += 1) {
        if (/\d/.test(input.value[position])) seen += 1;
      }
      input.setSelectionRange(position, position);
    }

    let discount = 0;
    rates.forEach((item) => {
      const value = Math.round((base * Number(item.dataset.simulatorRate)) / 100);
      discount += value;
      item.textContent = money(value);
    });
    if (total) total.textContent = money(discount);
    net.textContent = money(base - discount);
    if (cta) {
      const detail = base ? ` ${cta.dataset.detail} ${money(base)}.` : "";
      const url = new URL(cta.href);
      url.search = `?text=${encodeURIComponent(cta.dataset.message + detail)}`;
      cta.href = url.href;
    }
  };

  input.addEventListener("input", update);
  update();
});

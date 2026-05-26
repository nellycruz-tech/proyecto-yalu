<svelte:options customElement="yalu-carrito" />

<script>
  import { onMount, onDestroy } from "svelte";

  let items = [];
  let panelAbierto = false;

  $: totalItems = items.reduce((s, i) => s + i.cantidad, 0);
  $: total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);

  function leer() {
    try {
      const data = localStorage.getItem("yalu_carrito");
      items = data ? JSON.parse(data) : [];
    } catch {
      items = [];
    }
  }

  function guardar() {
    localStorage.setItem("yalu_carrito", JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("yalu:carrito-sync"));
  }

  function agregarItem(detalle) {
    const existe = items.find((i) => i.id === detalle.id);
    if (existe) {
      existe.cantidad += detalle.cantidad ?? 1;
    } else {
      items = [...items, { ...detalle, cantidad: detalle.cantidad ?? 1 }];
    }
    guardar();
  }

  function incrementar(item) {
    item.cantidad++;
    items = items;
    guardar();
  }

  function decrementar(item) {
    if (item.cantidad > 1) {
      item.cantidad--;
    } else {
      eliminar(item);
      return;
    }
    items = items;
    guardar();
  }

  function eliminar(item) {
    items = items.filter((i) => i.id !== item.id);
    guardar();
  }
  function vaciarCarrito() {
    items = [];
    guardar();
  }
  function abrirPanel() {
    panelAbierto = true;
  }
  function cerrarPanel() {
    panelAbierto = false;
  }
  function irAlCheckout() {
    cerrarPanel();
    window.dispatchEvent(new CustomEvent("yalu:ir-checkout"));
    window.location.href = "/carrito";
  }
  function onImgError(e) {
    e.target.src = "/placeholder.png";
  }

  onMount(() => {
    leer();
    const sync = () => leer();
    const add = (e) => {
      if (e.detail) agregarItem(e.detail);
      setTimeout(leer, 80);
    };
    const open = () => (panelAbierto = true);

    window.addEventListener("yalu:carrito-sync", sync);
    window.addEventListener("yalu:agregar-carrito", add);
    window.addEventListener("yalu:abrir-carrito", open);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("yalu:carrito-sync", sync);
      window.removeEventListener("yalu:agregar-carrito", add);
      window.removeEventListener("yalu:abrir-carrito", open);
      window.removeEventListener("storage", sync);
    };
  });
</script>

{#if panelAbierto}
  <div 
    class="yc-overlay" 
    on:click={cerrarPanel} 
    on:keydown={(e) => e.key === 'Escape' && cerrarPanel()}
    role="button"
    tabindex="0"
    aria-label="Cerrar panel"
  ></div>
{/if}

<!-- DRAWER -->
<div
  class="yc-drawer"
  class:yc-drawer--open={panelAbierto}
  role="dialog"
  aria-modal="true"
  aria-label="Carrito de compras"
>
  <div class="yc-drawer-header">
    <div class="yc-header-left">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.6 8M7 13l-1-5m11 5l1.6 8M17 13l1-5M9 21a1 1 0 100-2 1 1 0 000 2zm6 0a1 1 0 100-2 1 1 0 000 2z"
        />
      </svg>
      <h2>Mi Carrito</h2>
      {#if totalItems > 0}
        <span class="yc-header-count">{totalItems}</span>
      {/if}
    </div>
    <button class="yc-close" on:click={cerrarPanel} aria-label="Cerrar carrito">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2.5"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
  </div>

  {#if items.length > 0}
    <div class="yc-items">
      {#each items as item (item.id)}
        <div class="yc-item">
          <div class="yc-item-img-wrap">
            <img
              src={item.imagen || "/placeholder.png"}
              alt={item.nombre}
              class="yc-item-img"
              on:error={onImgError}
            />
          </div>
          <div class="yc-item-info">
            <p class="yc-item-nombre">{item.nombre}</p>
            <p class="yc-item-precio">S/. {item.precio.toFixed(2)}</p>
            <div class="yc-item-actions">
              <div class="yc-qty">
                <button
                  class="yc-qty-btn"
                  on:click={() => decrementar(item)}
                  aria-label="Disminuir cantidad">−</button
                >
                <span class="yc-qty-val">{item.cantidad}</span>
                <button
                  class="yc-qty-btn"
                  on:click={() => incrementar(item)}
                  aria-label="Aumentar cantidad">+</button
                >
              </div>
              <button
                class="yc-remove"
                on:click={() => eliminar(item)}
                aria-label="Eliminar producto"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m-7 0a1 1 0 011-1h4a1 1 0 011 1m-6 0h6"
                  />
                </svg>
              </button>
            </div>
          </div>
          <div class="yc-item-subtotal">
            S/. {(item.precio * item.cantidad).toFixed(2)}
          </div>
        </div>
      {/each}
    </div>

    <div class="yc-drawer-footer">
      <div class="yc-summary">
        <div class="yc-summary-row">
          <span
            >Subtotal ({totalItems}
            {totalItems === 1 ? "producto" : "productos"})</span
          >
          <span>S/. {total.toFixed(2)}</span>
        </div>
        <div class="yc-divider"></div>
        <div class="yc-summary-row yc-summary-total">
          <span>Total</span>
          <span class="yc-total-valor">S/. {total.toFixed(2)}</span>
        </div>
      </div>
      <button class="yc-btn-checkout" on:click={irAlCheckout}>
        Proceder al pago
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2.5"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
      <button class="yc-btn-vaciar" on:click={vaciarCarrito}
        >Vaciar carrito</button
      >
    </div>
  {:else}
    <div class="yc-empty">
      <div class="yc-empty-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="48"
          height="48"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="1.2"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.6 8M7 13l-1-5m11 5l1.6 8M17 13l1-5M9 21a1 1 0 100-2 1 1 0 000 2zm6 0a1 1 0 100-2 1 1 0 000 2z"
          />
        </svg>
      </div>
      <p class="yc-empty-title">Tu carrito está vacío</p>
      <p class="yc-empty-sub">Agrega productos para comenzar tu compra</p>
      <button class="yc-btn-seguir" on:click={cerrarPanel}
        >Seguir comprando</button
      >
    </div>
  {/if}
</div>

<style>
  :host {
    font-family: "Inter", "Segoe UI", sans-serif;
    display: block;
  }

  /* ── OVERLAY ── */
  .yc-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    z-index: 9100;
    backdrop-filter: blur(3px);
    animation: fadeIn 0.25s ease;
  }
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  /* ── DRAWER ── */
  .yc-drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 400px;
    max-width: 95vw;
    background: #ffffff;
    box-shadow: -8px 0 40px rgba(0, 0, 0, 0.12);
    z-index: 9200;
    display: flex;
    flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.32s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 20px 0 0 20px;
    overflow: hidden;
  }
  .yc-drawer.yc-drawer--open {
    transform: translateX(0);
  }

  /* ── HEADER ── */
  .yc-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22px 20px 18px;
    border-bottom: 1px solid #f1f5f9;
    background: #fff;
  }
  .yc-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #111827;
  }
  .yc-header-left h2 {
    font-size: 17px;
    font-weight: 700;
    color: #111827;
    margin: 0;
    letter-spacing: -0.3px;
  }
  .yc-header-count {
    background: #fee2e2;
    color: #dc2626;
    border-radius: 999px;
    padding: 1px 8px;
    font-size: 11px;
    font-weight: 700;
  }
  .yc-close {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    color: #64748b;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition:
      background 0.15s,
      color 0.15s;
  }
  .yc-close:hover {
    background: #fee2e2;
    color: #dc2626;
    border-color: #fca5a5;
  }

  /* ── ITEMS LIST ── */
  .yc-items {
    flex: 1;
    overflow-y: auto;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    scrollbar-width: thin;
    scrollbar-color: #e2e8f0 transparent;
  }
  .yc-items::-webkit-scrollbar {
    width: 4px;
  }
  .yc-items::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 4px;
  }

  /* ── ITEM CARD ── */
  .yc-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px;
    border-radius: 14px;
    background: #f8fafc;
    border: 1px solid #f1f5f9;
    transition: box-shadow 0.2s;
  }
  .yc-item:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.07);
  }

  .yc-item-img-wrap {
    width: 68px;
    height: 68px;
    flex-shrink: 0;
    border-radius: 10px;
    overflow: hidden;
    background: #e2e8f0;
    border: 1px solid #e2e8f0;
  }
  .yc-item-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .yc-item-info {
    flex: 1;
    min-width: 0;
  }
  .yc-item-nombre {
    font-size: 13px;
    font-weight: 600;
    color: #1e293b;
    margin: 0 0 3px;
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .yc-item-precio {
    font-size: 13px;
    font-weight: 700;
    color: #dc2626;
    margin: 0 0 10px;
  }
  .yc-item-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .yc-qty {
    display: flex;
    align-items: center;
    gap: 0;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    background: #fff;
  }
  .yc-qty-btn {
    width: 28px;
    height: 28px;
    border: none;
    background: transparent;
    cursor: pointer;
    font-size: 15px;
    font-weight: 600;
    color: #475569;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.12s;
  }
  .yc-qty-btn:hover {
    background: #f1f5f9;
    color: #dc2626;
  }
  .yc-qty-val {
    min-width: 28px;
    text-align: center;
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
    border-left: 1px solid #e2e8f0;
    border-right: 1px solid #e2e8f0;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .yc-remove {
    background: none;
    border: 1px solid #e2e8f0;
    color: #94a3b8;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition:
      background 0.15s,
      color 0.15s,
      border-color 0.15s;
    margin-left: 2px;
  }
  .yc-remove:hover {
    background: #fee2e2;
    color: #dc2626;
    border-color: #fca5a5;
  }

  .yc-item-subtotal {
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
    white-space: nowrap;
    align-self: center;
  }

  /* ── FOOTER ── */
  .yc-drawer-footer {
    padding: 16px 20px 28px;
    border-top: 1px solid #f1f5f9;
    display: flex;
    flex-direction: column;
    gap: 10px;
    background: #fff;
  }
  .yc-summary {
    background: #f8fafc;
    border-radius: 12px;
    padding: 12px 14px;
    margin-bottom: 2px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .yc-summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    color: #64748b;
  }
  .yc-divider {
    height: 1px;
    background: #e2e8f0;
  }
  .yc-summary-total {
    font-size: 15px;
    font-weight: 700;
    color: #1e293b;
  }
  .yc-total-valor {
    font-size: 20px;
    font-weight: 800;
    color: #dc2626;
  }

  .yc-btn-checkout {
    width: 100%;
    padding: 14px 20px;
    border-radius: 12px;
    background: linear-gradient(135deg, #ef4444, #dc2626);
    color: white;
    border: none;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    box-shadow: 0 4px 14px rgba(220, 38, 38, 0.35);
    transition:
      opacity 0.15s,
      transform 0.15s,
      box-shadow 0.15s;
    letter-spacing: -0.2px;
  }
  .yc-btn-checkout:hover {
    opacity: 0.93;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(220, 38, 38, 0.45);
  }
  .yc-btn-checkout:active {
    transform: translateY(0);
  }

  .yc-btn-vaciar {
    width: 100%;
    padding: 10px;
    border-radius: 10px;
    background: none;
    color: #94a3b8;
    border: 1px solid #e2e8f0;
    font-size: 13px;
    cursor: pointer;
    transition:
      color 0.15s,
      border-color 0.15s,
      background 0.15s;
  }
  .yc-btn-vaciar:hover {
    color: #dc2626;
    border-color: #fca5a5;
    background: #fff5f5;
  }

  /* ── EMPTY STATE ── */
  .yc-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 40px 32px;
    text-align: center;
  }
  .yc-empty-icon {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: #f8fafc;
    border: 2px dashed #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #cbd5e1;
    margin-bottom: 4px;
  }
  .yc-empty-title {
    font-size: 16px;
    font-weight: 700;
    color: #1e293b;
    margin: 0;
  }
  .yc-empty-sub {
    font-size: 13px;
    color: #94a3b8;
    margin: 0;
    line-height: 1.5;
  }
  .yc-btn-seguir {
    margin-top: 8px;
    padding: 10px 24px;
    border-radius: 10px;
    background: #fff;
    border: 1.5px solid #dc2626;
    color: #dc2626;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition:
      background 0.15s,
      color 0.15s;
  }
  .yc-btn-seguir:hover {
    background: #dc2626;
    color: #fff;
  }
</style>
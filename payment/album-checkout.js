(() => {
  const base = 'https://classiiee-cookiiee-media.classiieecookiiee.workers.dev';
  const message = document.getElementById('payment-message');
  const container = document.getElementById('album-paypal');
  const delivery = document.getElementById('album-delivery');
  const download = document.getElementById('album-download');
  const album = 'cc-roots-royalty-album';
  const otherKeys = ['cc-demo-vendor-guide','cc-real-estate','cc-finance','cc-contracts','cc-healthcare','cc-counsel','cc-tech','cc-manifest','cc-ownership','cc-millionaire','cc-business-toolkit'];
  const onlyAlbum = sessionStorage.getItem(album) === '1' && otherKeys.every(key => sessionStorage.getItem(key) !== '1');
  if (!onlyAlbum) return;
  async function api(path, data) {
    const response = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Checkout could not be completed');
    return result;
  }
  fetch(base + '/album/checkout/config').then(r => r.json()).then(config => {
    if (!config.enabled || config.price !== '49.99' || !config.clientId) return;
    const sdk = document.createElement('script');
    sdk.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(config.clientId) + '&currency=USD&intent=capture';
    sdk.onload = () => {
      container.hidden = false;
      message.textContent = 'Pay securely with PayPal. Your full album download will appear after payment is confirmed.';
      window.paypal.Buttons({
        createOrder: async () => (await api('/album/checkout/order')).id,
        onApprove: async ({ orderID }) => {
          try {
            message.textContent = 'Confirming payment…';
            const result = await api('/album/checkout/capture', { orderId: orderID });
            download.href = result.downloadUrl;
            delivery.hidden = false;
            container.hidden = true;
            message.textContent = 'Your payment is complete.';
            sessionStorage.removeItem(album);
          } catch (error) { message.textContent = error.message + '. Please contact support with your PayPal order number.'; }
        },
        onError: () => { message.textContent = 'Checkout could not be completed. Please try again or contact support.'; }
      }).render(container);
    };
    sdk.onerror = () => { message.textContent = 'PayPal checkout is temporarily unavailable.'; };
    document.head.append(sdk);
  }).catch(() => { message.textContent = 'Album checkout is temporarily unavailable.'; });
})();

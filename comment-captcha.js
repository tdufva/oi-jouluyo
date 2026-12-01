import './assets/vendor/altcha/altcha.min.js';
import './assets/vendor/altcha/fi.js';
import './assets/vendor/altcha/sv.js';

export async function prepare(widget, language, endpoint, publishableKey) {
  await customElements.whenDefined('altcha-widget');
  const challenge = new URL(endpoint + '/captcha');
  challenge.searchParams.set('day', widget.dataset.day);
  widget.configure({
    challenge: challenge.href, language, workers: 1, auto: 'off',
    humanInteractionSignature: false, minDuration: 400,
    validationMessage: language === 'sv' ? 'Bekräfta först att du inte är en robot.' : 'Vahvista ensin, ettet ole robotti.',
    fetch: (input, options = {}) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      if (url.origin !== challenge.origin) throw new Error('Unexpected verification origin');
      const headers = new Headers(options.headers);
      headers.set('apikey', publishableKey);
      return fetch(input, {...options, headers});
    },
  });
}

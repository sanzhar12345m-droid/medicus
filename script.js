(function () {
  const whatsapps = document.querySelectorAll('.js-whatsapp');

  whatsapps.forEach((link) => {
    link.addEventListener('click', function () {
      const position = this.dataset.ctaPosition || 'unknown';
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', {
          content_name: 'Clinic advertorial whatsapp',
          content_category: 'Clinic leadgen',
          cta_position: position,
          destination: 'whatsapp'
        });
      }
    });
  });
})();

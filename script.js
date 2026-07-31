(function () {
  'use strict';

  const WEBHOOK_URL = 'https://hook.eu1.make.com/4324g74g89ix135vhwoam638vm6ev75z';
  const modal = document.getElementById('lead-modal');
  const form = document.getElementById('lead-form');
  const formContent = document.getElementById('lead-form-content');
  const successContent = document.getElementById('lead-success');
  const status = document.getElementById('lead-form-status');
  const submitButton = form.querySelector('.lead-submit');
  const openButtons = document.querySelectorAll('.js-open-form');
  const closeButtons = modal.querySelectorAll('[data-close-modal]');

  let lastFocusedElement = null;
  let currentCtaPosition = 'unknown';

  function openModal(button) {
    lastFocusedElement = document.activeElement;
    currentCtaPosition = button?.dataset?.ctaPosition || 'unknown';
    modal.hidden = false;
    formContent.hidden = false;
    successContent.hidden = true;
    status.textContent = '';
    status.className = 'lead-form-status';
    document.body.classList.add('modal-open');

    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      const firstInput = form.querySelector('input:not([tabindex="-1"])');
      if (firstInput) firstInput.focus();
    });
  }

  function closeModal() {
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      modal.hidden = true;
      formContent.hidden = false;
      successContent.hidden = true;
      form.reset();
      clearValidation();
      if (lastFocusedElement) lastFocusedElement.focus();
    }, 160);
  }

  function clearValidation() {
    form.querySelectorAll('.lead-field').forEach((field) => field.classList.remove('has-error'));
  }

  function validateForm() {
    clearValidation();
    let valid = true;

    form.querySelectorAll('.lead-field input').forEach((input) => {
      const value = input.value.trim();
      let fieldValid = value.length > 0;

      if (input.name === 'phone') {
        fieldValid = value.replace(/\D/g, '').length >= 10;
      }

      if (!fieldValid) {
        input.closest('.lead-field').classList.add('has-error');
        valid = false;
      }
    });

    if (!valid) {
      const firstError = form.querySelector('.lead-field.has-error input');
      if (firstError) firstError.focus();
    }

    return valid;
  }

  function setLoading(isLoading) {
    submitButton.disabled = isLoading;
    submitButton.classList.toggle('is-loading', isLoading);
  }

  openButtons.forEach((button) => {
    button.addEventListener('click', () => openModal(button));
  });

  closeButtons.forEach((button) => {
    button.addEventListener('click', closeModal));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      input.closest('.lead-field')?.classList.remove('has-error');
      status.textContent = '';
      status.className = 'lead-form-status';
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const honeypot = form.elements.website.value.trim();
    if (honeypot) {
      form.reset();
      return;
    }

    const payload = new URLSearchParams({
      clinic: form.elements.clinic.value.trim(),
      city: form.elements.city.value.trim(),
      phone: form.elements.phone.value.trim(),
      source: 'advertorial_site',
      cta_position: currentCtaPosition
    });

    setLoading(true);
    status.textContent = 'Отправляем заявку...';

    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: payload,
        keepalive: true,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }
      });

      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', {
          content_name: 'Clinic advertorial form',
          content_category: 'Clinic leadgen',
          cta_position: currentCtaPosition
        });
      }

      formContent.hidden = true;
      successContent.hidden = false;
      form.reset();
      const successButton = successContent.querySelector('button');
      if (successButton) successButton.focus();
    } catch (error) {
      status.textContent = 'Не получилось отправить заявку. Проверьте интернет и попробуйте ещё раз.';
      status.className = 'lead-form-status is-error';
    } finally {
      setLoading(false);
    }
  });
})();

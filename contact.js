'use strict';
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = String(data.get('subject')).replace(/[\r\n]/g, ' ');
    const body = ['Name: '+data.get('name'), 'Email: '+data.get('email'), 'Company: '+data.get('company'), '', data.get('message')].join('\n');
    document.getElementById('contact-status').textContent = 'Review and send the draft in your email app. If it does not open, use the email link above.';
    window.location.href = 'mailto:balamuraleekrishnacm@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
  form.hidden = false;
}

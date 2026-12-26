(() => {
  const views = [...document.querySelectorAll('.view')];
  const navButtons = [...document.querySelectorAll('.nav-icon')];
  const canonical = document.querySelector('#canonical-link');
  if (canonical && location.hostname) canonical.href = location.origin + location.pathname;
  function showView(id, updateHash = true) {
    const target = document.getElementById(id);
    if (!target || !target.classList.contains('view')) return;
    views.forEach(view => {
      const selected = view === target;
      view.classList.toggle('active', selected);
      view.hidden = !selected;
      view.setAttribute('aria-hidden', String(!selected));
    });
    navButtons.forEach(button => {
      const selected = button.dataset.go === id;
      button.classList.toggle('active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    document.body.classList.toggle('contact-view', id === 'contact');
    window.dispatchEvent(new Event('siteviewchange'));
    if (updateHash) history.replaceState(null, '', `#${id}`);
    window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }

  document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      const program = button.dataset.program;
      showView(button.dataset.go);
      if (program) document.querySelector('#program').value = program;
    });
  });
  const initial = location.hash.slice(1);
  showView(document.getElementById(initial)?.classList.contains('view') ? initial : 'home', false);
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (document.getElementById(id)?.classList.contains('view')) showView(id, false);
  });

  const dialog = document.querySelector('#lightbox');
  const galleryHost = document.querySelector('#public-gallery');
  const galleryViewport = document.querySelector('#gallery-viewport');
  const galleryPagination = document.querySelector('#gallery-pagination');
  const galleryPrevious = document.querySelector('[data-gallery-prev]');
  const galleryNext = document.querySelector('[data-gallery-next]');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let currentGallerySlide = 0;
  let galleryAutoplayEnabled = true;
  let galleryAutoplayTimer;
  function syncGalleryAutoplay() {
    window.clearTimeout(galleryAutoplayTimer);
    const slideCount = galleryHost.querySelectorAll('.gallery-item').length;
    if (!galleryAutoplayEnabled || document.hidden || slideCount < 2 || !document.querySelector('#gallery').classList.contains('active')) return;
    galleryAutoplayTimer = window.setTimeout(() => {
      goToGallerySlide((currentGallerySlide + 1) % slideCount, false);
      syncGalleryAutoplay();
    }, 5000);
  }
  function pauseGalleryAutoplay() {
    galleryAutoplayEnabled = false;
    syncGalleryAutoplay();
  }
  function updateGalleryControls() {
    const slides = [...galleryHost.querySelectorAll('.gallery-item')];
    if (!slides.length) return;
    const viewportWidth = galleryViewport.clientWidth;
    currentGallerySlide = viewportWidth
      ? Math.max(0, Math.min(slides.length - 1, Math.round(galleryViewport.scrollLeft / viewportWidth)))
      : 0;
    galleryPrevious.disabled = currentGallerySlide === 0;
    galleryNext.disabled = currentGallerySlide === slides.length - 1;
    [...galleryPagination.children].forEach((dot, index) => {
      if (index === currentGallerySlide) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function renderGallery(items) {
    const galleryItems = items.map((item, index) => index === 1 ? {
      ...item,
      title: 'Corporate Fleet',
      description: 'Professional learning and knowledge sharing in a structured setting.'
    } : item);
    galleryHost.innerHTML = galleryItems.length ? galleryItems.map((item, index) => `<button class="gallery-item" type="button" aria-label="Photo ${index + 1} of ${galleryItems.length}: ${escapeHTML(item.title)}" data-full="${escapeHTML(item.image_url)}"><img src="${escapeHTML(item.image_url)}" alt="${escapeHTML(item.title)} at Vamana Training Academy" loading="lazy"><span>${escapeHTML(item.title)}<small>${escapeHTML(item.description)}</small></span></button>`).join('') : '<p class="gallery-loading">New gallery photographs will appear here soon.</p>';
    galleryPagination.innerHTML = galleryItems.map((item, index) => `<button type="button" aria-label="Show photo ${index + 1}: ${escapeHTML(item.title)}"></button>`).join('');
    galleryPrevious.hidden = galleryNext.hidden = galleryItems.length < 2;
    galleryPagination.hidden = galleryItems.length < 2;
    currentGallerySlide = 0;
    updateGalleryControls();
    syncGalleryAutoplay();
  }
  function goToGallerySlide(index, manual = true) {
    const slides = galleryHost.querySelectorAll('.gallery-item');
    if (!slides.length) return;
    if (manual) pauseGalleryAutoplay();
    const target = Math.max(0, Math.min(slides.length - 1, index));
    galleryViewport.scrollTo({
      left: target * galleryViewport.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }
  if (galleryHost) {
    fetch('./api/gallery').then(r => r.ok ? r.json() : Promise.reject()).then(data => {
      const items = data.items || [];
      renderGallery(items);
    }).catch(() => {
      const localItems = [
        ['Professional Connections','A team moment from a professional industry gathering.'],
        ['Corporate Fleet','Professional learning and knowledge sharing in a structured setting.'],
        ['Learning in Action','An instructor-led learning session.'],
        ['Expert Instruction','Guidance through key learning topics.'],
        ['Our Training Community','A group moment from the academy.'],
        ['Classroom Exchange','Learning through discussion and shared experience.'],
        ['Focused Learning','A structured training activity.'],
        ['Knowledge in Practice','Candidates working through learning materials.']
      ];
      renderGallery(localItems.map((item, index) => ({
        title: item[0],
        description: item[1],
        image_url: `./assets/gallery-${String(index + 1).padStart(2,'0')}.jpg`
      })));
    });
  }
  galleryPrevious.addEventListener('click', () => goToGallerySlide(currentGallerySlide - 1));
  galleryNext.addEventListener('click', () => goToGallerySlide(currentGallerySlide + 1));
  galleryPagination.addEventListener('click', event => {
    const dot = event.target.closest('button');
    if (dot) goToGallerySlide([...galleryPagination.children].indexOf(dot));
  });
  galleryViewport.addEventListener('pointerdown', pauseGalleryAutoplay, {passive:true});
  galleryViewport.addEventListener('wheel', event => {
    if (event.deltaX) pauseGalleryAutoplay();
  }, {passive:true});
  document.addEventListener('visibilitychange', syncGalleryAutoplay);
  window.addEventListener('siteviewchange', syncGalleryAutoplay);
  galleryViewport.addEventListener('scroll', () => window.requestAnimationFrame(updateGalleryControls), {passive:true});
  galleryViewport.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToGallerySlide(currentGallerySlide - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToGallerySlide(currentGallerySlide + 1);
    }
  });
  galleryHost?.addEventListener('click', event => {
    const button = event.target.closest('.gallery-item'); if (!button) return;
    const img = dialog.querySelector('img'); img.src = button.dataset.full; img.alt = button.querySelector('img').alt; dialog.showModal();
  });
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  const form = document.querySelector('#inquiry-form');
  const status = document.querySelector('#form-status');
  const whatsappNumber = '919843290789';
  const academyEmail = 'vamanatrainingacademy@gmail.com';
  function getInquiry() {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const email = String(data.get('email') || '').trim();
    const program = String(data.get('program') || '').trim();
    const age = String(data.get('age') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (!name || !phone || !program) {
      status.textContent = 'Please enter your name, phone number and preferred training program.';
      status.className = 'form-status error';
      (!name ? document.querySelector('#full-name') : !phone ? document.querySelector('#phone') : document.querySelector('#program')).focus();
      return null;
    }
    if (!/^[+()\-\s\d]{7,20}$/.test(phone)) {
      status.textContent = 'Please enter a valid phone number.';
      status.className = 'form-status error';
      form.phone.focus(); return null;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = 'Please enter a valid email address or leave it blank.';
      status.className = 'form-status error';
      form.email.focus(); return null;
    }
    return {name, phone, email, age, program, message};
  }
  function inquiryText(d) {
    const submittedAt = new Date();
    const enquiryId = `VTA-${submittedAt.getTime().toString(36).toUpperCase()}`;
    const dateOptions = {timeZone:'Asia/Kolkata', day:'2-digit', month:'long', year:'numeric'};
    const timeOptions = {timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', hour12:true};
    const date = new Intl.DateTimeFormat('en-IN', dateOptions).format(submittedAt);
    const time = new Intl.DateTimeFormat('en-IN', timeOptions).format(submittedAt);
    return `VAMANA TRAINING ACADEMY
Professional Driver Training

NEW ENQUIRY

Enquiry ID: ${enquiryId}
Date: ${date}
Time: ${time} IST

Full Name: ${d.name}

Age: ${d.age || 'Not provided'}

Phone Number: ${d.phone}

Email Address: ${d.email || 'Not provided'}

Interested Training Program: ${d.program}

Message:
${d.message || 'Not provided'}

This is an automated enquiry from
www.vamanatrainingacademy.com`;
  }
  document.querySelector('#send-whatsapp').addEventListener('click', () => {
    const data = getInquiry(); if (!data) return;
    status.textContent = 'WhatsApp is opening with your inquiry. Review it and press Send in WhatsApp.';
    status.className = 'form-status';
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(inquiryText(data))}`, '_blank', 'noopener,noreferrer');
  });
  document.querySelector('#send-email').addEventListener('click', () => {
    const data = getInquiry(); if (!data) return;
    status.textContent = 'Gmail is opening with the inquiry. Review it and press Send in Gmail.';
    status.className = 'form-status';
    const subject = `Training Inquiry — ${data.program}`;
    const composeUrl = new URL('https://mail.google.com/mail/');
    composeUrl.searchParams.set('view', 'cm');
    composeUrl.searchParams.set('fs', '1');
    composeUrl.searchParams.set('to', academyEmail);
    composeUrl.searchParams.set('su', subject);
    composeUrl.searchParams.set('body', inquiryText(data));
    window.open(composeUrl.toString(), '_blank', 'noopener,noreferrer');
  });
})();

/**
 * WanderLux Travel Agency - Master Interactive Controller
 * Features:
 *  1. Mobile Navigation Toggle
 *  2. Dynamic Hero Image/Banner Slider
 *  3. Scroll-triggered Reveal Animations (Intersection Observer API)
 *  4. Trip Cost Calculation Engine with Exact Brief Formula
 *  5. Appointment Form Client-Side Validation
 *  6. Direct Real-Time Email Dispatch (Fetch API + Fallback Handler)
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================
     1. Mobile Navigation Menu Toggle
     ========================================== */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      hamburgerBtn.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('open');
      hamburgerBtn.innerHTML = navMenu.classList.contains('open') ? '✕' : '☰';
    });
  }

  /* ==========================================
     2. Rotating Hero Banner Slider
     ========================================== */
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider-dot');
  let currentSlide = 0;
  let slideInterval;

  function showSlide(index) {
    slides.forEach((slide) => slide.classList.remove('active'));
    dots.forEach((dot) => dot.classList.remove('active'));

    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    if (dots.length > 0) {
      dots[currentSlide].classList.add('active');
    }
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  if (slides.length > 0) {
    slideInterval = setInterval(nextSlide, 5000);

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        clearInterval(slideInterval);
        showSlide(idx);
        slideInterval = setInterval(nextSlide, 5000);
      });
    });
  }

  /* ==========================================
     3. Scroll-Activated Animations
     ========================================== */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback for legacy browsers
    revealElements.forEach((el) => el.classList.add('active'));
  }

  /* ==========================================
     4. Trip Cost Calculator Engine
     ========================================== */
  const tripForm = document.getElementById('tripCostCalculatorForm');
  if (tripForm) {
    tripForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const destinationSelect = document.getElementById('calcDestination');
      const travellersInput = document.getElementById('calcTravellers');
      const daysInput = document.getElementById('calcDays');
      const travelStyleInput = document.querySelector('input[name="travelStyle"]:checked');

      const destinationName = destinationSelect.options[destinationSelect.selectedIndex].text.split('(')[0].trim();
      const baseDailyRate = parseFloat(destinationSelect.value);
      const travellers = parseInt(travellersInput.value, 10);
      const days = parseInt(daysInput.value, 10);
      const styleMultiplier = travelStyleInput ? parseFloat(travelStyleInput.value) : 1.0;
      const styleLabel = travelStyleInput ? travelStyleInput.getAttribute('data-label') : 'Standard';

      // Validation
      if (!baseDailyRate || isNaN(travellers) || travellers < 1 || isNaN(days) || days < 1) {
        alert('Please enter valid details for all fields to estimate your trip cost.');
        return;
      }

      /* Formula based on preset rates + accommodation multiplier + service fee */
      const flightServiceFee = 350 * travellers;
      const totalEstimatedCost = Math.round((baseDailyRate * travellers * days * styleMultiplier) + flightServiceFee);
      const formattedCost = totalEstimatedCost.toLocaleString('en-US');

      // Populate Display
      const resultBox = document.getElementById('calcResultBox');
      const resultTotal = document.getElementById('calcResultTotal');
      const resultNote = document.getElementById('calcResultNote');

      resultTotal.textContent = `Estimated Total: $${formattedCost} AUD`;
      // Exact specification format required in assessment brief:
      resultNote.textContent = `“Estimated cost for ${travellers} travellers to ${destinationName} for ${days} days: $${formattedCost} – ${styleLabel} Travel Package.”`;

      resultBox.classList.add('visible');
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* ==========================================
     5. Appointment Form Validation Handler
     ========================================== */
  const apptForm = document.getElementById('appointmentBookingForm');
  const apptSuccessMsg = document.getElementById('appointmentSuccessMsg');

  if (apptForm) {
    apptForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;
      const inputs = apptForm.querySelectorAll('input[required], select[required], textarea[required]');

      inputs.forEach((input) => {
        if (input.type === 'email') {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(input.value.trim())) {
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
            isValid = false;
          } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
          }
        } else if (input.type === 'tel') {
          const phonePattern = /^[0-9+ ]{8,15}$/;
          if (!phonePattern.test(input.value.trim())) {
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
            isValid = false;
          } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
          }
        } else {
          if (!input.value.trim()) {
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
            isValid = false;
          } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
          }
        }
      });

      if (isValid && apptSuccessMsg) {
        apptSuccessMsg.style.display = 'block';
        apptForm.reset();
        inputs.forEach((input) => input.classList.remove('is-valid'));
        setTimeout(() => {
          apptSuccessMsg.style.display = 'none';
        }, 8000);
      }
    });

    apptForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => field.classList.remove('is-invalid'));
    });
  }

  /* ==========================================
     6. Direct Email Dispatch Handler (Contact Form)
     Uses Asynchronous Fetch API with Mailto Fallback
     ========================================== */
  const contactForm = document.getElementById('contactDirectForm');
  const contactSuccessMsg = document.getElementById('contactSuccessMsg');
  const contactSubmitBtn = document.getElementById('contactSubmitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Field Validation
      let isValid = true;
      const inputs = contactForm.querySelectorAll('input[required], textarea[required]');

      inputs.forEach((input) => {
        if (input.type === 'email') {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(input.value.trim())) {
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
            isValid = false;
          } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
          }
        } else {
          if (!input.value.trim()) {
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
            isValid = false;
          } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
          }
        }
      });

      if (!isValid) return;

      // Update UI to sending state
      contactSubmitBtn.disabled = true;
      const originalBtnText = contactSubmitBtn.textContent;
      contactSubmitBtn.textContent = 'Sending Message...';

      const formData = new FormData(contactForm);

      try {
        // Direct async POST request to Formspree
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          contactSuccessMsg.style.display = 'block';
          contactSuccessMsg.innerHTML = '<strong>Message Sent!</strong> Your inquiry has been delivered directly to our travel concierge.';
          contactForm.reset();
          inputs.forEach((input) => input.classList.remove('is-valid'));
          setTimeout(() => {
            contactSuccessMsg.style.display = 'none';
          }, 8000);
        } else {
          throw new Error('Endpoint returned error or invalid endpoint ID');
        }
      } catch (err) {
        // Fallback for placeholder endpoint: triggers direct mailto client
        const name = document.getElementById('contactName').value;
        const subject = encodeURIComponent(document.getElementById('contactSubject').value);
        const message = encodeURIComponent(`From: ${name}\n\n` + document.getElementById('contactMessage').value);

        contactSuccessMsg.style.display = 'block';
        contactSuccessMsg.innerHTML = '<strong>Notice:</strong> Opening your email client to send the message directly to concierge@wanderluxtravel.com.au.';
        
        window.location.href = `mailto:concierge@wanderluxtravel.com.au?subject=${subject}&body=${message}`;
        contactForm.reset();
        inputs.forEach((input) => input.classList.remove('is-valid'));
      } finally {
        contactSubmitBtn.disabled = false;
        contactSubmitBtn.textContent = originalBtnText;
      }
    });

    contactForm.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => field.classList.remove('is-invalid'));
    });
  }

});

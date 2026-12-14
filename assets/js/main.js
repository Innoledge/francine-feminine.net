/**
 * Francine Feminine - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize hero slider
    initSlider();

    // Initialize contact forms
    initContactForm();
});

/**
 * Initialize the hero slider
 */
function initSlider() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;

    if (slides.length === 0 || dots.length === 0) {
        return;
    }

    function goToSlide(slideIndex) {
        if (slideIndex >= slides.length) {
            slideIndex = 0;
        }
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        slides[slideIndex].classList.add('active');
        dots[slideIndex].classList.add('active');
        currentSlide = slideIndex;
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
        });
    });

    setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 5000);
}

/**
 * Detect page language for localized form feedback
 */
function detectLanguage() {
    const p = window.location.pathname;
    if (p.startsWith('/zh/')) return 'zh';
    if (p.startsWith('/ja/')) return 'ja';
    if (p.startsWith('/ko/')) return 'ko';
    const htmlLang = (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    return ['en', 'zh', 'ja', 'ko'].includes(htmlLang) ? htmlLang : 'en';
}

/**
 * Initialize the contact forms (main page and footer)
 */
function initContactForm() {
    const CONTACT_ENDPOINT = 'https://innoledge.com/api/contact';
    const lang = detectLanguage();
    const messages = {
        en: {
            sending: 'Sending...',
            missing: 'Please fill in all required fields.',
            success: 'Thank you for your message! We will get back to you soon.',
            error: 'Your message could not be sent. Please email info@innoledge.com directly.'
        },
        zh: {
            sending: '正在發送...',
            missing: '請填寫所有必填欄位。',
            success: '感謝您的留言！我們會盡快回覆您。',
            error: '留言未能發送，請直接發送電子郵件至 info@innoledge.com。'
        },
        ja: {
            sending: '送信中...',
            missing: '必須項目をすべてご入力ください。',
            success: 'お問い合わせありがとうございます。折り返しご連絡いたします。',
            error: '送信できませんでした。info@innoledge.com まで直接ご連絡ください。'
        },
        ko: {
            sending: '전송 중...',
            missing: '필수 항목을 모두 입력해 주세요.',
            success: '문의해 주셔서 감사합니다. 곧 답변드리겠습니다.',
            error: '메시지를 전송할 수 없습니다. info@innoledge.com 으로 직접 문의해 주세요.'
        }
    };
    const t = messages[lang] || messages.en;
    const contactForms = document.querySelectorAll('form.contact-form, #contact-form');

    contactForms.forEach(form => {
        if (form.dataset.boundContactForm) return;
        form.dataset.boundContactForm = '1';

        const statusEl = document.createElement('p');
        statusEl.className = 'contact-form-status';
        statusEl.setAttribute('role', 'status');
        statusEl.setAttribute('aria-live', 'polite');
        statusEl.style.marginTop = '10px';
        statusEl.style.fontSize = '0.95rem';
        form.appendChild(statusEl);

        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            const nameEl = form.querySelector('[name="name"], #name');
            const emailEl = form.querySelector('[name="email"], #email');
            const subjectEl = form.querySelector('[name="subject"], #subject');
            const messageEl = form.querySelector('[name="message"], #message');
            const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');

            const name = (nameEl?.value || '').trim();
            const email = (emailEl?.value || '').trim();
            const subject = (subjectEl?.value || 'Website Enquiry').trim();
            const message = (messageEl?.value || '').trim();

            if (!name || !email || !message) {
                statusEl.textContent = t.missing;
                statusEl.style.color = '#c62828';
                return;
            }

            const origLabel = submitBtn ? submitBtn.textContent : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = t.sending;
            }
            statusEl.textContent = '';

            try {
                const response = await fetch(CONTACT_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        service: ('Francine Feminine: ' + subject).slice(0, 100),
                        message: message,
                        language: lang,
                        website: ''
                    })
                });
                const data = await response.json().catch(() => ({}));
                if (response.ok && data.ok) {
                    statusEl.textContent = data.message || t.success;
                    statusEl.style.color = '#2e7d32';
                    form.reset();
                } else {
                    statusEl.textContent = data.message || t.error;
                    statusEl.style.color = '#c62828';
                }
            } catch (err) {
                statusEl.textContent = t.error;
                statusEl.style.color = '#c62828';
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = origLabel;
                }
            }
        });
    });
}

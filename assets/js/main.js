/* APS website — shared behaviour. Vanilla JS only, no dependency.
   ponytail: contact form is front-end only (validation + success state, no
   backend). Ceiling: point the form at a real endpoint — in WordPress, a
   WPForms / Contact Form 7 handler — and remove the demo submit. */
(function () {
  'use strict';

  /* Mobile nav */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Hero auto-carousel */
  var carousel = document.getElementById('hero-carousel');
  if (carousel) {
    var track = carousel.querySelector('.hero-track');
    var slides = carousel.querySelectorAll('.hero-slide');
    var dots = carousel.querySelectorAll('.hero-dot');
    var prevBtn = carousel.querySelector('.hero-arrow--prev');
    var nextBtn = carousel.querySelector('.hero-arrow--next');
    var idx = 0;
    var total = slides.length;
    var autoTimer = null;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goTo(n) {
      idx = (n + total) % total;
      if (track) track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      dots.forEach(function (dot, i) {
        var active = i === idx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }
    function startAuto() {
      if (reducedMotion || total < 2) return;
      stopAuto();
      autoTimer = setInterval(function () { goTo(idx + 1); }, 5000);
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(idx - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(idx + 1); startAuto(); });
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var target = parseInt(dot.getAttribute('data-slide'), 10);
        if (!isNaN(target)) { goTo(target); startAuto(); }
      });
    });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);
    carousel.addEventListener('focusin', stopAuto);
    carousel.addEventListener('focusout', startAuto);

    var touchStartX = 0;
    carousel.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx < 0 ? idx + 1 : idx - 1);
        startAuto();
      }
    }, { passive: true });

    startAuto();
  }

  /* Toast (used by Eng + social links that have no school URL yet) */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 4000);
  }
  document.querySelectorAll('[data-toast]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showToast(el.getAttribute('data-toast'));
    });
  });

  /* Back to top */
  var topBtn = document.getElementById('back-to-top');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      topBtn.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* Contact form: validate, then show Figma success copy. No data leaves the page. */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        var err = document.getElementById(field.id + '-error');
        var bad = !field.value.trim() || (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
        if (err) err.classList.toggle('show', bad);
        field.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) ok = false;
      });
      if (!ok) { showToast('請填好所有必填欄位，並檢查電郵格式。'); return; }
      form.hidden = true;
      var done = document.getElementById('form-success');
      if (done) { done.classList.add('show'); done.focus(); }
    });
  }

  /* Gallery lightbox + Folder modal */
  var box = document.getElementById('lightbox');
  var lbItems = [];
  var lbCurrent = 0;
  var lbLastFocus = null;

  function openLightbox(items, i, triggerEl) {
    if (!box || !items.length) return;
    lbItems = items;
    lbCurrent = i;
    lbLastFocus = triggerEl || null;
    var lbImg = box.querySelector('img');
    lbImg.src = lbItems[lbCurrent].src;
    lbImg.alt = lbItems[lbCurrent].alt || '相片';
    box.classList.add('open');
    box.querySelector('.lb-close').focus();
  }
  function closeLightbox() {
    if (!box) return;
    box.classList.remove('open');
    if (lbLastFocus) lbLastFocus.focus();
  }
  function stepLightbox(d) {
    if (!lbItems.length) return;
    openLightbox(lbItems, (lbCurrent + d + lbItems.length) % lbItems.length, lbLastFocus);
  }

  if (box) {
    box.querySelector('.lb-close').addEventListener('click', closeLightbox);
    box.querySelector('.lb-prev').addEventListener('click', function () { stepLightbox(-1); });
    box.querySelector('.lb-next').addEventListener('click', function () { stepLightbox(1); });
    box.addEventListener('click', function (e) { if (e.target === box) closeLightbox(); });
  }

  var grid = document.getElementById('photo-grid');
  if (grid && box) {
    var gridBtns = Array.prototype.slice.call(grid.querySelectorAll('button[data-full]'));
    var gridItems = gridBtns.map(function (btn) {
      var imgEl = btn.querySelector('img');
      return { src: btn.getAttribute('data-full'), alt: imgEl ? imgEl.alt : '相片' };
    });
    gridBtns.forEach(function (btn, i) {
      btn.addEventListener('click', function () { openLightbox(gridItems, i, btn); });
    });
  }

  var folderGrid = document.getElementById('folder-grid');
  var folderModal = document.getElementById('folder-modal');
  var folderLastFocus = null;
  function closeFolderModal() {
    if (!folderModal) return;
    folderModal.classList.remove('open');
    if (folderLastFocus) folderLastFocus.focus();
  }

  if (folderGrid && folderModal) {
    var modalTitle = document.getElementById('folder-modal-title');
    var modalSub = document.getElementById('folder-modal-sub');
    var modalGrid = document.getElementById('folder-modal-grid');
    var modalClose = folderModal.querySelector('.folder-modal-close');

    folderGrid.querySelectorAll('.folder-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var photos = [];
        try { photos = JSON.parse(card.getAttribute('data-photos') || '[]'); } catch (err) { photos = []; }
        folderLastFocus = card;
        if (modalTitle) modalTitle.textContent = card.getAttribute('data-folder-title') || '相簿';
        if (modalSub) modalSub.textContent = card.getAttribute('data-folder-count') || '';
        if (modalGrid) {
          modalGrid.innerHTML = '';
          photos.forEach(function (photo, i) {
            var btn = document.createElement('button');
            btn.type = 'button';
            var imgEl = document.createElement('img');
            imgEl.src = photo.src;
            imgEl.alt = photo.alt || '相片';
            imgEl.loading = 'lazy';
            btn.appendChild(imgEl);
            btn.addEventListener('click', function () {
              openLightbox(photos, i, btn);
            });
            modalGrid.appendChild(btn);
          });
        }
        folderModal.classList.add('open');
        if (modalClose) modalClose.focus();
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeFolderModal);
    folderModal.addEventListener('click', function (e) { if (e.target === folderModal) closeFolderModal(); });
  }

  /* Repeat admissions mosaic horizontally to fill full width */
  document.querySelectorAll('.pattern-band').forEach(function (band) {
    var mosaic = band.querySelector('.mosaic');
    if (!mosaic || band.querySelector('.mosaic-track')) return;
    var track = document.createElement('div');
    track.className = 'mosaic-track';
    track.appendChild(mosaic);
    track.appendChild(mosaic.cloneNode(true));
    track.appendChild(mosaic.cloneNode(true));
    band.appendChild(track);
  });

  document.addEventListener('keydown', function (e) {
    if (box && box.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
      return;
    }
    if (folderModal && folderModal.classList.contains('open') && e.key === 'Escape') {
      closeFolderModal();
    }
  });

  /* ---------- Bilingual EN / ZH-HK Switcher ---------- */
  var I18N_HTML = {
    'Building Skills, Behaviours and Bright Future<br>培養技能、行為和美好未來': 'Building Skills, Behaviours and Bright Future',
    '媒體資料庫<br>及聯絡我們': 'Media Gallery<br>&amp; Contact Us',
    '應用行為分析（ABA）<br>為基礎': 'Evidence-Based<br>ABA Approach',
    '職業治療（OT）<br>全方位融入': 'Integrated<br>Occupational Therapy',
    '言語治療（ST）<br>專業支援': 'Professional<br>Speech Therapy',
    '逾 12 年豐富<br>專業經驗': 'Over 12 Years of<br>Specialist Experience',
    '1:2 師生比例<br>高度關注': '1:2 Teacher-Student<br>Ratio',
    '感謝家長對愛培學校的關注。<strong>2027/28學年入學申請將於2026年12月11日截止。</strong>有意為子女申請入讀的家長，請於截止日期前提交申請。如欲了解更多資訊或預約參觀學校，歡迎與我們聯絡。': 'Thank you for your interest in AOI-PUI School. <strong>Applications for the 2027/28 academic year close on December 11, 2026.</strong> Parents wishing to apply are encouraged to submit their applications before the deadline. Please contact us for more information or to book a school tour.',
    '愛培學校位於何文田核心地段的<strong>差館里16號</strong>，交通便利，鄰近多種公共交通工具。學校周邊設有公共圖書館、回收中心、消防局、警署、超級市場及街市等豐富社區資源，為學生提供課堂以外的真實學習機會。': 'Located at <strong>16 Station Lane</strong> in the heart of Hung Hom / Ho Man Tin, AOI-PUI School enjoys convenient access to public transport and rich community facilities including a public library, recycling centre, fire station, police station, supermarkets, and markets for authentic real-world learning.',
    '如有任何相關查詢，可電郵至 <a href="mailto:admin@bridge.org.hk">admin@bridge.org.hk</a>，或致電 <a href="tel:+85235638060">3563 8060</a>。': 'For enquiries, please email <a href="mailto:admin@bridge.org.hk">admin@bridge.org.hk</a> or call <a href="tel:+85235638060">3563 8060</a>.',
    '<strong>技能發展：</strong>我們幫助孩子在這些主要領域獲得技能。我們專注於六大方面，它們是：行為發展、溝通能力、社會情緒、學業與學習、動作發展、獨立功能。': '<strong>Skill Development:</strong> We help children build essential skills across six core domains: behaviour, communication, social-emotional growth, academics and learning, motor skills, and independent functioning.',
    '<strong>行為原則：</strong>我們運用強化等原則來培養正向行為，並減少不良行為。': '<strong>Behavioural Principles:</strong> We apply evidence-based reinforcement strategies to encourage positive behaviours and reduce challenging ones.',
    '<strong>個人化學習計畫 (IEP)：</strong>我們的 IEP 根據每位兒童的獨特需求量身定制。': '<strong>Individualised Education Plan (IEP):</strong> Each IEP is tailored to the unique strengths and learning needs of the individual child.',
    '<strong>資料為中心：</strong>我們透過持續的資料收集和分析來追蹤進度，並調整教學方法。': '<strong>Data-Driven Practice:</strong> We track progress through continuous data collection and analysis to refine teaching strategies.',
    '如有興趣預約參觀校園，請聯絡 <a href="mailto:info@aoipuischool.hk">info@aoipuischool.hk</a> 或致電 <a href="tel:+85236188369">+852 3618 8369</a>。': 'To schedule a campus visit, please email <a href="mailto:info@aoipuischool.hk">info@aoipuischool.hk</a> or call <a href="tel:+85236188369">+852 3618 8369</a>.',
    '追蹤我們的官方 Instagram 帳號 <a href="https://www.instagram.com/aoipuischoolhongkong/" target="_blank" rel="noopener noreferrer">@aoipuischoolhongkong</a>，掌握最新校園生活與活動花絮。': 'Follow our official Instagram <a href="https://www.instagram.com/aoipuischoolhongkong/" target="_blank" rel="noopener noreferrer">@aoipuischoolhongkong</a> for the latest campus life and event highlights.',
    '如需即時聯絡，請致電 <a href="tel:+85236188369">+852 3618 8369</a> 或電郵 <a href="mailto:info@aoipuischool.hk">info@aoipuischool.hk</a>。': 'For immediate assistance, please call <a href="tel:+85236188369">+852 3618 8369</a> or email <a href="mailto:info@aoipuischool.hk">info@aoipuischool.hk</a>.',
    '瀏覽相集 <span aria-hidden="true">→</span>': 'View Gallery <span aria-hidden="true">→</span>'
  };

  var I18N_TEXT = {
    '跳至主要內容': 'Skip to main content',
    '最新消息': 'Latest News',
    '關於我們': 'About Us',
    '招生': 'Admissions',
    '愛培社群': 'APS Community',
    '媒體資料庫及聯絡我們': 'Media Gallery & Contact Us',
    '聯絡招生處': 'Contact Admissions',
    '觀看全部': 'View All',
    '什麼是自閉症譜系障礙（ASD）？': 'What is Autism Spectrum Disorder (ASD)?',
    '自閉症譜系障礙（ASD）是一種神經發展狀況，影響個人在溝通、社交互動及理解和感知世界的……': 'Autism Spectrum Disorder (ASD) is a neurodevelopmental condition that affects how an individual communicates, interacts socially, and perceives the world…',
    '2027/28學年入學申請即將截止': '2027/28 Academic Year Application Deadline Approaching',
    '🎃 愛培學校萬聖節慶祝活動：歡樂、創意與學習同行！': '🎃 AOI-PUI School Halloween Celebration: Joy, Creativity & Learning!',
    '愛培學校的萬聖節充滿了歡笑、創意和豐富的學習體驗！作為一所以 ABA（應用行為分析）為基礎的將教育支援、職業治療（OT）及言語……': 'Halloween at AOI-PUI School was filled with laughter, creativity, and meaningful learning! Grounded in ABA, Occupational Therapy (OT), and Speech…',
    '愛培的核心優勢': 'Our Core Strengths',
    '以實證為本的 ABA 教學法為核心，系統性培養孩子的學習能力、社交技巧及正向行為。': 'Using evidence-based ABA pedagogy to systematically nurture learning skills, social interaction, and positive behaviour.',
    '將職業治療元素自然融入日常課堂與活動中，全面提升孩子的專注力、感覺統合及小肌肉發展。': 'Weaving occupational therapy into daily lessons and activities to strengthen focus, sensory integration, and fine motor skills.',
    '提供針對性的言語治療支援，有效促進孩子的語言理解、表達能力及日常溝通技巧。': 'Targeted speech therapy support that builds comprehension, expressive language, and everyday communication.',
    '團隊擁有超過 12 年特殊教育與兒童發展經驗，深諳不同孩子的學習節奏與成長需要。': 'With over 12 years in special education and child development, our team understands every child’s unique pace.',
    '維持 1 比 2 的低師生比例，確保每位孩子都能獲得貼身指導與個別化跟進。': 'Maintaining a low 1:2 teacher-student ratio so every child receives attentive, individualised guidance.',
    '自2011年前起香港首創': 'Pioneering in Hong Kong Since 2011',
    '這是首間融合「應用行為分析法」（ABA）與「職業治療」（OT）的特殊學校': 'Hong Kong’s first special school integrating Applied Behaviour Analysis (ABA) with Occupational Therapy (OT).',
    '擁有教育局註冊的小學學校': 'EDB-Registered Primary School',
    '愛培學校為 5.5 至 15 歲的自閉症學生提供雙語課程。我們的課程是個人化的，並且根據不同功能水平的學生量身定制。': 'AOI-PUI School offers a bilingual curriculum for students with autism aged 5.5 to 15, tailored to different functional levels.',
    '香港首個人工智慧中心': 'Hong Kong’s First AI-Enabled Learning Hub',
    '愛培學校為 5.5 至 15 歲的自閉症學生提供雙語課程。我們的課程是個人化的，與聯想集團合作，將貝智人工智慧整合到每位學生的個人化教育計畫(IEP)中，以改變和提升學生的學習體驗。': 'In partnership with Lenovo, AOI-PUI School integrates Bridge AI technology into each student’s Individualised Education Plan (IEP) to elevate learning outcomes.',
    '香港九龍紅磡差館里16號': '16 Station Lane, Hung Hom, Kowloon, Hong Kong',
    '讓學習融入生活，讓成長連繫社區': 'Integrating Learning with Life, Connecting Growth to Community',
    '我們相信最有意義的學習來自生活中的實踐與體驗。透過參與社區探索活動，學生能夠發展生活技能、培養獨立能力與自信心，並建立對社區的歸屬感，為融入社會奠定基礎。': 'We believe the most meaningful learning happens through real-life experiences. Through community outings, students develop practical life skills, independence, confidence, and a sense of belonging.',
    '聯絡我們': 'Contact Us',
    '快速連結': 'Quick Links',
    '© 愛培學校 AOI-PUI School ｜ 香港九龍紅磡差館里16號': '© AOI-PUI School ｜ 16 Station Lane, Hung Hom, Kowloon, Hong Kong',
    '了解更多': 'Learn More',
    '為學生的學習提供快樂、安全、關愛和激勵的環境。我們致力於通過不斷觀察、評估和發現學生的才能和優勢，將學生的福祉和發展放在首位，以最大限度地發揮他們的潛力，以融入當地社區並與之互動。': 'We provide a joyful, safe, caring, and stimulating environment where students’ wellbeing and growth come first. Through continuous observation and assessment, we nurture each student’s strengths to help them integrate and thrive in the community.',
    '學校願景與使命': 'Vision & Mission',
    '愛培學校的目標是啟發和發掘學生的內在潛能，並賦予學生茁壯成長和過上充實生活的能力。愛培學校透過提供個人化的教育和支持，創造一個包容差異、培養愛與關懷的環境。我們重視每位學生的獨特能力，並培養他們發揮全部潛能。': 'Our mission is to inspire and unlock every student’s potential, empowering them to thrive and lead fulfilling lives. Through personalised education and care, we foster an inclusive environment that celebrates individual strengths.',
    '學校我們重視的價值': 'Our Core Values',
    '以孩子為中心，並保障孩子的安全': 'Child-centred approach with safety as our top priority',
    '家庭與學校攜手合作，共同支持孩子成長': 'Strong home-school partnership supporting every child’s growth',
    '關注孩子的社會福祉與人際關係發展': 'Nurturing social wellbeing and meaningful relationships',
    '培養有責任感且具備獨立能力的個體': 'Cultivating responsible, independent individuals',
    '鼓勵創新思維，賦予孩子自信與能力': 'Encouraging creative thinking, confidence, and capability',
    '校監的話': 'Message from the Supervisor',
    '身為校監，我致力於確保我們的學校不僅是終點，更是一條通往未來的道路。透過培養學生的基本技能和塑造正面的行為，我們搭建起通往主流學校和融入社區的橋樑。我們相信進步和潛能，精心培養每位學生，讓他們為未來的學習和生活做好充分準備。': 'As Supervisor, I am committed to ensuring our school is not merely a destination, but a pathway to the future. By building foundational skills and shaping positive behaviours, we bridge students toward mainstream schools and community integration.',
    '署理校長的話': 'Message from the Acting Principal',
    '親愛的家長們：衷心歡迎大家加入愛培學校這個溫暖而充滿關愛的大家庭。能夠擔任愛培學校署理校長，我深感榮幸，也非常高興能夠成為這個充滿熱誠與使命感的社群一分子。作為一名擁有十多年經驗的國際認證行為分析師（BCBA），我有幸在家庭、治療中心及學校等不同環境中，陪伴和支持有不同學習……': 'Dear Parents, welcome to the warm and caring family of AOI-PUI School. It is an honour to serve as Acting Principal. As a Board Certified Behavior Analyst (BCBA) with over a decade of experience across homes, clinics, and schools, I am dedicated to supporting every child’s journey…',
    '專業團隊': 'Our Team',
    '黃俊文': 'Raymond Wong',
    '校監': 'Supervisor',
    '李家軒': 'Leo Lee',
    '校長': 'Principal',
    '張瑋恩': 'Wyan Cheung',
    '署任校長（BCBA)': 'Acting Principal (BCBA)',
    '張茜': 'Cathy Zhang',
    '首席教師（BCBA)': 'Lead Teacher (BCBA)',
    '伍藝璇': 'Yixuan Wu',
    '教師（BCBA)': 'Teacher (BCBA)',
    '黃樹勳': 'Kevin Wong',
    '註冊職業治療師': 'Registered Occupational Therapist',
    '林慧聆': 'Hilda Lam',
    '註冊言語治療師': 'Registered Speech Therapist',
    '曾嘉賢': 'Kayan Tsang',
    '學校輔導員': 'School Counsellor',
    '辦學團體': 'School Sponsoring Body',
    '愛培學校成立於 2011 年，是香港第一所在教育局（香港特別行政區）註冊的學校，利用循證應用行為分析為有特殊教育需要的學生提供服務。學校位於紅磡，由非政府及非牟利機構三區紅磡街坊會照顧。': 'Founded in 2011, AOI-PUI School is Hong Kong’s first EDB-registered primary school using evidence-based Applied Behaviour Analysis (ABA) for students with special educational needs, cared for by the non-profit Hung Hom Three Districts Kaifong Association.',
    '自 2024 年 1 月 1 日起，貝智基金為愛培學校提供管理和運營服務。': 'Since January 1, 2024, Bridge Foundation has provided management and operational leadership for AOI-PUI School.',
    '為提供更創新及優質的教育服務，貝智基金將採納貝智人工智能技術，將愛培學校打造成一所利用科技融入教學課程的特殊教育小學。': 'To deliver innovative, high-quality education, Bridge Foundation integrates Bridge AI technology into the curriculum to empower technology-enhanced special education.',
    '我們的專業團隊': 'Our Professional Team',
    '我們的團隊由具備專業資格及國際認證的成員組成，致力於支援學生的學習與全面發展。': 'Our multidisciplinary team comprises internationally certified specialists dedicated to supporting every student’s holistic growth.',
    '應用行為分析師（BCBA）擁有碩士以上學位及至少1500小時臨床實習經驗。': 'Board Certified Behavior Analysts (BCBAs) hold Master’s degrees or higher with at least 1,500 hours of supervised clinical practice.',
    '註冊教師持有本地或國際教學資格。': 'Registered teachers hold recognised local or international teaching qualifications.',
    '職能治療師（OT）具備兒童臨床經驗，協助學生發展動作協調、感官統合及自我調節能力。': 'Occupational Therapists (OTs) bring paediatric clinical expertise to build motor coordination, sensory integration, and self-regulation.',
    '語言治療師（ST）協助學生在發音、語言發展、觀點採取，以及吞嚥問題方面。': 'Speech Therapists (STs) support articulation, language development, perspective-taking, and swallowing needs.',
    '什麼是應用行為分析(ABA)?': 'What is Applied Behaviour Analysis (ABA)?',
    '用行為分析是一種有系統的教學方式。': 'Applied Behaviour Analysis is a systematic, evidence-based approach to teaching and learning.',
    '職業治療': 'Occupational Therapy',
    '職能治療幫助孩子建立學習、遊戲與生活所需的實用技能，例如書寫、動作協調與情緒調節。學校會依孩子的需要提供三層支援。': 'Occupational Therapy helps children develop practical skills for learning, play, and daily living—such as handwriting, motor coordination, and emotional regulation—through a three-tier support model.',
    '什麼是言語治療？': 'What is Speech Therapy?',
    '在校園環境中，語言治療旨在協助學生剋服發音、語言及社交溝通的障礙，以解決這些問題對其學業表現及社交互動所造成的影響。': 'In our school setting, Speech Therapy helps students overcome articulation, language, and social communication challenges that impact academic and social participation.',
    '哈佛科學證明：什麼是精准教學？': 'Harvard-Backed Science: What is Precision Teaching?',
    '精准教學源自美國，由哈佛大學心理學教授 Ogden Lindsley創立。我們採用標準加速圖表（SCC）實時追蹤學生學習進度，讓教師能即時、精准調整教學方案。與填鴨式補習不同，課程從學生已掌握的內容出發，逐步拓展，並針對性補強薄弱點，確保每一節課都高度聚焦、高效學習。': 'Originated by Harvard psychologist Prof. Ogden Lindsley, Precision Teaching uses the Standard Celeration Chart (SCC) to track real-time progress so teachers can fine-tune instruction immediately—building from each student’s mastery rather than rote drilling.',
    '小一預備班': 'Primary One Preparatory Class',
    '基礎學年課程是專為 4 至 6 歲有特殊教育需要（SEN）兒童而設的密集式早期介入課程，旨在協助他們順利銜接及融入愛培學校的學習生活。課程讓學童及早適應課堂環境，同時為他們提供個人化的應用行為分析（ABA）及職業治療（OT）支援。': 'Our Foundation Year Programme is an intensive early intervention class for SEN children aged 4–6, preparing them for a smooth transition into primary school with individualised ABA and OT support.',
    '愛培學校': 'AOI-PUI School',
    '我們經教育局批准的學費約為每月 25,500 元。': 'Our EDB-approved tuition fee is approximately HK$25,500 per month.',
    '合資格學生可獲獎學金。': 'Scholarships are available for eligible students.',
    '入學程序': 'Admissions Process',
    '參觀校園': 'School Tour',
    '提交申請 / 報名': 'Application',
    '評估 / 面試考核': 'Assessment & Interview',
    '錄取': 'Admission Offer',
    '愛培 Instagram 動態': 'APS on Instagram',
    '愛培學校官方 Instagram 專頁': 'Official Instagram of AOI-PUI School',
    '前往 Instagram 查看': 'Visit Instagram',
    '4 張相片': '4 Photos',
    '校園活動': 'School Event',
    '校園環境': 'Campus Life',
    '藝術創作': 'Student Art',
    '戶外體驗': 'Outdoor Learning',
    '全校師生與家長齊聚欣賞精彩電影，共享溫馨愉快的校園回憶。': 'Students, teachers, and parents gathered for a joyful movie day full of warm campus memories.',
    '探索專為學生設計的課室、感覺統合治療室及多元互動學習空間。': 'Explore our purpose-built classrooms, sensory integration rooms, and interactive learning spaces.',
    '欣賞同學們充滿想像力與色彩的繪畫及手作作品，展現獨特天份。': 'Celebrate our students’ imaginative paintings and crafts showcasing their unique creativity.',
    '走出課室親近大自然，透過露營活動培養團隊協作與獨立生活能力。': 'Stepping outdoors into nature to build teamwork, confidence, and independent living skills.',
    '聯繫我們吧!': 'Get in Touch!',
    '很高興收到你的訊息！隨時歡迎再來找我聊聊。祝一切順利！': 'We would love to hear from you! Feel free to reach out anytime.',
    '姓名:': 'Name:',
    '電郵:': 'Email:',
    '聯絡電話:': 'Phone:',
    '訊息:': 'Message:',
    '提交表格': 'Submit',
    '請填寫姓名。': 'Please enter your name.',
    '請填寫有效的電郵地址。': 'Please enter a valid email address.',
    '請填寫聯絡電話。': 'Please enter your phone number.',
    '請填寫訊息。': 'Please enter your message.',
    '很高興收到你的訊息！': 'Thank you for your message!'
  };

  var origHtmlMap = new WeakMap();
  var origTitle = document.title;
  var TITLE_EN = {
    'index': 'AOI-PUI School — Building Skills, Behaviours and Bright Future',
    'about': 'About Us — AOI-PUI School',
    'admissions': 'Admissions — AOI-PUI School',
    'parents': 'APS Community — AOI-PUI School',
    'gallery': 'Media Gallery & Contact Us — AOI-PUI School',
    'contact': 'Contact Us — AOI-PUI School'
  };

  function getStoredLang() {
    try {
      var p = new URLSearchParams(window.location.search).get('lang');
      if (p === 'en' || p === 'zh') return p;
      return localStorage.getItem('aps-lang') || 'zh';
    } catch (e) { return 'zh'; }
  }

  function applyLang(lang) {
    var isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'zh-Hant-HK';

    var selectors = [
      '.skip-link', '.main-nav a', '.hero-copy h1', '.section-title', '.btn',
      '.blog-card h3', '.blog-card p', '.advantage h3', '.advantage p',
      '.feature h2', '.feature p', '.map-block h2', '.map-block .addr', '.map-block .lead',
      '.page-head h1', '.page-head .page-lead', '.about-intro h2', '.about-intro p',
      '.values li', '.quote-card h2', '.quote-card p', '.team-card h3', '.team-card p',
      '#organisation p', '.team-points li', '.band h2', '.band p', '.fee p',
      '.steps-label', '.ig-subtitle', '.ig-desc', '.folder-count',
      '.event-tag', '.event-desc', '.event-cta',
      '.contact-title', '.contact-sub', '.contact-form label', '.contact-form .field-error',
      '.form-success h2', '.form-success p',
      '.site-footer h2', '.site-footer h3', '.site-footer .contact-list a',
      '.site-footer .quick-links a', '.site-footer .fine'
    ];

    document.querySelectorAll(selectors.join(',')).forEach(function (el) {
      if (el.hasAttribute('data-lang-toggle')) return;
      if (!origHtmlMap.has(el)) {
        origHtmlMap.set(el, el.innerHTML);
      }
      var orig = origHtmlMap.get(el);
      var key = orig.replace(/\s+/g, ' ').trim();
      if (!isEn) {
        el.innerHTML = orig;
        return;
      }
      if (I18N_HTML[key]) {
        el.innerHTML = I18N_HTML[key];
      } else if (I18N_TEXT[key]) {
        el.textContent = I18N_TEXT[key];
      }
    });

    document.querySelectorAll('.folder-card').forEach(function (card) {
      if (!card.hasAttribute('data-zh-count')) {
        card.setAttribute('data-zh-count', card.getAttribute('data-folder-count') || '');
      }
      var zhCount = card.getAttribute('data-zh-count');
      if (isEn) {
        if (zhCount === '4 張精選相片') card.setAttribute('data-folder-count', '4 Featured Photos');
        if (zhCount === '102 photos（精選 4 張）') card.setAttribute('data-folder-count', '102 photos (4 Featured)');
      } else {
        card.setAttribute('data-folder-count', zhCount);
      }
    });

    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.textContent = isEn ? '中文' : 'Eng';
      btn.setAttribute('aria-label', isEn ? '切換至繁體中文' : 'Switch to English');
    });

    if (isEn) {
      var path = window.location.pathname;
      if (path.indexOf('about') !== -1) document.title = TITLE_EN.about;
      else if (path.indexOf('admissions') !== -1) document.title = TITLE_EN.admissions;
      else if (path.indexOf('parents') !== -1) document.title = TITLE_EN.parents;
      else if (path.indexOf('gallery') !== -1) document.title = TITLE_EN.gallery;
      else if (path.indexOf('contact') !== -1) document.title = TITLE_EN.contact;
      else document.title = TITLE_EN.index;
    } else {
      document.title = origTitle;
    }
  }

  var currentLang = getStoredLang();
  if (currentLang === 'en') applyLang('en');

  document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentLang = currentLang === 'en' ? 'zh' : 'en';
      try { localStorage.setItem('aps-lang', currentLang); } catch (e) {}
      applyLang(currentLang);
    });
  });
})();

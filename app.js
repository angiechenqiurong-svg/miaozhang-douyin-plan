(function () {
  document.documentElement.classList.add('js-ready');

  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const tocBtns = Array.from(document.querySelectorAll('#tocNav button'));
  const toggleModeBtn = document.getElementById('toggleMode');
  const progressText = document.getElementById('progressText');
  const dockIndicator = document.getElementById('dockIndicator');
  const scrollBar = document.getElementById('scrollBar');

  let deckMode = false;
  let currentIdx = 0;

  function updateActiveUI(index) {
    currentIdx = Math.max(0, Math.min(chapters.length - 1, index));
    chapters.forEach((ch, i) => ch.classList.toggle('is-current', i === currentIdx));
    tocBtns.forEach((btn, i) => btn.classList.toggle('active', i === currentIdx));
    const label = `${currentIdx + 1} / ${chapters.length}`;
    if (progressText) progressText.textContent = `第 ${label} 章`;
    if (dockIndicator) dockIndicator.textContent = label;
  }

  function goToChapter(index, shouldScroll = true) {
    updateActiveUI(index);
    if (deckMode) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (shouldScroll) {
      chapters[currentIdx].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  tocBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => goToChapter(i, true));
  });

  if (toggleModeBtn) {
    toggleModeBtn.addEventListener('click', () => {
      deckMode = !deckMode;
      document.body.classList.toggle('deck-mode', deckMode);
      toggleModeBtn.textContent = deckMode ? '退出 PPT 模式（恢复长文）' : '切换现场 PPT 翻页模式';
      goToChapter(currentIdx, false);
    });
  }

  const prevBtn = document.getElementById('prevChapter');
  const nextBtn = document.getElementById('nextChapter');
  if (prevBtn) prevBtn.addEventListener('click', () => goToChapter(currentIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToChapter(currentIdx + 1));

  window.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      return;
    }
    if (!deckMode) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      goToChapter(currentIdx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goToChapter(currentIdx - 1);
    }
  });

  // Scroll spy & reading progress bar in long-read mode
  function onScroll() {
    if (deckMode) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar && docHeight > 0) {
      scrollBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    let active = 0;
    for (let i = 0; i < chapters.length; i++) {
      const rect = chapters[i].getBoundingClientRect();
      if (rect.top <= 160) active = i;
    }
    if (active !== currentIdx) updateActiveUI(active);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }

  // Lightbox for clicking Douyin evidence screenshots
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbClose = document.getElementById('lbClose');

  function closeLightbox() {
    lightbox.classList.remove('open');
  }

  document.querySelectorAll('.evidence-card').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const title = card.querySelector('strong');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = title ? title.textContent : '';
      lightbox.classList.add('open');
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Section 5: Sample script Before vs After switch
  const scriptBtns = document.querySelectorAll('#scriptSwitch button');
  const scriptAfter = document.getElementById('scriptAfter');
  const scriptBefore = document.getElementById('scriptBefore');
  scriptBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scriptBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const isAfter = btn.dataset.mode === 'after';
      scriptAfter.style.display = isAfter ? 'block' : 'none';
      scriptBefore.style.display = isAfter ? 'none' : 'block';
    });
  });

  // Section 6: AI Workflow SOP tabs
  const aiDetails = [
    '<strong>同行账号监控与选题入库：</strong>用 Claude + 飞书多维表格搭建自动监测流，每周跟踪秦丝、智慧记、管家婆及批发生意经头部账号，抓取高互动选题与评论区高频痛点，直接生成秒账 30+ 行业的选题池，杜绝运营拍脑袋定题。',
    '<strong>爆款结构逐帧拆解：</strong>将同行高自然流样片导入自建 AI 拆解工具，自动提炼「前 3 秒钩子句式、中段痛点转折点、软件露出秒数、结尾引导口令」，把抽象的“网感”沉淀为秒账团队可复用的脚本公式。',
    '<strong>AI 口播分镜 + 违禁词自检 + 包装素材库：</strong>按“定题—提纲—分镜—自动过抖音违禁词—拍剪”标准化流转；结合我已积累的 Eagle 2000+ 动效/包装素材库，为秒账建一套专属 B-roll（手写单对比、扫码音效、库存弹窗动效），单条视频从脚本到成片由 2 天缩短至 1 天，上线零违规。',
    '<strong>飞书多维表格「作品周复盘」：</strong>每周自动对照爆款与低流量视频的 2 秒跳出率、5 秒完播率、主页访问率与有效咨询数，把每次测试的胜出钩子和淘汰表达反哺到下周脚本，形成可复制的矩阵增长飞轮。'
  ];
  const aiTabBtns = document.querySelectorAll('#aiTabs button');
  const aiDetailBox = document.getElementById('aiDetail');
  aiTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      aiTabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      aiDetailBox.innerHTML = aiDetails[Number(btn.dataset.idx)];
    });
  });

  // Section 7: Review attribution simulator
  const simData = [
    {
      cause: '卡点归因：结尾未给足「访问主页的理由」',
      desc: '观看完播与点赞反馈不错，说明前 3 秒钩子和中段痛点打中了老板；但老板看完只觉得“说得有道理”就划走了，缺乏立刻点主页的利益驱动。',
      action: '下一批保持原选题与开头不变，集中 AB 测试 3 组强利益结尾口令（如“评论区扣行业发防漏账模板 / 主页 1 分钟免费试用”），同步做好首条置顶评论承接与私信自动回复。'
    },
    {
      cause: '卡点归因：前 3 秒钩子太软或硬广感过强',
      desc: '开场还在铺垫背景、办公室干聊或封面直接露出“进销存软件功能表”，导致真实老板 2 秒内划走，系统直接把视频锁死在 0–1 赞的基础流量池。',
      action: '调用 AI 爆款拆解库重写开头第一句：必须包含「具体行业身份 + 真实亏钱金额/崩溃现场」，首帧画面改用真实手写单/仓库现场，并将总时长严格压回 45 秒内。'
    },
    {
      cause: '卡点归因：主页承接与置顶未打消老板顾虑',
      desc: '短视频已经把高意向老板引到了主页，但主页简介无试用引导、未挂留资组件，且置顶仍是 2 分 53 秒企业文化宣传片，未能回答“好不好上手、怎么免费试用”。',
      action: '立刻优化主页简介首行明确“手机免费试用入口”、挂载蓝 V 企业留资卡，并将两条置顶替换为「30 秒扫码开单极简演示」与「真实商户改造前后对比」。'
    }
  ];
  const simBtns = document.querySelectorAll('#simTabs button');
  const simCause = document.getElementById('simCause');
  const simDesc = document.getElementById('simDesc');
  const simAction = document.getElementById('simAction');
  simBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      simBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const item = simData[Number(btn.dataset.sim)];
      simCause.textContent = item.cause;
      simDesc.textContent = item.desc;
      simAction.textContent = item.action;
    });
  });

  updateActiveUI(0);
})();

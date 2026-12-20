// ==========================================
// 1. 스크롤: 진행 바, 헤더 배경, 맨 위로 버튼, 현재 메뉴 표시
// ==========================================
const progress = document.getElementById('progress');
const header = document.getElementById('header');
const toTop = document.getElementById('toTop');
const gnb = document.getElementById('gnb');
const gnbLinks = [...gnb.querySelectorAll('a[href^="#"]')];
const chapters = gnbLinks.map((a) => document.querySelector(a.getAttribute('href')));

const sideNav = document.getElementById('sideNav');
const sideLinks = [...sideNav.querySelectorAll('a')];
const sideTargets = sideLinks.map((a) => document.querySelector(a.getAttribute('href')));
let lastY = window.scrollY;

// 스크롤 스파이: 화면 위쪽 1/3 지점을 지난 마지막 요소의 번호
function currentIndex(targets, y) {
    let current = -1;
    targets.forEach((el, i) => { if (el && el.offsetTop - window.innerHeight / 3 <= y) current = i; });
    return current;
}

function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${(y / max) * 100}%`;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > window.innerHeight);

    // 스마트 헤더: 내릴 때 숨기고, 올릴 때 다시 보여주기 (모바일 메뉴가 열려 있으면 유지)
    if (!gnb.classList.contains('open') && Math.abs(y - lastY) > 4) {
        header.classList.toggle('is-hidden', y > lastY && y > 200);
    }
    lastY = y;

    // 상단 메뉴 밑줄
    const gi = currentIndex(chapters, y);
    gnbLinks.forEach((a, i) => a.classList.toggle('active', i === gi));

    // 사이드 내비게이션: 첫 화면을 지나면 등장 + 현재 위치 표시
    sideNav.classList.toggle('show', y > window.innerHeight * 0.6);
    const si = currentIndex(sideTargets, y);
    sideLinks.forEach((a, i) => a.classList.toggle('active', i === si));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ==========================================
// 2. 모바일 메뉴 열기/닫기
// ==========================================
const menuBtn = document.getElementById('menuBtn');

menuBtn.addEventListener('click', () => {
    const open = gnb.classList.toggle('open');
    header.classList.toggle('menu-open', open);
});
gnb.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    gnb.classList.remove('open');
    header.classList.remove('menu-open');
}));

// ==========================================
// 3. 스크롤하면 내용이 아래에서 떠오르며 등장
// ==========================================
const revealTargets = document.querySelectorAll('.section > *, .part > *');
const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
    });
}, { rootMargin: '0px 0px -10% 0px' });

revealTargets.forEach((el) => {
    el.classList.add('reveal');
    revealer.observe(el);
});

// ==========================================
// 4. 탭 (data-tabs 영역마다 독립적으로 동작)
// ==========================================
document.querySelectorAll('[data-tabs]').forEach((group) => {
    const tabs = group.querySelectorAll('.tab');
    const panels = group.querySelectorAll('.tab-panel');

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            tabs.forEach((t) => t.classList.toggle('active', t === tab));
            panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === tab.dataset.tab));
        });
    });
});

// ==========================================
// 5. 취업 스텝 카드: 화살표 버튼으로 옆으로 넘기기
// ==========================================
const steps = document.getElementById('steps');

document.querySelectorAll('.steps-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const card = steps.querySelector('.step');
        const gap = parseFloat(getComputedStyle(steps).gap) || 0;
        steps.scrollBy({ left: Number(btn.dataset.dir) * (card.offsetWidth + gap), behavior: 'smooth' });
    });
});

// ==========================================
// 6. 코드 복사 버튼
// ==========================================
document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const code = btn.parentElement.querySelector('code').innerText;
        try {
            await navigator.clipboard.writeText(code);
            btn.textContent = '복사됨!';
        } catch {
            btn.textContent = '복사 실패';
        }
        setTimeout(() => (btn.textContent = '복사'), 1500);
    });
});

// PADONG App — 화면 전환과 인터랙션
const device = document.querySelector('.device');
const screens = document.querySelectorAll('.screen');
const nav = document.getElementById('bottomNav');
let current = 'splash';
let previous = 'home';

/* ---------- 화면 이동 ---------- */
function go(name) {
    const next = document.querySelector(`[data-screen="${name}"]`);
    if (!next || name === current) return;
    previous = current;
    current = name;

    screens.forEach(s => s.classList.toggle('active', s === next));
    device.classList.toggle('is-dark', next.classList.contains('dark'));

    // 하단 내비게이션: data-nav가 있는 화면에서만 보이기
    const navKey = next.dataset.nav;
    nav.classList.toggle('hidden', !navKey);
    nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.go === navKey));

    if (name === 'player') startPlayer(); else stopPlayer();
    if (name === 'splash') playSplash();
    closeMenu();
}

/* ---------- 스플래쉬: 로고 → 파동 한 번 → 로그인 ---------- */
const splash = document.querySelector('.splash');
let splashTimer = null;
function playSplash() {
    splash.classList.remove('play');
    void splash.offsetWidth; // 애니메이션을 처음부터 다시 재생
    splash.classList.add('play');
    clearTimeout(splashTimer);
    splashTimer = setTimeout(() => { if (current === 'splash') go('login'); }, 3400);
}

document.addEventListener('click', e => {
    const target = e.target.closest('[data-go]');
    if (target) { e.preventDefault(); go(target.dataset.go); return; }
    if (e.target.closest('[data-back]')) go(previous === 'player' ? 'home' : previous);
});

// 스플래쉬 → 로그인
nav.classList.add('hidden');


/* ---------- AI 파동동 채팅 ---------- */
const chatLog = document.getElementById('chatLog');
const chatForm = document.getElementById('chatForm');
const chatText = document.getElementById('chatText');
const chatMenu = document.getElementById('chatMenu');
const menuOpen = document.getElementById('menuOpen');

const replies = [
    [/^예/, '좋아요! 바밍타이거의 최신 소식을 알려드릴게요. 12월 19일 19:00에 ‘Balming Tiger’의 새 MV가 공개돼요! 🎉'],
    [/다시/, '그럼 다시 알려주세요! 요즘 가장 많이 듣는 아티스트는 누구예요?'],
    [/오늘의 노래|추천/, '오늘처럼 기분이 좋은 날엔 바밍타이거의 ‘Buri Buri’ 어때요? 아래 버튼으로 바로 들어보세요!'],
    [/슬프|우울|힘들/, '오늘 힘든 하루였군요. wave to earth의 ‘bad’를 들으며 잠깐 쉬어가요.'],
];

function addMsg(text, who) {
    const p = document.createElement('p');
    p.className = `msg ${who}`;
    p.textContent = text;
    chatLog.appendChild(p);
    chatLog.scrollTo({ top: chatLog.scrollHeight, behavior: 'smooth' });
    return p;
}

function botReply(userText) {
    const typing = addMsg('입력 중…', 'bot typing');
    const found = replies.find(([re]) => re.test(userText));
    const answer = found ? found[1] : `“${userText}” 저도 정말 좋아해요! 이 대화는 파동 보관함에 기록해 둘게요.`;
    setTimeout(() => {
        typing.remove();
        addMsg(answer, 'bot');
        if (/Buri Buri|bad/.test(answer)) {
            const btn = document.createElement('button');
            btn.className = 'pill solid';
            btn.dataset.go = 'player';
            btn.textContent = '노래 듣기 ▶';
            chatLog.appendChild(btn);
            chatLog.scrollTo({ top: chatLog.scrollHeight, behavior: 'smooth' });
        }
    }, 900);
}

function send(text) {
    text = text.trim();
    if (!text) return;
    addMsg(text, 'me');
    botReply(text);
}

chatForm.addEventListener('submit', e => {
    e.preventDefault();
    send(chatText.value);
    chatText.value = '';
});

chatLog.addEventListener('click', e => {
    const b = e.target.closest('[data-reply]');
    if (!b) return;
    b.parentElement.classList.contains('quick-replies') && b.parentElement.remove();
    send(b.dataset.reply);
});
chatMenu.addEventListener('click', e => {
    const b = e.target.closest('[data-reply]');
    if (b) { closeMenu(); send(b.dataset.reply); }
});

function closeMenu() { chatMenu.hidden = true; menuOpen.classList.remove('open'); }
menuOpen.addEventListener('click', () => {
    chatMenu.hidden = !chatMenu.hidden;
    menuOpen.classList.toggle('open', !chatMenu.hidden);
});
document.getElementById('menuClose').addEventListener('click', closeMenu);

/* ---------- 노래 듣기 ----------
   소리는 화면 아래 애플뮤직 플레이어가 재생.
   플레이어의 재생 위치는 페이지에서 읽을 수 없어서, 가사는 화면에 있는 동안 4초마다 넘어감. */
const lines = document.querySelectorAll('#lyrics li');
let line = 0, timer = null;

function renderPlayer() {
    lines.forEach((li, i) => {
        li.classList.toggle('on', i === line);
        li.classList.toggle('past', i < line);
    });
    const box = lines[0].parentElement;
    box.scrollTo({ top: Math.max(0, lines[line].offsetTop - box.offsetTop - 140), behavior: 'smooth' });
}
function startPlayer() {
    renderPlayer();
    if (!timer) timer = setInterval(() => { line = (line + 1) % lines.length; renderPlayer(); }, 4000);
}
function stopPlayer() { clearInterval(timer); timer = null; }

document.getElementById('likeBtn').addEventListener('click', e => e.currentTarget.classList.toggle('on'));
lines.forEach((li, i) => li.addEventListener('click', () => { line = i; renderPlayer(); }));

/* ---------- 파동 보관함 (캘린더) ---------- */
const arts = ['album-buriburi', 'album-bad', 'album-realize'];
const records = {
    '2025-2': [4, 5, 6, 10, 11, 12, 16, 18, 19, 21, 22, 25, 26],
    '2025-3': [3, 6, 8, 12, 13, 14, 15, 17, 19, 20],
};
function renderMonth(y, m) {
    const first = new Date(y, m - 1, 1).getDay();
    const last = new Date(y, m, 0).getDate();
    const has = records[`${y}-${m}`] || [];
    let cells = '<span></span>'.repeat(first);
    for (let d = 1; d <= last; d++) {
        const rec = has.includes(d);
        const today = y === 2025 && m === 3 && d === 20;
        cells += `<span class="day${rec ? ` has ${arts[d % 3]}` : ''}${today ? ' today' : ''}"${rec ? ' data-go="player"' : ''}>${d}</span>`;
    }
    return `<div class="month"><h3>${y}년 ${m}월</h3>
        <div class="week"><span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span></div>
        <div class="days">${cells}</div></div>`;
}
document.getElementById('calendarWrap').innerHTML = renderMonth(2025, 2) + renderMonth(2025, 3);

/* ---------- 커뮤니티 ---------- */
const feed = document.getElementById('feed');
feed.addEventListener('click', e => {
    // 글쓴이 사진·이름을 누르면 그 사람 프로필로
    const author = e.target.closest('.post header .avatar, .post header b');
    if (author) {
        const user = author.parentElement.dataset.user;
        user === 'leesubin' ? go('profile') : openUser(user);
        return;
    }
    const like = e.target.closest('.like-btn');
    if (like) {
        const n = like.querySelector('em');
        const on = like.classList.toggle('liked');
        n.textContent = Number(n.textContent) + (on ? 1 : -1);
    }
    const join = e.target.closest('.recruit .pill');
    if (join && !join.classList.contains('done')) {
        join.classList.add('done');
        join.textContent = '신청 완료';
        join.previousElementSibling.textContent = '참여인원 3/4';
    }
});
document.getElementById('postForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('postText');
    const text = input.value.trim();
    if (!text) return;
    const post = document.createElement('article');
    post.className = 'post';
    post.innerHTML = `<header data-user="leesubin"><span class="avatar xs art-ocean"></span><b>@leesubin</b><time>방금 전</time></header><p></p>
        <footer><button class="like-btn"><span class="ms">favorite</span><em>0</em></button><span><span class="ms">chat_bubble</span>0</span><span class="ms">share</span></footer>`;
    post.querySelector('p').textContent = text;
    feed.prepend(post);
    feed.scrollTo({ top: 0, behavior: 'smooth' });
    input.value = '';
});

/* ---------- 남의 프로필 ---------- */
const ARTISTS = {
    tiger:  { name: 'Balming Tiger', genre: '얼터너티브 케이팝/힙합', img: 'album-buriburi' },
    wave:   { name: 'Wave to Earth', genre: '인디 록', img: 'album-bad' },
    silica: { name: 'SILICA GEL', genre: '사이키델릭 록, 포스트 록', img: 'album-realize' },
};
const USERS = {
    amasubin: {
        avatar: 'art-peach', bio: '바밍타이거 입덕 3일차', followers: 12, following: 40, followsMe: false,
        artists: ['tiger'], tags: ['#힙합', '#얼터너티브', '#바밍타이거'],
        records: [
            { title: 'Buri Buri', artist: 'Balming Tiger', cover: 'album-buriburi', text: '처음 듣자마자 춤추고 싶어지는 노래. 하루 종일 흥얼거렸어요.', play: true },
            { title: 'SEXY NUKIM', artist: 'Balming Tiger', cover: 'art-tiger', text: '앨범 [January never dies]에서 제일 좋아하는 곡이에요.' },
        ],
    },
    hanjoooooo: {
        avatar: 'art-silica', bio: 'No pain, No gain', followers: 30, following: 54, followsMe: true,
        artists: ['silica'], tags: ['#락', '#인디 락', '#밴드', '#실리카겔', '#힙합'],
        records: [
            { title: 'T + Tik Tak Tok', artist: 'SILICA GEL', cover: 'art-tiger', text: '꼭 이 노래를 들어봐야 해요. 실리카겔 공연에서 처음 들었는데 그 날의 공기가 아직도 기억나요.' },
            { title: 'Realize', artist: 'SILICA GEL', cover: 'album-realize', text: '처음 이 노래를 마주했을 때 뮤직비디오 분위기에 압도됐어요. 아직도 매일 들어요.' },
            { title: 'NO PAIN', artist: 'SILICA GEL', cover: 'art-silica', text: '힘든 날엔 이 노래. 고통 없이 얻는 건 없다!' },
        ],
    },
    '222frame': {
        avatar: 'art-tiger', bio: '공연 다니는 게 취미예요', followers: 88, following: 102, followsMe: false,
        artists: ['silica', 'wave'], tags: ['#공연', '#밴드', '#인디', '#페스티벌'],
        records: [
            { title: 'Realize', artist: 'SILICA GEL', cover: 'album-realize', text: '공연에서 이 곡 첫 소절 나올 때 소름 돋았어요.' },
            { title: 'bad', artist: 'Wave to Earth', cover: 'album-bad', text: '공연 끝나고 집 가는 길에 들으면 여운이 오래가요.' },
        ],
    },
};

function openUser(id) {
    const u = USERS[id];
    if (!u) return;
    document.getElementById('userBody').innerHTML = `
        <div class="me">
            <span class="avatar lg ${u.avatar}"></span>
            <b>@${id}</b>
            <small>${u.bio}</small>
        </div>
        <div class="stats">
            <div><small>팔로워</small><b class="follower-count">${u.followers}</b></div>
            <div><small>팔로잉</small><b>${u.following}</b></div>
            <button class="pill solid follow-btn">${u.followsMe ? '맞팔로우' : '팔로우'}</button>
        </div>
        <h3 class="sec-title">리스너가 선호하는 아티스트</h3>
        <ul class="artist-list">${u.artists.map(k => ARTISTS[k]).map(a =>
            `<li><span class="avatar sm ${a.img}"></span><div><b>${a.name}</b><small>${a.genre}</small></div><span class="ms">chevron_right</span></li>`).join('')}</ul>
        <h3 class="sec-title">파동 해시태그 <small>리스너가 공개했어요</small></h3>
        <div class="tags">${u.tags.map(t => `<span>${t}</span>`).join('')}</div>
        <h3 class="sec-title">리스너 음악 기록</h3>
        <div class="records">${u.records.map(r =>
            `<article${r.play ? ' data-go="player"' : ''}><header><span class="cover ${r.cover}"></span><div><b>${r.title}</b><small>${r.artist}</small></div></header><p>${r.text}</p></article>`).join('')}</div>`;

    // 팔로우 버튼: 누르면 팔로잉으로 바뀌고 팔로워 수 +1
    const btn = document.querySelector('#userBody .follow-btn');
    const count = document.querySelector('#userBody .follower-count');
    btn.addEventListener('click', () => {
        const on = btn.classList.toggle('solid');
        btn.textContent = on ? (u.followsMe ? '맞팔로우' : '팔로우') : '팔로잉';
        count.textContent = u.followers + (on ? 0 : 1);
    });
    document.getElementById('userBody').scrollTop = 0;
    go('user');
}

/* ---------- 시작 화면 ---------- */
// 주소 뒤에 #chat 처럼 화면 이름을 붙이면 그 화면으로 바로 이동
const startAt = location.hash.slice(1);
if (document.querySelector(`[data-screen="${startAt}"]`)) {
    screens.forEach(s => s.style.transition = 'none');
    go(startAt);
    requestAnimationFrame(() => screens.forEach(s => s.style.transition = ''));
} else {
    playSplash();
}
window.addEventListener('hashchange', () => go(location.hash.slice(1)));

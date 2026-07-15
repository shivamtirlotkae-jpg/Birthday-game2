const parnavi=document.getElementById("parnavi");
const me=document.getElementById("me");
const cake=document.getElementById("cake");
const text=document.getElementById("text");
const container=document.getElementById("giftContainer");
const score=document.getElementById("score");
const envelope=document.getElementById("envelope");
const letterModal=document.getElementById("letterModal");
const letterInput=document.getElementById("letterInput");
const hint=document.getElementById("minigameHint");

let giftInterval = null;
let collected = 0;
let collisionInterval = null;

// Start positions
parnavi.style.left="-250px";
me.style.left="50%";
me.style.bottom="700px";

// Parnavi walks in
setTimeout(()=>{
    parnavi.style.transition="2s";
    parnavi.style.left="180px";
},500);

// Me falls from sky
setTimeout(()=>{
    me.style.transition="1s ease-in";
    me.style.bottom="170px";
},2500);

// Me steals cake
setTimeout(()=>{
    cake.style.transition=".5s";
    cake.style.left="48%";
},3800);

// Run away with cake
setTimeout(()=>{
    me.style.transition="2s linear";
    cake.style.transition="2s linear";

    me.style.left="120%";
    cake.style.left="120%";
},4500);

// Parnavi chases both
setTimeout(()=>{
    parnavi.style.transition="2s linear";
    parnavi.style.left="120%";
},5000);

setTimeout(()=>{
    alert("😂 Parnavi is chasing the thief!");
    startGiftMinigame();
},7200);

function startGiftMinigame(){
    text.classList.add("hidden");
    hint.classList.remove("hidden");
    container.classList.remove("hidden");
    score.classList.remove("hidden");
    parnavi.style.left="20px";
    // position parnavi above the grass using top for consistent drag behavior
    const groundTop = window.innerHeight - 170 - parnavi.offsetHeight;
    parnavi.style.bottom = 'auto';
    parnavi.style.top = Math.max(20, groundTop) + 'px';
    parnavi.style.transition="1.5s ease-out";
    parnavi.style.opacity="1";
    me.style.display="none";
    collected=0;
    score.textContent="🎁 Gifts: 0 / 10";
    giftInterval = setInterval(spawnGift, 600);
    // start collision checks between parnavi and gifts
    if(!collisionInterval) collisionInterval = setInterval(checkCollisions, 80);
}

function spawnGift(){
    const gift = document.createElement("div");
    gift.className="gift";
    gift.style.left=Math.random()*88+"vw";
    gift.style.top="-70px";
    container.appendChild(gift);

    let y=-70;
    let falling = true;
    const fall = setInterval(()=>{
        if(!falling) return;
        y += 4;
        gift.style.top = y + "px";
        if(y > window.innerHeight){
            clearInterval(fall);
            gift.remove();
        }
    },20);

    // store fall interval on element so collision collector can clear it
    gift._fall = fall;

    // gifts are not draggable; they are collected when `parnavi` overlaps them
    gift.onclick = () => {
        // allow click to collect as fallback
        falling = false;
        collectGift(gift, fall);
    };
}

// collision detection: collect gifts when parnavi overlaps them
function checkCollisions(){
    const pRect = parnavi.getBoundingClientRect();
    document.querySelectorAll('.gift').forEach(gift => {
        const gRect = gift.getBoundingClientRect();
        if(!(gRect.width && gRect.height)) return;
        const overlap = !(pRect.right < gRect.left || pRect.left > gRect.right || pRect.bottom < gRect.top || pRect.top > gRect.bottom);
        if(overlap){
            // clear fall interval if present
            if(gift._fall) clearInterval(gift._fall);
            collectGift(gift, gift._fall);
        }
    });
}

// Make parnavi draggable (pointer events) for desktop and touch
(() => {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    const onMove = (e) => {
        if(!dragging) return;
        const x = e.clientX - offsetX;
        const y = e.clientY - offsetY;
        // constrain inside window/game
        const maxX = window.innerWidth - parnavi.offsetWidth;
        const maxY = window.innerHeight - parnavi.offsetHeight - 20;
        parnavi.style.left = Math.min(Math.max(0, x), maxX) + 'px';
        parnavi.style.top = Math.min(Math.max(0, y), maxY) + 'px';
    };

    const onUp = (e) => {
        if(!dragging) return;
        dragging = false;
        parnavi.style.cursor = 'grab';
        try { parnavi.releasePointerCapture(e.pointerId); } catch(e){}
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
    };

    parnavi.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragging = true;
        parnavi.style.cursor = 'grabbing';
        offsetX = e.clientX - parnavi.offsetLeft;
        offsetY = e.clientY - parnavi.offsetTop;
        try { parnavi.setPointerCapture(e.pointerId); } catch(e){}
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
    });
})();

function collectGift(gift, fall){
    if(!gift.parentElement) return;
    clearInterval(fall);
    gift.remove();
    collected++;
    score.textContent = `🎁 Gifts: ${collected} / 10`;
    if(collected >= 10){
        finishMinigame();
    }
}

function finishMinigame(){
    clearInterval(giftInterval);
    giftInterval = null;
    document.querySelectorAll('.gift').forEach(gift => gift.remove());
    if(collisionInterval){ clearInterval(collisionInterval); collisionInterval = null; }
    hint.classList.add("hidden");
    score.textContent = `🎁 Gifts: 10 / 10`;
    me.style.display = "block";
    me.src = "assets/me.jpg";
    me.style.left = "50%";
    me.style.bottom = "220px";
    me.style.transform = "translateX(-50%) scale(1)";
    me.style.transition = "transform 0.5s ease, opacity 0.5s ease";
    me.style.opacity = "1";

    setTimeout(()=>{
        me.src = "assets/bomb.webp";
        me.style.transform = "translateX(-50%) scale(1.3)";
    }, 500);

    setTimeout(()=>{
        envelope.classList.remove("hidden");
    }, 1100);
}

// open envelope to read
envelope.addEventListener("click", () => {
    letterModal.classList.remove("hidden");
    letterInput.focus();
});

// reveal button to trigger blast and finale after reading
const revealBtn = document.getElementById('revealBtn');
if(revealBtn){
    revealBtn.addEventListener('click', ()=>{
        // hide modal and envelope
        letterModal.classList.add('hidden');
        envelope.classList.add('hidden');
        // hide minigame UI
        container.classList.add('hidden');
        score.classList.add('hidden');

        const blast = document.getElementById('blast');
        const finalCake = document.getElementById('finalCake');
        const finalText = document.getElementById('finalText');

        // show blast
        blast.classList.remove('hidden');
        requestAnimationFrame(()=> blast.classList.add('show'));

        // after blast animation
        setTimeout(()=>{
            blast.classList.remove('show');
            // keep blast briefly then hide
            setTimeout(()=> blast.classList.add('hidden'), 300);
            // reveal cake
            finalCake.classList.remove('hidden');

            // move parnavi to cake center
            const cakeRect = finalCake.getBoundingClientRect();
            const pHalfW = parnavi.offsetWidth/2;
            const targetLeft = cakeRect.left + (cakeRect.width/2) - pHalfW;
            const targetTop = cakeRect.top + cakeRect.height - parnavi.offsetHeight;
            parnavi.style.transition = '1s ease-out';
            parnavi.style.left = Math.max(0, targetLeft) + 'px';
            // use top positioning consistently
            parnavi.style.bottom = 'auto';
            parnavi.style.top = Math.max(0, targetTop) + 'px';

            // show final text after parnavi arrives
            setTimeout(()=>{
                finalText.classList.remove('hidden');
            }, 900);

        }, 700);
    });
}

letterModal.addEventListener("click", (event) => {
    if(event.target === letterModal) {
        letterModal.classList.add("hidden");
    }
});

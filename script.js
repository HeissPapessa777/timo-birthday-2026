function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");

    screens.forEach(screen => {
        screen.classList.remove("active");
    });

    const targetScreen = document.getElementById(screenId);
    if (!targetScreen) {
        console.warn("Screen not found:", screenId);
        return;
    }

    if (screenId === "level1") {
        resetLevel1State();
    }
    if (screenId === "level2") {
        resetLevel2State();
    }
    if (screenId === "camera") {
        resetCameraState();
    }
    // Init or teardown ending flee behavior
    if (screenId === "ending") {
        initFleeBehavior();
    } else {
        teardownFleeBehavior();
    }

    targetScreen.classList.add("active");
    updateProgress(screenId);
}

// Fleeing button behavior variables
let _fleeState = {
    container: null,
    noButton: null,
    mouseMoveHandler: null
};

function initFleeBehavior() {
    teardownFleeBehavior();
    const container = document.getElementById('ending-buttons');
    const noBtn = document.getElementById('ending-no');
    const yesBtn = document.getElementById('ending-yes');
    if (!container || !noBtn || !yesBtn) return;

    _fleeState.container = container;
    _fleeState.noButton = noBtn;

    // position noBtn at right initially
    noBtn.style.right = '0px';

    _fleeState.mouseMoveHandler = function (e) {
        const rect = noBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const THRESHOLD = 120; // pixels
        if (dist < THRESHOLD) {
            // move button to a random location within container bounds
            const parentRect = container.getBoundingClientRect();
            const maxX = Math.max(0, parentRect.width - rect.width - 8);
            const maxY = Math.max(0, parentRect.height - rect.height - 8);
            const newX = Math.floor(Math.random() * maxX);
            const newY = Math.floor(Math.random() * maxY);
            noBtn.style.transform = `translate(${newX - rect.left + parentRect.left}px, ${newY - rect.top + parentRect.top}px)`;
        }
    };

    container.addEventListener('mousemove', _fleeState.mouseMoveHandler);
}

function teardownFleeBehavior() {
    if (_fleeState && _fleeState.container && _fleeState.mouseMoveHandler) {
        _fleeState.container.removeEventListener('mousemove', _fleeState.mouseMoveHandler);
    }
    if (_fleeState.noButton) {
        _fleeState.noButton.style.transform = '';
        _fleeState.noButton.style.right = '';
    }
    _fleeState = { container: null, noButton: null, mouseMoveHandler: null };
}

function handleEndingYes() {
    showScreen('final');
}

function handleEndingNo(e) {
    // prevent click; keep fleeing behavior
    e.preventDefault();
    e.stopPropagation();
    // small nudge when clicked
    const btn = document.getElementById('ending-no');
    if (btn) {
        btn.style.transform = 'translateX(-30px)';
        setTimeout(() => { btn.style.transform = ''; }, 150);
    }
}

function resetLevel1State() {
    const result = document.getElementById("level1-result");
    const nextButton = document.getElementById("level1-next");
    if (!result || !nextButton) {
        return;
    }

    result.classList.add("hidden");
    result.classList.remove("bounce");
    result.textContent = "";
    nextButton.classList.add("hidden");
}

// Level 2 selection state
const level2Selected = new Set();
const level2Correct = new Set([
    "Dr, Kraus",
    "Horny King 🤴",
    "Evil King",
    "My precious baby",
    "Daddy",
    "Smart King",
    "Babe",
    "柯廷墨",
    "茶寶"
]);
const level2Incorrect = new Set([
    "Sweet Pea",
    "Gooning king",
    "Goblin",
    "Schatzi",
    "Honey",
    "Darling",
    "Pookie"
]);
let level2Toggle = false;

function handleNicknameToggle(name) {
    const result = document.getElementById("level2-result");
    const nextButton = document.getElementById("level2-next");

    const buttons = Array.from(document.querySelectorAll('.level2-quiz .nickname-button'));
    const btn = buttons.find(b => b.dataset.name === name);
    if (!btn || !result || !nextButton) return;

    if (level2Incorrect.has(name)) {
        result.classList.remove('hidden');
        result.textContent = "😝Ooopsie! I didn't call you that!";
        result.classList.add('bounce');
        setTimeout(() => {
            result.classList.remove('bounce');
            result.classList.add('hidden');
            result.textContent = '';
        }, 800);
        return;
    }

    if (level2Selected.has(name)) {
        level2Selected.delete(name);
        btn.classList.remove('selected');
    } else {
        level2Selected.add(name);
        btn.classList.add('selected');
    }

    if (isAllCorrectSelected()) {
        result.classList.remove('hidden');
        result.textContent = "🧡 Congrats! You got it all right!🧡";
        nextButton.classList.remove('hidden');
        return;
    }

    level2Toggle = !level2Toggle;
    result.classList.remove('hidden');
    nextButton.classList.add('hidden');
    result.textContent = level2Toggle ? "Timo, you got this! 💪🏻" : "Babe, some answers are still missing. 😔";
}

function isAllCorrectSelected() {
    if (level2Selected.size !== level2Correct.size) return false;
    for (const c of level2Correct) {
        if (!level2Selected.has(c)) return false;
    }
    return true;
}

function resetLevel2State() {
    level2Selected.clear();
    level2Toggle = false;
    const buttons = Array.from(document.querySelectorAll('.level2-quiz .nickname-button'));
    buttons.forEach(b => b.classList.remove('selected'));
    const result = document.getElementById("level2-result");
    const nextButton = document.getElementById("level2-next");
    if (result) {
        result.classList.add('hidden');
        result.textContent = '';
        result.classList.remove('bounce');
    }
    if (nextButton) nextButton.classList.add('hidden');
}

function resetCameraState() {
    const rollButton = document.getElementById("camera-roll");
    const readyButton = document.getElementById("camera-ready");
    const note = document.getElementById("camera-note");

    if (rollButton) rollButton.classList.remove('hidden');
    if (readyButton) readyButton.classList.add('hidden');
    if (note) {
        note.classList.add('hidden');
        note.textContent = '';
    }
}

const letterChunks = [
    "Lieber Timo,\n\nmöchte den ganzen Brief auf Deutsch schreiben, aber ich habe leider nicht so viel Zeit, um diesen Brief wieder und wieder zu bearbeiten. Vielleicht schreibe ich später auf Englisch. Haha\n\nIch hoffe, dass du bis dahin das kleine Spiel genießt. Ich habe so viel Zeit für das ganze Spiel investiert. Ich habe noch nie programmieren gelernt, aber ich schaffe das. Bitte sag mir, dass ich das so gut gemacht habe, haha.",
    "Du bist wirklich ein so guter Freund. Ich habe ganz viele Texte, Sprachnachrichten, Snaps, Fotos usw. noch einmal durchgeschaut, weil ich dieses Spiel machen möchte.\n\nDann habe ich bemerkt, dass du immer für mich da bist.\n\nIch bin so dankbar, dass du immer da bist, und versuchst dein Bestes, um mir zu helfen. Entweder Gespräche über das Leben oder, hehe, unsere Late-Night-Gespräche.\n\nAußerdem merke ich, dass wir uns so sehr verändert haben. Aber weißt du, was sich nicht verändert hat?\n\nUnsere Freundschaft!!!\n\nAuch wenn ich manchmal ziemlich viel gemeckert habe, ist sie immer da. lol.\n\nDanke, dass du unsere Freundschaft nie aufgegeben hast.\n\nHab dich ganz lieb.",
    "Ich habe vor ein paar Monaten angefangen, mir viele Gedanken über dein Geburtstagsgeschenk bzw. deine Geburtstagsüberraschung zu machen.\n\nIch habe keine Antwort auf meine Frage nach der Adresse für das Paket bekommen.\n\nDaher war ich ziemlich traurig.\n\nUnd wir haben auch ein paar bumpy roads getroffen.\n\nNicht so einfach, aber ich bin froh, dass wir das geschafft haben.\n\nUnd ich habe das Spiel, dein personalisiertes Geburtstagsspiel, fertiggestellt. Yippee!\n\nAb hier schreibe ich lieber auf Englisch, sonst sitze ich morgen noch an diesem Brief. 😂\n\nMein Deutsch kommt langsam an seine Grenzen.\n\nTime to switch to English.",
    "Coding this made me question my choices and life, haha.\n\nBut like our friendship, I didn’t and won’t give up.\n\nI’ve been really busy lately.\n\nI have to squeeze in time to do this surprise, haha, but I believe it is worth it.\n",
    "It’s always a bummer that we didn't take photos together in 2022.\n\nSo I generated an avatar of us, haha, as our picture together, hahaha. Hope u like it.\n",
    " Last but not least!! \n\nHappy 22nd Birthday, my sweet baby! \n\nI wish you all the best. \n\nI hope you pass all your goddamn hard exams. \n\nI hope your upcoming residency training goes super well. \n\nI hope ur knees don't hurt anymore. \n\nI hope you'll always be happy and find happiness in your life every day. \n\nRemember, whenever life feels hard (or you are), I'm always here by your side. ;)  hahaha",
    "My precious baby, hab dich ganz doll lieb 🧡\n\nAnd omg, again, love you so so so so much and also miss you so so so so so much.\n\n🎂Happy Birthday to my precious baby. 🎉🥳\n\nLiebe Grüße\nSiying P.🧡\n"
];
let currentLetterChunk = 0;

function openLetterPage() {
    const text = document.getElementById("letter-text");
    const nextButton = document.getElementById("letter-next");
    const progressBar = document.getElementById("letter-progress-bar");
    const letterCard = document.getElementById("letter-card");
    if (!text || !nextButton || !progressBar || !letterCard) return;

    currentLetterChunk = 0;
    text.textContent = letterChunks[currentLetterChunk] || "";
    resetLetterScroll();
    updateLetterNavigation();
    updateLetterProgress();
    showScreen("letter");
}

function advanceLetter() {
    const text = document.getElementById("letter-text");
    if (!text) return;

    currentLetterChunk++;
    if (currentLetterChunk >= letterChunks.length) {
        showScreen("ending");
        return;
    }

    text.textContent = letterChunks[currentLetterChunk];
    resetLetterScroll();
    updateLetterNavigation();
    updateLetterProgress();
}

function goBackLetter() {
    const text = document.getElementById("letter-text");
    if (!text || currentLetterChunk === 0) return;

    currentLetterChunk--;
    text.textContent = letterChunks[currentLetterChunk];
    resetLetterScroll();
    updateLetterNavigation();
    updateLetterProgress();
}

function resetLetterScroll() {
    const letterCard = document.getElementById("letter-card");
    const letterImage = document.getElementById("letter-image");
    if (letterCard) {
        letterCard.scrollTop = 0;
    }
    if (letterImage) {
        letterImage.classList.add("hidden");
    }
}

function updateLetterNavigation() {
    const backButton = document.getElementById("letter-back");
    const nextButton = document.getElementById("letter-next");
    const showPicButton = document.getElementById("letter-show-pic");
    const footer = document.querySelector(".letter-footer");
    if (!backButton || !nextButton || !showPicButton || !footer) return;

    const isFirstChunk = currentLetterChunk === 0;
    const isFinalChunk = currentLetterChunk === letterChunks.length - 1;

    backButton.classList.toggle("hidden", isFirstChunk);
    nextButton.textContent = "weiter→";
    // Show the picture button on the fifth chunk (0-based index 4)
    const PHOTO_CHUNK_INDEX = 4;
    showPicButton.classList.toggle("hidden", currentLetterChunk !== PHOTO_CHUNK_INDEX);
}

function showMeThePic() {
    const modal = document.getElementById("avatar-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.setAttribute('aria-hidden', 'false');
    // focus trap: focus close button
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
    document.addEventListener('keydown', avatarEscHandler);
}

function closeModal() {
    const modal = document.getElementById("avatar-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', avatarEscHandler);
}

function avatarEscHandler(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
}

function updateLetterProgress() {
    const progressBar = document.getElementById("letter-progress-bar");
    if (!progressBar) return;
    const total = letterChunks.length;
    const percent = total > 0 ? Math.round(((currentLetterChunk + 1) / total) * 100) : 0;
    progressBar.style.width = percent + "%";
    progressBar.textContent = percent + "%";
}

function handleCameraRoll() {
    const note = document.getElementById("camera-note");
    const rollButton = document.getElementById("camera-roll");
    const readyButton = document.getElementById("camera-ready");

    if (!note || !rollButton || !readyButton) return;

    note.classList.remove('hidden');
    note.textContent = "Video, pls 🙏.";
    rollButton.classList.add('hidden');
    readyButton.classList.remove('hidden');
}

function updateProgress(screenId) {
    const progress = document.getElementById("progress-bar");
    if (!progress) {
        return;
    }

    const percentage = {
        home: 20,
        camera: 30,
        level1: 40,
        level2: 60,
        level3: 80,
        letter: 90,
        ending: 95,
        final: 100
    };

    const width = percentage[screenId];
    progress.style.width = width ? width + "%" : "0%";
}

function handleCountryChoice(country) {
    const result = document.getElementById("level1-result");
    const nextButton = document.getElementById("level1-next");

    if (!result || !nextButton) {
        return;
    }

    result.classList.remove("hidden");
    nextButton.classList.add("hidden");

    if (country === "Taiwan") {
        result.textContent = "❤️ Bingo! You got it!❤️";
        nextButton.classList.remove("hidden");
        result.classList.remove("bounce");
        return;
    }

    result.textContent = "🤨Come on. Seriously?";
    result.classList.add("bounce");

    setTimeout(() => {
        result.classList.remove("bounce");
        result.classList.add("hidden");
        result.textContent = "";
    }, 800);
}

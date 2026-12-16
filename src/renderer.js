import './index.css';
import "./assets/fonts/Inter-VariableFont_opsz,wght.ttf";

// Import the components you want to use
import "./components/svelte/index.js";

import "@awesome.me/webawesome/dist/components/icon/icon.js";
import "@awesome.me/webawesome/dist/components/callout/callout.js";
import "@awesome.me/webawesome/dist/components/page/page.js";

// TODO: Replace the WET code with this pattern:
const elements = Object.fromEntries(
    [
        'lesson-body-input',
        'import-form',
        'lesson-list',
    ].map(id => [id, document.getElementById(id)])
);

const lessonBodyInput = document.getElementById('lesson-body-input');
const importForm = document.getElementById('import-form');
const lessonList = document.getElementById('lesson-list');
const lessonTitleInput = document.getElementById('lesson-title-input');
const lessonTitleDisplay = document.getElementById('lesson-title-display');
const lessonBodyDisplay = document.getElementById('lesson-body-display');
const lessonModal = document.getElementById('lesson-modal');
const downloadModal = document.getElementById('download-modal');
const chatModal = document.getElementById('chat-modal');
const lessonPage = document.getElementById('lesson-page');
const backButton = document.getElementById('back-btn');
const wordModal = document.getElementById('word-modal');
const wordModalCloseButton = document.getElementById('word-modal-close');
const wordModalTitle = document.getElementById('word-modal-title');
const wordModalDefinition = document.getElementById('word-modal-definition');
const wordModalFamiliarity = document.getElementById('word-modal-familiarity');
const wordModalNotes = document.getElementById('word-modal-notes');
const downloadTranslationModelButton = document.getElementById('download-translation-model-btn');
const downloadTtsModelButton = document.getElementById('download-pronunciation-model-btn');
const libraryToolbarButton = document.getElementById('library-toolbar-btn');
const aiModelsToolbarButton = document.getElementById('ai-models-toolbar-btn');
const aiChatToolbarButton = document.getElementById('ai-chat-toolbar-btn');
const ttsModelCard = document.getElementById('tts-model-card');
const translationModelCard = document.getElementById('translation-model-card');
const pronunciationIcon = document.getElementById('word-modal-pronunciation');
const saveWordModalButton = document.getElementById('word-modal-save');
const wordDialogDeleteButton = document.getElementById('word-dialog-delete-btn');
const wordDialogCloseButton = document.getElementById('word-dialog-close-btn');

let currentLessonId = null;
let translationModelInstalled = false;
let ttsModelInstalled = false;
let prevX;
let prevY;
let blockClick = false;
let ttsIsAlreadyProcessing = false;
const audioCtx = new AudioContext();

const showToast = (message, isError = false) => {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.classList.add('toast');
    toast.style.background = isError ? '#b91c1c' : '#2563eb';
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2000);
};

const handleAddLesson = async () => {
    const title = lessonTitleInput.value.trim();
    const lesson = lessonBodyInput.value.trim();
    if (title && lesson) {
        await window.api.addLesson(title, lesson);
        lessonTitleInput.value = '';
        lessonBodyInput.value = '';
        showToast('Lesson added successfully.');
        renderLessons();
    } else {
        showToast('Please fill in both the title and lesson fields.', true);
    }
};

importForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleAddLesson();
});

backButton.addEventListener('click', () => {
    lessonPage.hidden = true;
    lessonModal.hidden = false;
    renderLessons();
});

libraryToolbarButton.addEventListener('click', () => {
    lessonPage.hidden = true;
    downloadModal.hidden = true;
    chatModal.hidden = true;
    lessonModal.hidden = false;
    renderLessons();
});

aiModelsToolbarButton.addEventListener('click', async () => {
    lessonPage.hidden = true;
    lessonModal.hidden = true;
    chatModal.hidden = true;
    updateInstallUi();
    downloadModal.hidden = false;
});

aiChatToolbarButton.addEventListener('click', async () => {
    lessonPage.hidden = true;
    lessonModal.hidden = true;
    downloadModal.hidden = true;
    chatModal.hidden = false;
});

const updateInstallUi = async () => {
    if (!translationModelInstalled) {
        translationModelInstalled = await window.api.checkTranslationModelExists();
    }
    if (!ttsModelInstalled) {
        ttsModelInstalled = await window.api.checkTtsModelExists();
    }

    if (ttsModelInstalled) {
        const bar = ttsModelCard.querySelector('wa-progress-bar');
        bar.hidden = true;
        ttsModelCard.querySelector('.installation-status').hidden = false;
        const ttsButton = ttsModelCard.querySelector('button');
        if (ttsButton) ttsButton.disabled = true;
    }
    if (translationModelInstalled) {
        const bar = translationModelCard.querySelector('wa-progress-bar');
        bar.hidden = true;
        translationModelCard.querySelector('.installation-status').hidden = false;
        const translationButton = translationModelCard.querySelector('button');
        if (translationButton) translationButton.disabled = true;
    }
};

const renderLessons = async () => {
    const lessons = await window.api.getAllLessons();
    const sortedLessons = [...lessons].sort((a, b) => {
        const aTime = new Date(a.last_opened || 0).getTime();
        const bTime = new Date(b.last_opened || 0).getTime();
        return bTime - aTime;
    });

    lessonList.innerHTML = sortedLessons.map(lesson =>
        `<div id="${lesson.lesson_id}" class="lesson-item">
    <h3>${lesson.title}</h3>
    <button data-action="edit">Edit lesson</button>
    <button data-action="delete">Delete lesson</button>
    </div>`
    ).join('');
};

renderLessons();

const escapeHtml = (text) => {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const getFamiliarityClass = (familiarity) => {
    const value = Number(familiarity);
    if (value === 1) return 'familiarity-1';
    if (value === 2) return 'familiarity-2';
    if (value === 3) return 'familiarity-3';
    if (value === 4) return 'familiarity-4';
    if (value === 5) return 'familiarity-5';
    return '';
};

const normalizeDefinition = (definition) => {
    return String(definition ?? '').replace(/^(?:Definition:\s*)+/i, '').trim();
};

const renderLessonBody = async (text) => {
    const parts = text.split(/([A-Za-zÀ-ÖØ-öø-ÿœŒ’'-]+)/g);
    const progressCache = new Map();
    const wordTokens = parts.filter((part) => /^[A-Za-zÀ-ÖØ-öø-ÿœŒ’'-]+$/.test(part));
    const uniqueWords = [...new Set(wordTokens.map((word) => word.toLowerCase()))];

    // Take the words (which have been validated as words and converted to lowercase), check their progress, and make a map.
    for (const word of uniqueWords) {
        const progress = await window.api.getWordProgress(word);
        progressCache.set(word, progress?.familiarity ?? 0);
    }

    // Get list of compound words
    const compoundWords = await window.api.getCompoundWords();
    const normalizedText = text.toLowerCase();
    const compoundWordsInText = compoundWords.filter((el) => normalizedText.includes(el.word.toLowerCase()));

    // Parse individual words into strings of styled HTML spans
    const individualWordsHtml = parts.map((part) => {
        if (/^[A-Za-zÀ-ÖØ-öø-ÿœŒ’'-]+$/.test(part)) {
            const normalized = part.toLowerCase();
            const familiarityClass = getFamiliarityClass(progressCache.get(normalized));
            const className = ['word-token', familiarityClass].filter(Boolean).join(' ');
            return `<span class="${className}" data-word="${escapeHtml(normalized)}">${escapeHtml(part)}</span>`;
        }
        return escapeHtml(part);
    })

    const spanRegex = new RegExp(`<span[^>]*data-word="([^"]*)"[^>]*>`); // Looks for a <span> tag and captures the value of its data-word attribute

    // Iterate over the compound words found in the text
    for (let i = 0; i < compoundWordsInText.length; i++) {
        const compoundWord = compoundWordsInText[i];
        const compoundParts = compoundWord.word.split(' '); // Ex. "je m'appelle" becomes "je" and "m'appelle"
        let partToMatch = 0; // 0 , 1
        let indicesOfCompoundWords = [];

        // Iterate over the individual words
        for (let j = 0; j < individualWordsHtml.length; j++) {
            const individualWord = individualWordsHtml[j]; // ex. `<span class=".level_1" data-word="bonjour">Bonjour</span>`;
            // Check its data-word attribute to see if it matches the nth part of the compound word we're searching for.
            // Ex. Does the individual word "Je" match the substring "Je" of the compound word "Je m'appelle"?
            const match = spanRegex.exec(individualWord);
            // The data-word attribute is already escaped when it was inserted into the HTML, so
            // re-escaping it here would turn entities like &#39; into &amp;#39;.
            const matchWordValue = match ? match[1] : null;
            const escapedPartToMatch = escapeHtml(compoundParts[partToMatch]);

            // Runs when there's a match with part of the compound word we're searching for.
            if (matchWordValue == escapedPartToMatch) {
                indicesOfCompoundWords.push(j);
                // If there are no more substrings to match, then we've found the entire compound word at index j of the individualWordsHtml array.
                if (partToMatch === compoundParts.length - 1) {
                    // Get the familiarity level for the compound word
                    const wordInDb = await window.api.getWordProgress(compoundWord.word);
                    const familiarityClass = getFamiliarityClass(wordInDb.familiarity);
                    // Wrap the first and last indices in a compound word span
                    const firstSpanOfCompoundWord = individualWordsHtml[indicesOfCompoundWords[0]];
                    individualWordsHtml[indicesOfCompoundWords[0]] = `<span class="compound-word word-token ${familiarityClass}" data-word="${escapeHtml(compoundWord.word)}">${firstSpanOfCompoundWord}`;
                    individualWordsHtml[indicesOfCompoundWords[indicesOfCompoundWords.length - 1]] += `</span>`;

                    // Reset the part of the word that we're looking for and empty the indices array
                    partToMatch = 0;
                    indicesOfCompoundWords = [];

                    // If we've searched the entire array of individual words, then there are no more possible instances of the current compound word, so continue to the next compound word.
                    if (j == individualWordsHtml.length - 1) {
                        break;
                    }
                }
                partToMatch++;
            } else {
                if (matchWordValue !== null) {
                    // Empty the indices array and reset the part counter
                    indicesOfCompoundWords = [];
                    partToMatch = 0;
                }
            }
        }
    }

    return individualWordsHtml.join('');
};

const getLessonContent = async (lessonId) => {
    const lessonContent = await window.api.getLessonById(lessonId);

    if (lessonContent) {
        lessonTitleDisplay.textContent = lessonContent.title;
        lessonBodyDisplay.innerHTML = await renderLessonBody(lessonContent.body_text);
    } else {
        showToast('Lesson not found.', true);
    }
};

const openWordModal = async (word) => {
    try {
        const [translation, progress] = await Promise.all([
            window.api.getTranslationForWord(word),
            window.api.getWordProgress(word),
        ]);
        wordModalTitle.textContent = word;
        wordModalFamiliarity.dataset.familiarity = progress?.familiarity ?? 1;
        wordModalNotes.value = progress?.notes ?? '';
        wordModal.dataset.currentWord = word;
        wordModal.classList.remove('hidden');

        // If the translation definition exists in either table, display that. Otherwise translate using the LLM.
        const definition = normalizeDefinition(translation?.trans_list ?? translation?.definition);
        if (definition) {
            wordModalDefinition.innerHTML = `
      <div><strong>Definition:</strong> ${definition}</div>
      `;
        } else if (translationModelInstalled) {
            wordModalDefinition.textContent = 'Translating...';
            try {
                const translatedText = await window.api.translateText(word);
                wordModalDefinition.textContent = translatedText;
            } catch (error) {
                console.error(`Translation failed for "${word}":`, error);
                wordModalDefinition.textContent = 'Translation failed.';
                showToast('Translation failed. Check console for details.', true);
            }
        } else {
            wordModalDefinition.innerHTML = `<div>No dictionary entry found for this word.</div>`;
        }

        // If the audio already exists for this word, play that instead of regenerating it.
        if (progress?.audio) {
            const buf = progress.audio;
            const floats = new Float32Array(
                buf.buffer,
                buf.byteOffset,
                buf.byteLength / Float32Array.BYTES_PER_ELEMENT
            );
            playBytesAsAudio(floats);
        } else {
            const audioBytes = await window.api.pronounceText(word);
            playBytesAsAudio(audioBytes);
            await window.api.saveWordAudio(word, audioBytes);
        }
    } catch (error) {
        console.error(`Unable to translate ${word}. Error: ${error}`);
    }
};

const closeWordModal = () => {
    wordModal.dataset.currentWord = '';
    wordModal.classList.add('hidden');
};

const saveWordProgress = async () => {
    const word = wordModal.dataset.currentWord.toLowerCase();
    if (!word) return;

    const definition = normalizeDefinition(wordModalDefinition.textContent);
    const familiarity = parseInt(wordModalFamiliarity.dataset.familiarity, 10) || 1;
    const notes = wordModalNotes.value.trim();
    const isCompound = word.includes(' ') ? 1 : 0;
    await window.api.saveWordProgress(word, definition, familiarity, notes, isCompound);
    showToast('Word details saved.');

    if (currentLessonId) {
        await getLessonContent(currentLessonId);
    }
};

wordModalCloseButton.addEventListener('click', () => {
    saveWordProgress();
    closeWordModal();
});

// Speaker icon in the word definition modal.
pronunciationIcon.addEventListener('click', async () => {
    if (ttsIsAlreadyProcessing) {
        showToast(`This word's audio is already being processed.`);
        return;
    } else {
        // Call the TTS and pass the selected word or phrase
        try {
            let currWord = wordModal.dataset.currentWord;
            const buf = await window.api.pronounceText(currWord);
            const floats = new Float32Array(
                buf.buffer,
                buf.byteOffset,
                buf.byteLength / Float32Array.BYTES_PER_ELEMENT
            );
            playBytesAsAudio(floats);
        } catch (error) {
            console.log(error);
        }
    }
});

// Open the word modal when an individual word is clicked.
lessonBodyDisplay.addEventListener('click', (event) => {
    if (!blockClick) {
        const wordToken = event.target.closest('.word-token');
        if (!wordToken) return;
        const word = wordToken.dataset.word;
        if (word) {
            openWordModal(word);
        }
    }
});

// Listen for user to select a familiarity level in the word definition modal
wordModalFamiliarity.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.name !== 'familiarity') return;
    // If the input is anything besides delete, update familiarity to the new level. Otherwise confirm that the user wants to delete the word.
    if (input.value !== "delete") {
        wordModalFamiliarity.dataset.familiarity = input.value;
    } else {

    }
    //
});

const updateLessonContent = async (lessonId, updates) => {
    await window.api.updateLesson(lessonId, updates);
};

// Load the clicked lesson.
lessonList.addEventListener('click', async (event) => {
    const lessonItem = event.target.closest('.lesson-item');
    // There's another listener for each div in the list that handles when the user clicks the delete or edit buttons.
    // But clicking those buttons still triggers this listener, which we don't want. 
    const wasButton = event.target instanceof HTMLButtonElement;
    if (!lessonItem || wasButton) {
        return;
    }

    const lessonId = lessonItem.id;
    if (lessonId) {
        currentLessonId = lessonId;
        lessonModal.hidden = true;
        lessonPage.hidden = false;
        const clickedAt = new Date().toISOString();
        updateLessonContent(lessonId, { last_opened: clickedAt });
        getLessonContent(lessonId);

        if (!translationModelInstalled) {
            translationModelInstalled = await window.api.checkTranslationModelExists();
        }
    }
});

lessonBodyDisplay.addEventListener('mousedown', (e) => {
    prevX = e.clientX;
    prevY = e.clientY;
});

// Lets you select more than one word by clicking and dragging over the words that should be translated. 
lessonBodyDisplay.addEventListener('mouseup', (e) => {
    // If the mouse position has changed since mousedown, the user is selecting multiple words, so stop
    // the default click event from firing since that's only used for individual words.
    if (e.clientX !== prevX || e.clientY !== prevY) {
        blockClick = true;
        const startNode = document.getSelection().anchorNode;
        const endNode = document.getSelection().focusNode;
        const range = document.createRange();

        range.setStart(startNode, 0);
        range.setEndAfter(endNode);
        const rangeText = range.toString().trim();
        openWordModal(rangeText);
    } else {
        blockClick = false;
    }
});

downloadTtsModelButton.addEventListener('click', async () => {
    try {
        const bar = ttsModelCard.querySelector('wa-progress-bar');
        bar.hidden = false;
        await window.api.downloadTtsModel();
        showToast('Tts model downloaded successfully.');
        updateInstallUi();
        bar.hidden = true;
    } catch (error) {
        bar.hidden = true;
        showToast('Tts model download failed. Check console for details.', true);
    }
});

downloadTranslationModelButton.addEventListener('click', async () => {
    try {
        const bar = translationModelCard.querySelector('wa-progress-bar');
        bar.hidden = false;
        await window.api.downloadTranslationModel();
        showToast('Translation model downloaded successfully.');
        updateInstallUi();
    } catch (error) {
        bar.hidden = true;
        showToast('Translation model download failed. Check console for details.', true);
    }
});

lessonList.addEventListener('click', async (e) => {
    try {
        const button = e.target.closest('button[data-action]');
        if (!button) return;

        const lessonDiv = button.closest('.lesson-item');
        const lessonId = lessonDiv.id;
        const action = button.dataset.action;

        if (action.toString() == 'delete') {
            await window.api.deleteLesson(lessonId);
            renderLessons();
        }
    } catch (error) {
        console.log(`Error: ${error}`);
    }
});

lessonPage.addEventListener('click', (e) => {
    // If the word modal is visible and the user clicked anything that's not a span, close the modal.
    // Note: The modal should remain visible if they click a span because the new word will use the modal anyhow.
    const wordModalIsVisible = !wordModal.classList.contains('hidden');
    const tagName = e.target.tagName.toUpperCase();
    if (wordModalIsVisible && tagName !== 'SPAN') {
        saveWordProgress();
        closeWordModal();
    }
    if (wordModalIsVisible && tagName === 'SPAN') {
        saveWordProgress();
    }
}, { capture: true }); // This listener uses the capture flag since I need it to fire before the other click event listener.

saveWordModalButton.addEventListener('click', async () => {
    saveWordProgress();
    closeWordModal();
    if (currentLessonId) {
        await getLessonContent(currentLessonId);
    }
});

wordDialogCloseButton.addEventListener('click', async () => {
    saveWordProgress();
    closeWordModal();
    if (currentLessonId) {
        await getLessonContent(currentLessonId);
    }
});

wordDialogDeleteButton.addEventListener('click', async () => {
    try {
        console.log('deleting');
        await window.api.deleteWord(wordModal.dataset.currentWord)
    } catch (error) {
        console.log(error);
    }
    closeWordModal();
    if (currentLessonId) {
        await getLessonContent(currentLessonId);
    }
});

const playBytesAsAudio = (bytesArr) => {
    const buffer = audioCtx.createBuffer(1, bytesArr.length, 44100) // I got the sample rate from the tts model's config.json
    buffer.copyToChannel(bytesArr, 0);
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtx.destination);
    source.start();
};





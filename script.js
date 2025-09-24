document.addEventListener('DOMContentLoaded', () => {
    const hiraganaGuessBtn = document.getElementById('hiragana-guess-btn');
    const katakanaGuessBtn = document.getElementById('katakana-guess-btn');
    const wordBuildHiraganaBtn = document.getElementById('word-build-hiragana-btn');
    const wordBuildRomanjiBtn = document.getElementById('word-build-romanji-btn');
    const gameArea = document.getElementById('game-area');

    hiraganaGuessBtn.addEventListener('click', () => startGame('hiragana-guess'));
    katakanaGuessBtn.addEventListener('click', () => startGame('katakana-guess'));
    wordBuildHiraganaBtn.addEventListener('click', () => startGame('word-build-hiragana'));
    wordBuildRomanjiBtn.addEventListener('click', () => startGame('word-build-romanji'));

    const hiragana = [
        { char: 'あ', romaji: 'a' }, { char: 'い', romaji: 'i' }, { char: 'う', romaji: 'u' }, { char: 'え', romaji: 'e' }, { char: 'お', romaji: 'o' },
        { char: 'か', romaji: 'ka' }, { char: 'き', romaji: 'ki' }, { char: 'く', romaji: 'ku' }, { char: 'け', romaji: 'ke' }, { char: 'こ', romaji: 'ko' },
        { char: 'さ', romaji: 'sa' }, { char: 'し', romaji: 'shi' }, { char: 'す', romaji: 'su' }, { char: 'せ', romaji: 'se' }, { char: 'そ', romaji: 'so' },
        { char: 'た', romaji: 'ta' }, { char: 'ち', romaji: 'chi' }, { char: 'つ', romaji: 'tsu' }, { char: 'て', romaji: 'te' }, { char: 'と', romaji: 'to' },
        { char: 'な', romaji: 'na' }, { char: 'に', romaji: 'ni' }, { char: 'ぬ', romaji: 'nu' }, { char: 'ね', romaji: 'ne' }, { char: 'の', romaji: 'no' },
        { char: 'は', romaji: 'ha' }, { char: 'ひ', romaji: 'hi' }, { char: 'ふ', romaji: 'fu' }, { char: 'へ', romaji: 'he' }, { char: 'ほ', romaji: 'ho' },
        { char: 'ま', romaji: 'ma' }, { char: 'み', romaji: 'mi' }, { char: 'む', romaji: 'mu' }, { char: 'め', romaji: 'me' }, { char: 'も', romaji: 'mo' },
        { char: 'や', romaji: 'ya' }, { char: 'ゆ', romaji: 'yu' }, { char: 'よ', romaji: 'yo' },
        { char: 'ら', romaji: 'ra' }, { char: 'り', romaji: 'ri' }, { char: 'る', romaji: 'ru' }, { char: 'れ', romaji: 're' }, { char: 'ろ', romaji: 'ro' },
        { char: 'わ', romaji: 'wa' }, { char: 'を', romaji: 'wo' },
        { char: 'ん', romaji: 'n' }
    ];

    const katakana = [
        { char: 'ア', romaji: 'a' }, { char: 'イ', romaji: 'i' }, { char: 'ウ', romaji: 'u' }, { char: 'エ', romaji: 'e' }, { char: 'オ', romaji: 'o' },
        { char: 'カ', romaji: 'ka' }, { char: 'キ', romaji: 'ki' }, { char: 'ク', romaji: 'ku' }, { char: 'ケ', romaji: 'ke' }, { char: 'コ', romaji: 'ko' },
        { char: 'サ', romaji: 'sa' }, { char: 'シ', romaji: 'shi' }, { char: 'ス', romaji: 'su' }, { char: 'セ', romaji: 'se' }, { char: 'ソ', romaji: 'so' },
        { char: 'タ', romaji: 'ta' }, { char: 'チ', romaji: 'chi' }, { char: 'ツ', romaji: 'tsu' }, { char: 'テ', romaji: 'te' }, { char: 'ト', romaji: 'to' },
        { char: 'ナ', romaji: 'na' }, { char: 'ニ', romaji: 'ni' }, { char: 'ヌ', romaji: 'nu' }, { char: 'ネ', romaji: 'ne' }, { char: 'ノ', romaji: 'no' },
        { char: 'ハ', romaji: 'ha' }, { char: 'ヒ', romaji: 'hi' }, { char: 'フ', romaji: 'fu' }, { char: 'ヘ', romaji: 'he' }, { char: 'ホ', romaji: 'ho' },
        { char: 'マ', romaji: 'ma' }, { char: 'ミ', romaji: 'mi' }, { char: 'ム', romaji: 'mu' }, { char: 'メ', romaji: 'me' }, { char: 'モ', romaji: 'mo' },
        { char: 'ヤ', romaji: 'ya' }, { char: 'ユ', romaji: 'yu' }, { char: 'ヨ', romaji: 'yo' },
        { char: 'ラ', romaji: 'ra' }, { char: 'リ', romaji: 'ri' }, { char: 'ル', romaji: 'ru' }, { char: 'レ', romaji: 're' }, { char: 'ロ', romaji: 'ro' },
        { char: 'ワ', romaji: 'wa' }, { char: 'ヲ', romaji: 'wo' },
        { char: 'ン', romaji: 'n' }
    ];

    const words = [
        { romaji: 'neko', hiragana: 'ねこ' },
        { romaji: 'inu', hiragana: 'いぬ' },
        { romaji: 'sushi', hiragana: 'すし' },
        { romaji: 'sora', hiragana: 'そら' },
        { romaji: 'mizu', hiragana: 'みず' },
        { romaji: 'sakana', hiragana: 'さかな' }
    ];

    function startGame(mode) {
        // Update active button
        const buttons = [hiraganaGuessBtn, katakanaGuessBtn, wordBuildHiraganaBtn, wordBuildRomanjiBtn];
        buttons.forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${mode}-btn`).classList.add('active');

        gameArea.innerHTML = '';
        if (mode === 'hiragana-guess') {
            startCharacterGuess(hiragana);
        } else if (mode === 'katakana-guess') {
            startCharacterGuess(katakana);
        } else if (mode === 'word-build-hiragana') {
            startWordBuild('hiragana');
        } else if (mode === 'word-build-romanji') {
            startWordBuild('romanji');
        } else {
            gameArea.innerHTML = `<h2>${mode.replace(/-/g, ' ')} coming soon!</h2>`;
        }
    }

    function startCharacterGuess(characterSet) {
        const currentCharacter = characterSet[Math.floor(Math.random() * characterSet.length)];

        let options = [currentCharacter.romaji];
        while (options.length < 5) {
            const randomChar = characterSet[Math.floor(Math.random() * characterSet.length)].romaji;
            if (!options.includes(randomChar)) {
                options.push(randomChar);
            }
        }
        options = options.sort(() => Math.random() - 0.5);

        gameArea.innerHTML = `
            <div id="character-display">${currentCharacter.char}</div>
            <div id="options-container">
                ${options.map(opt => `<button class="option">${opt}</button>`).join('')}
            </div>
            <div id="feedback"></div>
        `;

        const optionButtons = document.querySelectorAll('.option');
        optionButtons.forEach(button => {
            button.addEventListener('click', () => {
                const isCorrect = button.textContent === currentCharacter.romaji;
                const feedback = document.getElementById('feedback');

                if (isCorrect) {
                    feedback.textContent = 'Correct!';
                    feedback.style.color = 'green';
                } else {
                    feedback.textContent = `Wrong! The correct answer is ${currentCharacter.romaji}.`;
                    feedback.style.color = 'red';
                }

                optionButtons.forEach(btn => btn.disabled = true);
                setTimeout(() => startCharacterGuess(characterSet), 1500);
            });
        });
    }

    function startWordBuild(buildMode) {
        const currentWord = words[Math.floor(Math.random() * words.length)];

        const isHiraganaBuild = buildMode === 'hiragana';
        const question = isHiraganaBuild ? currentWord.romaji : currentWord.hiragana;
        const correctAnswer = isHiraganaBuild ? currentWord.hiragana : currentWord.romaji;
        const answerChars = correctAnswer.split('');

        let choices = [...answerChars];
        if (isHiraganaBuild) {
            while (choices.length < answerChars.length + 3) {
                const randomChar = hiragana[Math.floor(Math.random() * hiragana.length)].char;
                if (!choices.includes(randomChar)) {
                    choices.push(randomChar);
                }
            }
        } else {
            const alphabet = 'abcdefghijklmnopqrstuvwxyz';
            while (choices.length < answerChars.length + 5) {
                const randomChar = alphabet[Math.floor(Math.random() * alphabet.length)];
                if (!choices.includes(randomChar)) {
                    choices.push(randomChar);
                }
            }
        }
        choices = choices.sort(() => Math.random() - 0.5);

        gameArea.innerHTML = `
            <div id="word-display">${question}</div>
            <div id="answer-area"></div>
            <div id="choices-area">
                ${choices.map(c => `<button class="choice-char">${c}</button>`).join('')}
            </div>
            <button id="check-answer">Check</button>
            <div id="feedback"></div>
        `;

        const answerArea = document.getElementById('answer-area');
        const choicesArea = document.getElementById('choices-area');

        choicesArea.addEventListener('click', e => {
            if (e.target.classList.contains('choice-char')) {
                const char = e.target.textContent;
                const answerChar = document.createElement('button');
                answerChar.textContent = char;
                answerChar.classList.add('answer-char');
                answerArea.appendChild(answerChar);
                e.target.disabled = true;
            }
        });

        answerArea.addEventListener('click', e => {
            if (e.target.classList.contains('answer-char')) {
                const char = e.target.textContent;
                const choiceButtons = choicesArea.querySelectorAll('.choice-char');
                for (const btn of choiceButtons) {
                    if (btn.textContent === char && btn.disabled) {
                        btn.disabled = false;
                        break;
                    }
                }
                e.target.remove();
            }
        });

        document.getElementById('check-answer').addEventListener('click', () => {
            const playerAnswer = Array.from(answerArea.children).map(c => c.textContent).join('');
            const feedback = document.getElementById('feedback');
            if (playerAnswer === correctAnswer) {
                feedback.textContent = 'Correct!';
                feedback.style.color = 'green';
            } else {
                feedback.textContent = `Wrong! Correct is ${correctAnswer}`;
                feedback.style.color = 'red';
            }
            setTimeout(() => startWordBuild(buildMode), 2000);
        });
    }
});

(() => {
    const gridEl = document.getElementById('grid');
    const messageEl = document.getElementById('message');
    const pairsFoundEl = document.getElementById('pairs-found');
    const timerEl = document.getElementById('timer');
    const restartBtn = document.getElementById('restart-btn');

    let game = {
        cards: [],
        flipped: [],
        matched: [],
        pairsFound: 0,
        timer: 60,
        timerId: null,
        gameOver: false
    };

    function shuffle(array) {
        const result = [...array];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function initCards() {
        const base = Array.from({ length: 8 }, (_, i) => i + 1);
        return shuffle([...base, ...base]);
    }

    function renderCard(value, index) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;

        card.addEventListener('click', () => handleCardClick(index, card));

        return card;
    }

    function handleCardClick(index, cardEl) {

        if (game.gameOver || game.matched.includes(index) || game.flipped.includes(index) || game.flipped.length >= 2) {
            return;
        }

        cardEl.textContent = game.cards[index];
        cardEl.classList.add('flipped');
        game.flipped.push(index);

        if (game.flipped.length === 2) {
            const [i1, i2] = game.flipped;
            const v1 = game.cards[i1];
            const v2 = game.cards[i2];

            if (v1 === v2) {
                game.matched.push(i1, i2);
                game.pairsFound++;
                pairsFoundEl.textContent = game.pairsFound;

                document.querySelectorAll('.card').forEach((el, idx) => {
                    if (game.matched.includes(idx)) {
                        el.classList.add('matched');
                        el.classList.remove('flipped');
                    }
                });

                if (game.pairsFound === 8) {
                    endGame(true);
                }
                game.flipped = [];
            } else {
                setTimeout(() => {
                    if (game.gameOver) return;

                    game.flipped.forEach(idx => {
                        const el = document.querySelector(`.card[data-index="${idx}"]`);
                        if (el && !game.matched.includes(idx)) {
                            el.classList.remove('flipped');
                            el.textContent = '';
                        }
                    });
                    game.flipped = [];
                }, 1000);
            }
        }
    }

    function startTimer() {
        clearInterval(game.timerId);
        game.timer = 60;
        updateTimer();

        game.timerId = setInterval(() => {
            game.timer--;
            updateTimer();
            if (game.timer <= 0) {
                endGame(false);
            }
        }, 1000);
    }

    function updateTimer() {
        timerEl.textContent = game.timer;
    }

    function endGame(isWin) {
        game.gameOver = true;
        clearInterval(game.timerId);

        if (isWin) {
            messageEl.textContent = '🏆 Поздравляем! Вы нашли все пары!';
            messageEl.style.color = '#27ae60';
        } else {
            messageEl.textContent = '⏰ Время вышло! Попробуйте ещё раз.';
            messageEl.style.color = '#e74c3c';

            document.querySelectorAll('.card').forEach((el, idx) => {
                if (!game.matched.includes(idx)) {
                    el.textContent = game.cards[idx];
                    el.classList.add('flipped');
                }
            });
        }

        restartBtn.style.display = 'inline-block';
    }

    function resetGame() {
        game = {
            cards: initCards(),
            flipped: [],
            matched: [],
            pairsFound: 0,
            timer: 60,
            timerId: null,
            gameOver: false
        };

        gridEl.innerHTML = '';
        messageEl.textContent = '';
        pairsFoundEl.textContent = '0';
        restartBtn.style.display = 'none';

        game.cards.forEach((value, index) => {
            gridEl.append(renderCard(value, index));
        });

        startTimer();
    }
    restartBtn.addEventListener('click', resetGame);
    resetGame();
})();
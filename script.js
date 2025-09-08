document.addEventListener('DOMContentLoaded', () => {
    const chessboard = document.getElementById('chessboard');
    const turnIndicator = document.getElementById('turn-indicator');
    const capturedByWhite = document.getElementById('captured-by-white');
    const capturedByBlack = document.getElementById('captured-by-black');

    // Unicode characters for chess pieces
    const pieces = {
        'R': '♜', 'N': '♞', 'B': '♝', 'Q': '♛', 'K': '♚', 'P': '♟',
        'r': '♖', 'n': '♘', 'b': '♗', 'q': '♕', 'k': '♔', 'p': '♙'
    };

    // Initial board setup (White is lowercase)
    let boardState = [
        ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
        ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null],
        ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
        ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
    ];

    let currentPlayer = 'white';
    let selectedPiece = null;
    let selectedSquare = null;
    let validMoves = [];
    let captured = { white: [], black: [] };

    function createBoard() {
        chessboard.innerHTML = '';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.classList.add('square');
                square.classList.add((row + col) % 2 === 0 ? 'dark' : 'light');
                square.dataset.row = row;
                square.dataset.col = col;

                const piece = boardState[row][col];
                if (piece) {
                    const pieceElement = document.createElement('span');
                    pieceElement.classList.add('piece');
                    pieceElement.textContent = pieces[piece];
                    pieceElement.dataset.piece = piece;
                    square.appendChild(pieceElement);
                }
                chessboard.appendChild(square);
            }
        }
    }

    function handleSquareClick(e) {
        const target = e.target;
        const square = target.closest('.square');
        if (!square) return;

        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);

        // If clicking on a valid move
        if (square.querySelector('.valid-move')) {
            movePiece(row, col);
            return;
        }

        // Clear previous selection
        clearHighlights();
        selectedPiece = null;
        selectedSquare = null;

        const pieceElement = square.querySelector('.piece');
        if (pieceElement) {
            const piece = pieceElement.dataset.piece;
            // Check if the piece belongs to the current player
            if ((currentPlayer === 'white' && piece === piece.toLowerCase()) ||
                (currentPlayer === 'black' && piece === piece.toUpperCase())) {
                selectedPiece = piece;
                selectedSquare = { row, col };
                validMoves = getValidMoves(piece, row, col);
                highlightValidMoves();
                square.classList.add('selected');
            }
        }
    }

    function movePiece(newRow, newCol) {
        const oldRow = selectedSquare.row;
        const oldCol = selectedSquare.col;
        const capturedPiece = boardState[newRow][newCol];

        if (capturedPiece) {
            if (currentPlayer === 'white') {
                captured.white.push(capturedPiece);
                capturedByWhite.textContent += pieces[capturedPiece] + ' ';
            } else {
                captured.black.push(capturedPiece);
                capturedByBlack.textContent += pieces[capturedPiece] + ' ';
            }
        }

        // Move piece in the board state
        boardState[newRow][newCol] = selectedPiece;
        boardState[oldRow][oldCol] = null;

        // Switch turns
        currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
        turnIndicator.textContent = `${currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)}'s Turn`;

        // Reset selection and re-render
        selectedPiece = null;
        selectedSquare = null;
        validMoves = [];
        clearHighlights();
        createBoard(); // Re-render the board from state
    }


    function clearHighlights() {
        document.querySelectorAll('.square.selected').forEach(s => s.classList.remove('selected'));
        document.querySelectorAll('.valid-move').forEach(m => m.remove());
    }

    function highlightValidMoves() {
        validMoves.forEach(move => {
            const square = chessboard.querySelector(`[data-row='${move.row}'][data-col='${move.col}']`);
            if (square) {
                // If the square is empty, show a dot
                if (!square.querySelector('.piece')) {
                    const moveIndicator = document.createElement('div');
                    moveIndicator.classList.add('valid-move');
                    square.appendChild(moveIndicator);
                } else {
                    // If the square has an opponent, highlight the whole square
                    square.classList.add('selected');
                }
            }
        });
    }

    // --- Piece Movement Logic ---
    function getValidMoves(piece, row, col) {
        const moves = [];
        const pieceType = piece.toUpperCase();

        switch (pieceType) {
            case 'P': return getPawnMoves(piece, row, col);
            case 'R': return getRookMoves(piece, row, col);
            case 'N': return getKnightMoves(piece, row, col);
            case 'B': return getBishopMoves(piece, row, col);
            case 'Q': return getQueenMoves(piece, row, col);
            case 'K': return getKingMoves(piece, row, col);
        }
        return moves;
    }

    function isOpponent(piece, row, col) {
        if (row < 0 || row >= 8 || col < 0 || col >= 8) return false;
        const targetPiece = boardState[row][col];
        if (!targetPiece) return false;
        const isWhite = piece === piece.toLowerCase();
        const targetIsWhite = targetPiece === targetPiece.toLowerCase();
        return isWhite !== targetIsWhite;
    }

    function isEmpty(row, col) {
        return boardState[row][col] === null;
    }

    function getPawnMoves(piece, row, col) {
        const moves = [];
        const isWhite = piece === 'p';
        const direction = isWhite ? -1 : 1;
        const startRow = isWhite ? 6 : 1;

        // 1. Move one step forward
        if (row + direction >= 0 && row + direction < 8 && isEmpty(row + direction, col)) {
            moves.push({ row: row + direction, col });
        }

        // 2. Move two steps forward from start
        if (row === startRow && isEmpty(row + direction, col) && isEmpty(row + 2 * direction, col)) {
            moves.push({ row: row + 2 * direction, col });
        }

        // 3. Capture diagonally
        if (isOpponent(piece, row + direction, col - 1)) {
            moves.push({ row: row + direction, col: col - 1 });
        }
        if (isOpponent(piece, row + direction, col + 1)) {
            moves.push({ row: row + direction, col: col + 1 });
        }

        return moves;
    }

    function getRookMoves(piece, row, col) {
        const moves = [];
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // Up, Down, Left, Right
        for (const [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + i * dr;
                const newCol = col + i * dc;
                if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) break;
                if (isEmpty(newRow, newCol)) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (isOpponent(piece, newRow, newCol)) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break; // Stop if we hit any piece
                }
            }
        }
        return moves;
    }

    function getKnightMoves(piece, row, col) {
        const moves = [];
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        for (const [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                if (isEmpty(newRow, newCol) || isOpponent(piece, newRow, newCol)) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        return moves;
    }

    function getBishopMoves(piece, row, col) {
        const moves = [];
        const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]]; // Diagonals
        for (const [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + i * dr;
                const newCol = col + i * dc;
                if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) break;
                if (isEmpty(newRow, newCol)) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (isOpponent(piece, newRow, newCol)) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break; // Stop if we hit any piece
                }
            }
        }
        return moves;
    }

    function getQueenMoves(piece, row, col) {
        // Queen moves are a combination of Rook and Bishop moves
        return getRookMoves(piece, row, col).concat(getBishopMoves(piece, row, col));
    }

    function getKingMoves(piece, row, col) {
        const moves = [];
        const kingMoves = [
            [-1, -1], [-1, 0], [-1, 1], [0, -1],
            [0, 1], [1, -1], [1, 0], [1, 1]
        ];
        for (const [dr, dc] of kingMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                if (isEmpty(newRow, newCol) || isOpponent(piece, newRow, newCol)) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        return moves;
    }


    // Initial setup
    createBoard();
    chessboard.addEventListener('click', handleSquareClick);
});

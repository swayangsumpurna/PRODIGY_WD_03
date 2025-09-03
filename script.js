(function(){
    'use strict';
    const boardEl = document.getElementById('board');
    const statusEl = document.getElementById('status');
    const resetBtn = document.getElementById('reset');
    const aiToggle = document.getElementById('ai-toggle');
    const cells = Array.from(boardEl.querySelectorAll('.cell'));

    let board = Array(9).fill(null);
    let current = 'X';
    let gameOver = false;

    const lines = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];

    function setStatus(text){ statusEl.textContent = text; }

    function checkWinner(b=board){
        for(const [a,b1,c] of lines){
            if(b[a] && b[a]===b[b1] && b[a]===b[c]) return {winner:b[a], line:[a,b1,c]};
        }
        if(b.every(Boolean)) return {winner:null, line:[]};
        return null;
    }

    function render(){
        cells.forEach((btn, idx)=>{
            const val = board[idx];
            btn.textContent = val ? val : '';
            btn.classList.toggle('x', val==='X');
            btn.classList.toggle('o', val==='O');
            btn.disabled = !!val || gameOver || (aiToggle.checked && current==='O');
        });
    }

    function endGame(winner, line){
        gameOver = true;
        if(winner){
            setStatus(`${winner==='X'?'You':'AI'} win!`);
            line.forEach(i => cells[i].classList.add('win'));
        } else {
            setStatus('Draw!');
        }
        render();
    }

    function handleClick(e){
        if(gameOver) return;
        const idx = parseInt(e.currentTarget.getAttribute('data-index'));
        if(board[idx] || (aiToggle.checked && current==='O')) return;
        makeMove(idx, 'X');
        if(!gameOver && aiToggle.checked){
            setTimeout(aiMove, 200);
        }
    }

    function makeMove(idx, player){
        if(board[idx]) return;
        board[idx] = player;
        const result = checkWinner();
        if(result){
            endGame(result.winner, result.line);
        } else {
            current = current==='X' ? 'O' : 'X';
            setStatus(aiToggle.checked ? (current==='X' ? 'Your turn (X)' : 'AI thinking...') : `Player ${current}'s turn`);
            render();
        }
    }

    function aiMove(){
        const ai = 'O', human = 'X';
        let move = findBest(ai);
        if(move===-1){ move = findBest(human); }
        if(move===-1){ if(!board[4]) move = 4; }
        if(move===-1){ const corners = [0,2,6,8].filter(i=>!board[i]); if(corners.length) move = corners[Math.floor(Math.random()*corners.length)]; }
        if(move===-1){ const sides = [1,3,5,7].filter(i=>!board[i]); if(sides.length) move = sides[Math.floor(Math.random()*sides.length)]; }
        if(move!==-1) makeMove(move, ai);
    }

    function findBest(player){
        for(const [a,b1,c] of lines){
            const line = [board[a], board[b1], board[c]];
            const countPlayer = line.filter(v => v===player).length;
            const emptyIdx = [a,b1,c].find(i => !board[i]);
            if(countPlayer===2 && emptyIdx!==undefined) return emptyIdx;
        }
        return -1;
    }

    function reset(){
        board = Array(9).fill(null);
        current = 'X';
        gameOver = false;
        cells.forEach(c => c.classList.remove('win'));
        setStatus(aiToggle.checked ? 'Your turn (X)' : `Player ${current}'s turn`);
        render();
    }

    aiToggle.addEventListener('change', reset);
    cells.forEach(c => c.addEventListener('click', handleClick));
    resetBtn.addEventListener('click', reset);
    render();
})();

 
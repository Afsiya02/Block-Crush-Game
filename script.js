const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ROWS = 20;
const COLS = 10;
const SIZE = 30;

const colors = [
  null,
  "#38bdf8",
  "#f43f5e",
  "#22c55e",
  "#facc15",
  "#a855f7",
  "#fb923c",
  "#14b8a6"
];

let board = createBoard();

function createBoard(){
  return Array.from({length:ROWS},()=>Array(COLS).fill(0));
}

const pieces = [
  [],
  [[1,1,1],[0,1,0]],
  [[2,2],[2,2]],
  [[0,3,3],[3,3,0]],
  [[4,4,0],[0,4,4]],
  [[5,5,5,5]],
  [[6,0,0],[6,6,6]],
  [[0,0,7],[7,7,7]]
];

function randomPiece(){
  const type = Math.floor(Math.random()*(pieces.length-1))+1;
  return {
    shape: pieces[type],
    color: type,
    x: 3,
    y: 0
  };
}

let player = randomPiece();
let score = 0;
let gameOver = false;

function drawCell(x,y,color){
  ctx.fillStyle = color;
  ctx.fillRect(x*SIZE,y*SIZE,SIZE,SIZE);

  ctx.strokeStyle = "#0f172a";
  ctx.strokeRect(x*SIZE,y*SIZE,SIZE,SIZE);
}

function drawBoard(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  board.forEach((row,y)=>{
    row.forEach((value,x)=>{
      if(value){
        drawCell(x,y,colors[value]);
      }
    });
  });

  player.shape.forEach((row,y)=>{
    row.forEach((value,x)=>{
      if(value){
        drawCell(player.x+x,player.y+y,colors[player.color]);
      }
    });
  });
}

function collide(){
  for(let y=0;y<player.shape.length;y++){
    for(let x=0;x<player.shape[y].length;x++){
      if(
        player.shape[y][x] &&
        (
          board[player.y+y] &&
          board[player.y+y][player.x+x]
        ) !== 0
      ){
        return true;
      }
    }
  }
  return false;
}

function merge(){
  player.shape.forEach((row,y)=>{
    row.forEach((value,x)=>{
      if(value){
        board[player.y+y][player.x+x] = player.color;
      }
    });
  });
}

function rotate(matrix){
  return matrix[0].map((_,i)=>
    matrix.map(row=>row[i]).reverse()
  );
}

function playerDrop(){
  player.y++;

  if(collide()){
    player.y--;
    merge();
    clearLines();

    player = randomPiece();

    if(collide()){
      gameOver = true;
      alert("Game Over!");
    }
  }

  dropCounter = 0;
}

function clearLines(){
  let lines = 0;

  outer:
  for(let y=ROWS-1;y>=0;y--){
    for(let x=0;x<COLS;x++){
      if(board[y][x] === 0){
        continue outer;
      }
    }

    const row = board.splice(y,1)[0].fill(0);
    board.unshift(row);
    lines++;
    y++;
  }

  if(lines > 0){
    score += lines * 100;
    document.getElementById("score").innerText = score;
  }
}

document.addEventListener("keydown",e=>{
  if(gameOver) return;

  if(e.key === "ArrowLeft"){
    player.x--;
    if(collide()) player.x++;
  }

  if(e.key === "ArrowRight"){
    player.x++;
    if(collide()) player.x--;
  }

  if(e.key === "ArrowDown"){
    playerDrop();
  }

  if(e.key === "ArrowUp"){
    const rotated = rotate(player.shape);
    const old = player.shape;
    player.shape = rotated;

    if(collide()){
      player.shape = old;
    }
  }
});

let dropCounter = 0;
let lastTime = 0;

function update(time=0){
  if(gameOver) return;

  const delta = time - lastTime;
  lastTime = time;

  dropCounter += delta;

  if(dropCounter > 700){
    playerDrop();
  }

  drawBoard();

  requestAnimationFrame(update);
}

function restartGame(){
  board = createBoard();
  player = randomPiece();
  score = 0;
  gameOver = false;
  document.getElementById("score").innerText = score;
  update();
}

update();

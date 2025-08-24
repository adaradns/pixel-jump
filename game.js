const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreDisplay = document.getElementById('scoreDisplay');
    const startScreen = document.getElementById('startScreen');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const finalScore = document.getElementById('finalScore');
    const startButton = document.getElementById('startButton');
    const restartButton = document.getElementById('restartButton');

    // Configuración del canvas
    canvas.width = 800;
    canvas.height = 400;

    // Variables del juego
    let player = {
      x: 50,
      y: canvas.height - 60,
      width: 40,
      height: 40,
      dy: 0,
      jumpPower: 13,
      gravity: 0.6,
      grounded: true,
      color: '#4ecdc4'
    };

    let obstacles = [];
    let score = 0;
    let gameSpeed = 4;
    let gameRunning = false;
    let animationId;
    let parallaxLayers = [];
    let particles = [];
    
    // Crear capas de parallax para el fondo
    for (let i = 0; i < 3; i++) {
      parallaxLayers.push({
        x: 0,
        width: canvas.width,
        height: canvas.height,
        speed: (i + 1) * 0.2, // Velocidad diferente para cada capa
        color: i === 0 ? '#2d1b5f' : i === 1 ? '#46237a' : '#6a4ca3'
      });
    }

    // Inicializar el juego
    function init() {
      player = {
        x: 50,
        y: canvas.height - 60,
        width: 40,
        height: 40,
        dy: 0,
        jumpPower: 13,
        gravity: 0.6,
        grounded: true,
        color: '#4ecdc4'
      };
      
      obstacles = [];
      score = 0;
      gameSpeed = 4;
      particles = [];
      scoreDisplay.textContent = 'Score: 0';
    }

    // Crear partículas para efectos
    function createParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x: x,
          y: y,
          size: 2 + Math.random() * 4,
          speedX: -2 + Math.random() * 4,
          speedY: -2 + Math.random() * 4,
          color: color,
          life: 20 + Math.random() * 20
        });
      }
    }

    // Generar obstáculos con variedad
    function spawnObstacle() {
      const types = [
        { width: 30, height: 30 + Math.random() * 40, color: '#ff6b6b' }, // Obstáculo normal
        { width: 20, height: 60 + Math.random() * 30, color: '#ff9e6b' }, // Obstáculo alto
        { width: 50, height: 20 + Math.random() * 20, color: '#ff6b9e' }  // Obstáculo ancho
      ];
      
      const type = types[Math.floor(Math.random() * types.length)];
      
      obstacles.push({
        x: canvas.width,
        y: canvas.height - type.height,
        width: type.width,
        height: type.height,
        color: type.color
      });
    }

    // Dibujar el fondo con efecto parallax
    function drawBackground() {
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Dibujar capas de parallax
      parallaxLayers.forEach(layer => {
        ctx.fillStyle = layer.color;
        ctx.fillRect(layer.x, 0, layer.width, layer.height);
        ctx.fillRect(layer.x + layer.width, 0, layer.width, layer.height);
        
        // Mover capa
        layer.x -= gameSpeed * layer.speed;
        if (layer.x <= -layer.width) {
          layer.x = 0;
        }
      });
      
      // Dibujar suelo
      ctx.fillStyle = '#4a4063';
      ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
      
      // Detalles del suelo
      ctx.fillStyle = '#5a5083';
      for (let i = 0; i < canvas.width; i += 30) {
        ctx.fillRect(i, canvas.height - 20, 10, 5);
      }
    }

    // Dibujar partículas
    function drawParticles() {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 40;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        
        p.x += p.speedX;
        p.y += p.speedY;
        p.life--;
        
        if (p.life <= 0) {
          particles.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Actualizar juego
    function update() {
      if (!gameRunning) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Dibujar fondo
      drawBackground();
      
      // Aplicar gravedad al jugador
      player.dy += player.gravity;
      player.y += player.dy;

      // Limitar al suelo
      if (player.y + player.height >= canvas.height - 20) {
        player.y = canvas.height - player.height - 20;
        player.dy = 0;
        player.grounded = true;
        
        // Crear partículas en los pies al tocar el suelo
        if (Math.abs(player.dy) > 2) {
          createParticles(player.x + player.width/2, player.y + player.height, player.color, 5);
        }
      }

      // Dibujar jugador con sombra
      ctx.shadowColor = 'rgba(78, 205, 196, 0.5)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = player.color;
      ctx.fillRect(player.x, player.y, player.width, player.height);
      ctx.shadowBlur = 0;
      
      // Detalles del jugador
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(player.x + 10, player.y + 10, 8, 8);
      ctx.fillRect(player.x + 25, player.y + 10, 8, 8);
      
      // Obstáculos
      obstacles.forEach((obs, index) => {
        obs.x -= gameSpeed;
        
        // Dibujar obstáculo con sombra
        ctx.shadowColor = 'rgba(255, 107, 107, 0.5)';
        ctx.shadowBlur = 10;
        ctx.fillStyle = obs.color;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.shadowBlur = 0;
        
        // Detalles del obstáculo
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(obs.x + 5, obs.y + 5, obs.width - 10, 5);
        
        // Colisión
        if (player.x < obs.x + obs.width &&
           player.x + player.width > obs.x &&
           player.y < obs.y + obs.height &&
           player.y + player.height > obs.y) {
          gameOver();
        }

        // Eliminar obstáculos fuera de pantalla y aumentar puntuación
        if (obs.x + obs.width < 0) {
          obstacles.splice(index, 1);
          score++;
          scoreDisplay.textContent = 'Score: ' + score;
          
          // Aumentar velocidad cada 5 puntos
          if (score % 5 === 0) {
            gameSpeed += 0.2;
          }
        }
      });
      
      // Dibujar partículas
      drawParticles();
      
      // Solicitar siguiente frame
      animationId = requestAnimationFrame(update);
    }

    // Manejar game over
    function gameOver() {
      gameRunning = false;
      cancelAnimationFrame(animationId);
      
      // Crear efecto de explosión de partículas
      createParticles(player.x + player.width/2, player.y + player.height/2, player.color, 30);
      
      // Dibujar una última vez para mostrar las partículas
      drawBackground();
      
      // Dibujar obstáculos
      obstacles.forEach(obs => {
        ctx.fillStyle = obs.color;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      });
      
      // Dibujar partículas
      drawParticles();
      
      // Mostrar pantalla de game over después de un breve delay
      setTimeout(() => {
        finalScore.textContent = 'Puntaje: ' + score;
        gameOverScreen.style.display = 'flex';
      }, 800);
    }

    // Iniciar juego
    function startGame() {
      init();
      startScreen.style.display = 'none';
      gameOverScreen.style.display = 'none';
      gameRunning = true;
      update();
      
      // Generar obstáculos con intervalo que se acelera con el tiempo
      let obstacleInterval = setInterval(() => {
        if (gameRunning) {
          spawnObstacle();
          // Aumentar frecuencia de obstáculos gradualmente
          if (obstacleInterval > 600) {
            clearInterval(obstacleInterval);
            obstacleInterval = setInterval(spawnObstacle, 1500 - Math.min(1000, score * 20));
          }
        } else {
          clearInterval(obstacleInterval);
        }
      }, 1500);
    }

    // Event listeners
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && player.grounded && gameRunning) {
        player.dy = -player.jumpPower;
        player.grounded = false;
        createParticles(player.x + player.width/2, player.y + player.height, player.color, 8);
      }
      
      // Reiniciar con R
      if (e.code === 'KeyR' && !gameRunning) {
        startGame();
      }
    });

    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', startGame);

    // Dibujar pantalla inicial
    drawBackground();
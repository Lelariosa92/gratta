const http = require('http');
const url = require('url');

const PORT = 8080;

const scratchGameHtml = `
<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gratta e Vinci - Test Canvas</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 min-h-screen">
    <div class="min-h-screen flex items-center justify-center p-4">
        <div class="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 text-center max-w-md w-full">
            <h2 class="text-2xl font-bold text-white mb-6">🎫 Gratta e Vinci Test</h2>
            
            <div class="flex justify-center mb-6">
                <div class="relative" style="width: 300px; height: 200px;">
                    <div class="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                        <div class="text-white text-center">
                            <div class="text-3xl mb-2">🎁</div>
                            <div class="font-bold">PREMIO!</div>
                        </div>
                    </div>
                    <canvas id="scratchCanvas" 
                            width="300" 
                            height="200" 
                            class="absolute inset-0 cursor-crosshair rounded-lg"
                            style="background: #C0C0C0;">
                    </canvas>
                </div>
            </div>
            
            <button id="playBtn" class="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200">
                <i class="fas fa-play mr-2"></i>Inizia a Grattare!
            </button>
            
            <div id="resultDiv" class="hidden mt-4 p-4 bg-green-500/20 border border-green-300 rounded-lg">
                <div class="text-white font-bold">🎊 HAI VINTO!</div>
                <div class="text-yellow-300 mt-2">Il canvas funziona perfettamente!</div>
            </div>
        </div>
    </div>

    <script>
        console.log('🚀 Canvas Test Game Loading...');
        
        let canvas, ctx, gameActive = false, isScratching = false;
        
        function initGame() {
            console.log('🎨 Initializing canvas...');
            
            canvas = document.getElementById('scratchCanvas');
            if (!canvas) {
                console.error('❌ Canvas element not found!');
                return false;
            }
            console.log('✅ Canvas element found:', canvas);
            
            ctx = canvas.getContext('2d');
            if (!ctx) {
                console.error('❌ Canvas 2D context failed!');
                return false;
            }
            console.log('✅ Canvas 2D context created:', ctx);
            
            // Draw initial scratch surface
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(0, 0, 300, 200);
            ctx.fillStyle = '#666';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🎫 GRATTA QUI! 🎫', 150, 90);
            ctx.fillText('(clicca e trascina)', 150, 120);
            
            // Event listeners
            canvas.addEventListener('mousedown', startScratch);
            canvas.addEventListener('mousemove', doScratch);
            canvas.addEventListener('mouseup', stopScratch);
            canvas.addEventListener('touchstart', handleTouch);
            canvas.addEventListener('touchmove', handleTouch);
            canvas.addEventListener('touchend', stopScratch);
            
            console.log('✅ Canvas initialized successfully! Ready to scratch.');
            return true;
        }
        
        function startScratch(e) {
            if (!gameActive) return;
            console.log('🖱️ Scratch started');
            isScratching = true;
            doScratch(e);
        }
        
        function doScratch(e) {
            if (!gameActive || !isScratching) return;
            
            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) * (300 / rect.width);
            const y = (e.clientY - rect.top) * (200 / rect.height);
            
            // Scratch effect - remove pixels
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, 2 * Math.PI);
            ctx.fill();
            
            // Check if enough area is scratched
            checkWin();
        }
        
        function stopScratch() {
            isScratching = false;
        }
        
        function handleTouch(e) {
            e.preventDefault();
            const touch = e.touches[0];
            if (touch) {
                const mouseEvent = {
                    clientX: touch.clientX,
                    clientY: touch.clientY
                };
                
                if (e.type === 'touchstart') {
                    startScratch(mouseEvent);
                } else if (e.type === 'touchmove') {
                    doScratch(mouseEvent);
                }
            }
        }
        
        function checkWin() {
            const imageData = ctx.getImageData(0, 0, 300, 200);
            const pixels = imageData.data;
            let transparent = 0;
            
            for (let i = 3; i < pixels.length; i += 4) {
                if (pixels[i] === 0) transparent++;
            }
            
            const percentage = (transparent / (300 * 200)) * 100;
            
            if (percentage > 25) {
                console.log('🎊 WIN! Scratched area:', percentage.toFixed(1) + '%');
                gameActive = false;
                
                document.getElementById('resultDiv').classList.remove('hidden');
                document.getElementById('playBtn').innerHTML = '🎊 HAI VINTO! Canvas Funziona!';
                document.getElementById('playBtn').disabled = true;
            }
        }
        
        function startGame() {
            console.log('🎮 Starting game...');
            gameActive = true;
            
            const btn = document.getElementById('playBtn');
            btn.innerHTML = '<i class="fas fa-hand-pointer mr-2"></i>Gratta il canvas sopra!';
            btn.disabled = true;
            
            // Reset canvas
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(0, 0, 300, 200);
            ctx.fillStyle = '#666';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🎫 GRATTA QUI! 🎫', 150, 90);
            ctx.fillText('(clicca e trascina)', 150, 120);
            
            console.log('✅ Game started! Canvas ready for scratching!');
        }
        
        // Initialize when DOM loads
        document.addEventListener('DOMContentLoaded', function() {
            console.log('📋 DOM loaded, initializing...');
            
            if (initGame()) {
                document.getElementById('playBtn').addEventListener('click', startGame);
                console.log('✅ Game initialized successfully!');
            } else {
                console.error('❌ Failed to initialize game');
                document.getElementById('playBtn').innerHTML = '❌ Canvas Error';
            }
        });
    </script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    
    if (parsedUrl.pathname === '/' || parsedUrl.pathname === '/test') {
        res.writeHead(200);
        res.end(scratchGameHtml);
    } else {
        res.writeHead(404);
        res.end('<h1>404 - Not Found</h1><p><a href="/">Go to Canvas Test</a></p>');
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('🎯 Canvas Test Server running on http://localhost:' + PORT);
    console.log('📱 Test the scratch game at: http://localhost:' + PORT);
});
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 9000;

const server = http.createServer((req, res) => {
    console.log('Request:', req.url);
    
    let filePath = '';
    let contentType = 'text/html';
    
    if (req.url === '/' || req.url === '/test') {
        filePath = path.join(__dirname, 'canvas-test-working.html');
    } else {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - Not Found</h1><p><a href="/">Test Canvas</a></p>');
        return;
    }
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            console.error('File read error:', err);
            res.writeHead(500, { 'Content-Type': 'text/html' });
            res.end('<h1>500 - Server Error</h1>');
            return;
        }
        
        res.writeHead(200, { 
            'Content-Type': contentType,
            'Cache-Control': 'no-cache'
        });
        res.end(content);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('🎯 Canvas Test Server avviato su http://localhost:' + PORT);
    console.log('📱 Testa il canvas gratta e vinci: http://localhost:' + PORT);
});

server.on('error', (err) => {
    console.error('Server error:', err);
});
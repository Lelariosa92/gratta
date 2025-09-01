/**
 * QRCode Real Library - Genera QR Code funzionanti usando API esterna
 * Soluzione che genera QR code realmente scansionabili
 */

window.QRCode = {
    toCanvas: async function(canvas, text, options, callback) {
        try {
            console.log('🎯 Generating real QR code for:', text);
            
            options = options || {};
            const size = options.width || 200;
            const margin = options.margin || 4;
            
            // Set canvas dimensions
            canvas.width = size;
            canvas.height = size;
            
            const ctx = canvas.getContext('2d');
            
            // Show loading state
            ctx.fillStyle = '#f0f0f0';
            ctx.fillRect(0, 0, size, size);
            ctx.fillStyle = '#666';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Generating QR...', size/2, size/2);
            
            // Method 1: Try using Google Charts QR API (most reliable)
            await generateQRWithGoogleCharts(canvas, text, size, callback);
            
        } catch (error) {
            console.error('❌ Error generating real QR:', error);
            
            // Fallback: Show URL as text with instructions
            generateTextFallback(canvas, text, options);
            
            if (callback) callback(error);
        }
    }
};

async function generateQRWithGoogleCharts(canvas, text, size, callback) {
    try {
        console.log('📡 Using Google Charts QR API');
        
        // Google Charts QR API URL
        const encodedText = encodeURIComponent(text);
        const qrApiUrl = `https://chart.googleapis.com/chart?cht=qr&chs=${size}x${size}&chl=${encodedText}&choe=UTF-8`;
        
        console.log('🔗 QR API URL:', qrApiUrl);
        
        // Create image element
        const img = new Image();
        
        img.onload = function() {
            console.log('✅ QR image loaded successfully');
            
            // Clear canvas and draw QR
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // White background
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw QR image
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            console.log('🎨 Real QR code drawn to canvas');
            
            if (callback) callback(null);
        };
        
        img.onerror = function() {
            console.log('❌ Google Charts API failed, trying fallback method');
            generateQRWithQRServer(canvas, text, size, callback);
        };
        
        // Set CORS and load
        img.crossOrigin = 'anonymous';
        img.src = qrApiUrl;
        
    } catch (error) {
        console.error('❌ Google Charts method failed:', error);
        generateQRWithQRServer(canvas, text, size, callback);
    }
}

async function generateQRWithQRServer(canvas, text, size, callback) {
    try {
        console.log('📡 Using QR-Server API as fallback');
        
        // QR-Server API (alternative)
        const encodedText = encodeURIComponent(text);
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedText}&format=png`;
        
        console.log('🔗 Fallback QR API URL:', qrApiUrl);
        
        const img = new Image();
        
        img.onload = function() {
            console.log('✅ Fallback QR image loaded successfully');
            
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // White background
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw QR image
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            console.log('🎨 Fallback real QR code drawn to canvas');
            
            if (callback) callback(null);
        };
        
        img.onerror = function() {
            console.log('❌ QR-Server API also failed, using text fallback');
            generateTextFallback(canvas, text, { width: size });
            if (callback) callback(new Error('All QR APIs failed'));
        };
        
        img.crossOrigin = 'anonymous';
        img.src = qrApiUrl;
        
    } catch (error) {
        console.error('❌ QR-Server method failed:', error);
        generateTextFallback(canvas, text, { width: size });
        if (callback) callback(error);
    }
}

function generateTextFallback(canvas, text, options) {
    console.log('📝 Using text fallback method');
    
    const size = options.width || 200;
    const ctx = canvas.getContext('2d');
    
    // Clear and set background
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, size, size);
    
    // Border
    ctx.strokeStyle = '#dee2e6';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size-2, size-2);
    
    // QR icon
    ctx.fillStyle = '#6c757d';
    ctx.font = 'bold ' + Math.floor(size * 0.2) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('📱', size/2, size * 0.3);
    
    // Title
    ctx.font = 'bold ' + Math.floor(size * 0.08) + 'px Arial';
    ctx.fillStyle = '#495057';
    ctx.fillText('QR Code', size/2, size * 0.45);
    
    // URL (shortened)
    const shortUrl = text.length > 30 ? text.substring(0, 27) + '...' : text;
    ctx.font = Math.floor(size * 0.05) + 'px monospace';
    ctx.fillStyle = '#007bff';
    ctx.fillText(shortUrl, size/2, size * 0.6);
    
    // Instructions
    ctx.font = Math.floor(size * 0.04) + 'px Arial';
    ctx.fillStyle = '#6c757d';
    ctx.fillText('Scansiona con smartphone', size/2, size * 0.75);
    ctx.fillText('o visita il link manualmente', size/2, size * 0.85);
    
    console.log('📝 Text fallback generated');
}

console.log('✅ Real QRCode Library loaded');
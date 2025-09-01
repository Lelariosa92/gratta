#!/usr/bin/env node

// 📊 GrattaVinci Pro Server Monitor

const axios = require('axios');

const BASE_URL = 'https://3000-ibkn3dwny88xeybvzzppx-6532622b.e2b.dev';

async function testEndpoint(name, url, timeout = 5000) {
    try {
        const start = Date.now();
        const response = await axios.get(url, { timeout });
        const duration = Date.now() - start;
        console.log(`✅ ${name}: ${response.status} (${duration}ms)`);
        return { success: true, duration, status: response.status };
    } catch (error) {
        console.log(`❌ ${name}: ${error.message}`);
        return { success: false, error: error.message };
    }
}

async function runMonitoring() {
    console.log('🔍 Monitoring GrattaVinci Pro Server...\n');
    
    const tests = [
        ['Homepage', `${BASE_URL}/`],
        ['Dashboard', `${BASE_URL}/dashboard`],
        ['Auth CSS', `${BASE_URL}/static/auth.js`],
        ['Dashboard JS', `${BASE_URL}/static/client-dashboard.js`],
        ['Styles CSS', `${BASE_URL}/static/styles.css`],
        ['Login API', `${BASE_URL}/api/auth/login`, 3000]
    ];
    
    const results = [];
    
    for (const [name, url, timeout] of tests) {
        const result = await testEndpoint(name, url, timeout);
        results.push({ name, ...result });
    }
    
    console.log('\n📊 Summary:');
    const successful = results.filter(r => r.success).length;
    console.log(`${successful}/${results.length} endpoints working`);
    
    if (successful === results.length) {
        console.log('🎉 All systems operational!');
    } else {
        console.log('⚠️ Some issues detected');
    }
}

runMonitoring().catch(console.error);
#!/usr/bin/env node

/**
 * Health Check Script
 * Verifies that all services are running correctly
 */

const http = require('http');
const https = require('https');

const SERVICES = {
    api: {
        name: 'API Server',
        url: process.env.API_URL || 'http://localhost:4000/api/health',
        required: true
    },
    admin: {
        name: 'Admin Dashboard',
        url: process.env.ADMIN_URL || 'http://localhost:3000',
        required: true
    },
    webapp: {
        name: 'Web Application',
        url: process.env.WEBAPP_URL || 'http://localhost:3001',
        required: false // Optional in production (static files served by Nginx)
    }
};

function checkService(service) {
    return new Promise((resolve) => {
        const url = new URL(service.url);
        const client = url.protocol === 'https:' ? https : http;

        const req = client.get(service.url, { timeout: 5000 }, (res) => {
            const isHealthy = res.statusCode >= 200 && res.statusCode < 400;
            resolve({
                name: service.name,
                url: service.url,
                status: isHealthy ? 'healthy' : 'unhealthy',
                statusCode: res.statusCode,
                required: service.required
            });
        });

        req.on('error', (err) => {
            resolve({
                name: service.name,
                url: service.url,
                status: 'error',
                error: err.message,
                required: service.required
            });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({
                name: service.name,
                url: service.url,
                status: 'timeout',
                required: service.required
            });
        });
    });
}

async function main() {
    console.log('🔍 Running health checks...\n');

    const results = await Promise.all(
        Object.values(SERVICES).map(service => checkService(service))
    );

    let allHealthy = true;
    let hasRequiredFailure = false;

    results.forEach(result => {
        const icon = result.status === 'healthy' ? '✅' : '❌';
        const required = result.required ? '(Required)' : '(Optional)';

        console.log(`${icon} ${result.name} ${required}`);
        console.log(`   URL: ${result.url}`);
        console.log(`   Status: ${result.status}`);

        if (result.statusCode) {
            console.log(`   HTTP Code: ${result.statusCode}`);
        }
        if (result.error) {
            console.log(`   Error: ${result.error}`);
        }
        console.log('');

        if (result.status !== 'healthy') {
            allHealthy = false;
            if (result.required) {
                hasRequiredFailure = true;
            }
        }
    });

    if (allHealthy) {
        console.log('✅ All services are healthy!');
        process.exit(0);
    } else if (hasRequiredFailure) {
        console.log('❌ One or more required services are down!');
        process.exit(1);
    } else {
        console.log('⚠️  Some optional services are down, but system is operational.');
        process.exit(0);
    }
}

main();

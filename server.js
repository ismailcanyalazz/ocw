const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT_DIR = __dirname;
const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 3000;

const MIME_TYPES = {
    '.css': 'text/css; charset=utf-8',
    '.gif': 'image/gif',
    '.html': 'text/html; charset=utf-8',
    '.ico': 'image/x-icon',
    '.jpeg': 'image/jpeg',
    '.jpg': 'image/jpeg',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain; charset=utf-8',
    '.webp': 'image/webp'
};

function parseArgs(argv) {
    const options = {
        host: process.env.HOST || DEFAULT_HOST,
        port: Number.parseInt(process.env.PORT || `${DEFAULT_PORT}`, 10)
    };

    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        const next = argv[index + 1];

        if (arg === '--host' && next) {
            options.host = next;
            index += 1;
            continue;
        }

        if (arg === '--port' && next) {
            const parsedPort = Number.parseInt(next, 10);
            if (!Number.isNaN(parsedPort)) {
                options.port = parsedPort;
            }
            index += 1;
        }
    }

    return options;
}

function getMimeType(filePath) {
    return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function resolvePath(urlPath) {
    const decodedPath = decodeURIComponent((urlPath || '/').split('?')[0]);
    const normalizedPath = path.normalize(decodedPath).replace(/^([/\\])+/, '');
    let targetPath = path.join(ROOT_DIR, normalizedPath);
    const relativePath = path.relative(ROOT_DIR, targetPath);

    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
        return null;
    }

    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
        targetPath = path.join(targetPath, 'index.html');
    }

    return targetPath;
}

function getLanUrls(port) {
    const networkInterfaces = os.networkInterfaces();
    const urls = [];

    Object.values(networkInterfaces).forEach(interfaceList => {
        (interfaceList || []).forEach(address => {
            if (address.family === 'IPv4' && !address.internal) {
                urls.push(`http://${address.address}:${port}`);
            }
        });
    });

    return urls;
}

function sendResponse(response, statusCode, headers, body) {
    response.writeHead(statusCode, headers);
    response.end(body);
}

const { host, port } = parseArgs(process.argv.slice(2));

const server = http.createServer((request, response) => {
    const filePath = resolvePath(request.url);

    if (!filePath) {
        sendResponse(response, 403, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Forbidden');
        return;
    }

    fs.readFile(filePath, (error, data) => {
        if (error) {
            if (error.code === 'ENOENT') {
                sendResponse(response, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Not Found');
                return;
            }

            sendResponse(response, 500, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Internal Server Error');
            return;
        }

        sendResponse(response, 200, {
            'Content-Type': getMimeType(filePath),
            'Cache-Control': 'no-cache'
        }, data);
    });
});

server.listen(port, host, () => {
    console.log(`OCW server is running on http://${host}:${port}`);

    if (host === '0.0.0.0') {
        const lanUrls = getLanUrls(port);
        if (lanUrls.length > 0) {
            console.log('LAN access:');
            lanUrls.forEach(url => console.log(`  ${url}`));
        }
    }
});

server.on('error', error => {
    console.error(error.message);
    process.exit(1);
});
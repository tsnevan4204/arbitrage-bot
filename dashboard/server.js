// Dashboard server for real-time arbitrage opportunities
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

// Import our scanner API
import { APIScanner } from '../scanner/api-scanner.js';

// Initialize scanner
const scanner = new APIScanner();
let currentOpportunities = [];
let isScanning = false;

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// WebSocket connections
const clients = new Set();
  
wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('📱 Dashboard client connected');
    
    // Send current data immediately
    ws.send(JSON.stringify({
      type: 'update',
      data: {
        opportunities: currentOpportunities,
        lastScan: scanner.lastScanTime || 0,
        scanCount: scanner.scanCount || 0,
        isScanning
      }
    }));
    
    ws.on('close', () => {
      clients.delete(ws);
      console.log('📱 Dashboard client disconnected');
    });
});

// Broadcast to all connected clients
function broadcast(data) {
    const message = JSON.stringify(data);
    clients.forEach(client => {
      if (client.readyState === 1) { // WebSocket.OPEN
        client.send(message);
      }
    });
}

// API endpoints
app.get('/api/opportunities', (req, res) => {
    res.json({
      opportunities: currentOpportunities,
      lastScan: scanner.lastScanTime || 0,
      scanCount: scanner.scanCount || 0,
      isScanning
    });
});

app.post('/api/scan', async (req, res) => {
    if (isScanning) {
      return res.json({ error: 'Scan already in progress' });
    }
    
    try {
      isScanning = true;
      broadcast({ type: 'scanning', data: { isScanning: true } });
      
      console.log('🔍 Manual scan triggered from dashboard (using optimized multi-size scanner)');
      const result = await scanner.scanAll();
      const opportunities = result.opportunities;
      
      currentOpportunities = opportunities;
      isScanning = false;
      
      const responseData = {
        opportunities,
        lastScan: result.lastScanTime,
        scanCount: result.scanCount,
        isScanning: false
      };
      
      // Broadcast to all connected dashboards
      broadcast({ type: 'update', data: responseData });
      
      res.json(responseData);
    } catch (error) {
      console.error('Scan error:', error);
      isScanning = false;
      broadcast({ type: 'error', data: { error: error.message } });
      res.status(500).json({ error: error.message });
    }
});

// Serve dashboard
app.get('/', (req, res) => {
    res.sendFile(join(__dirname, 'public', 'index.html'));
});

// Auto-scan every minute
setInterval(async () => {
    if (!isScanning) {
      try {
        isScanning = true;
        broadcast({ type: 'scanning', data: { isScanning: true } });
        
        console.log('🔄 Auto-scanning for arbitrage opportunities (optimized multi-size)...');
        const result = await scanner.scanAll();
        const opportunities = result.opportunities;
        
        currentOpportunities = opportunities;
        isScanning = false;
        
        const responseData = {
          opportunities,
          lastScan: result.lastScanTime,
          scanCount: result.scanCount,
          isScanning: false
        };
        
        broadcast({ type: 'update', data: responseData });
      } catch (error) {
        console.error('Auto-scan error:', error);
        isScanning = false;
        broadcast({ type: 'error', data: { error: error.message } });
      }
    }
}, 60000); // 1 minute

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Arbitrage Dashboard running on http://localhost:${PORT}`);
  console.log('📊 Real-time arbitrage monitoring active');
  console.log('🔄 Auto-scanning every 60 seconds');
});




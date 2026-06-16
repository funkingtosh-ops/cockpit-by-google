#!/usr/bin/env node

/**
 * API Integration Test Suite
 * Tests all TradingView API endpoints
 */

import 'dotenv/config';
import fetch from 'node-fetch';

const API_URL = process.env.API_URL || 'http://localhost:4000';
const WATCHLIST_ID = process.env.VITE_TRADINGVIEW_WATCHLIST_ID || '60980871';

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
};

class APITestSuite {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }

  log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  async test(name, fn) {
    try {
      await fn();
      this.passed++;
      this.log(`✓ ${name}`, 'green');
    } catch (error) {
      this.failed++;
      this.log(`✗ ${name}`, 'red');
      this.log(`  Error: ${error.message}`, 'red');
    }
  }

  async run() {
    this.log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
    this.log('║     TradingView API - Integration Test Suite               ║', 'cyan');
    this.log('╚════════════════════════════════════════════════════════════╝\n', 'cyan');

    // Test health
    await this.testHealth();

    // Test watchlist
    await this.testWatchlist();

    // Test quote
    await this.testQuote();

    // Test search
    await this.testSearch();

    // Test quotes batch
    await this.testQuotesBatch();

    // Test subscriptions
    await this.testSubscriptions();

    // Print summary
    this.printSummary();
  }

  async testHealth() {
    this.log('\n📡 Health Check', 'blue');
    this.log('─'.repeat(60));

    await this.test('Health endpoint responds', async () => {
      const response = await fetch(`${API_URL}/health`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error('Health check failed');
    });

    await this.test('API server is accessible', async () => {
      const response = await fetch(`${API_URL}/health`);
      if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    });
  }

  async testWatchlist() {
    this.log('\n📊 Watchlist Tests', 'blue');
    this.log('─'.repeat(60));

    await this.test(`Get watchlist ${WATCHLIST_ID}`, async () => {
      const response = await fetch(`${API_URL}/api/watchlist/${WATCHLIST_ID}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      if (!data.data.items) throw new Error('No items in response');
    });

    await this.test('Get watchlist items', async () => {
      const response = await fetch(`${API_URL}/api/watchlist/${WATCHLIST_ID}/items`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      if (!Array.isArray(data.data.items)) throw new Error('Items is not an array');
    });

    await this.test('Watchlist has correct structure', async () => {
      const response = await fetch(`${API_URL}/api/watchlist/${WATCHLIST_ID}`);
      const data = await response.json();
      const watchlist = data.data;
      
      if (!watchlist.id) throw new Error('Missing id');
      if (!watchlist.name) throw new Error('Missing name');
      if (!Array.isArray(watchlist.items)) throw new Error('Missing items array');
      if (typeof watchlist.itemCount !== 'number') throw new Error('Missing itemCount');
      if (typeof watchlist.lastUpdate !== 'number') throw new Error('Missing lastUpdate');
    });
  }

  async testQuote() {
    this.log('\n💹 Quote Tests', 'blue');
    this.log('─'.repeat(60));

    const symbols = ['AAPL', 'GOOGL', 'MSFT'];

    for (const symbol of symbols) {
      await this.test(`Get quote for ${symbol}`, async () => {
        const response = await fetch(`${API_URL}/api/quote/${symbol}`);
        if (!response.ok && response.status !== 404) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        // Allow 404 for symbols not found in demo
        if (response.status === 404) return;
        if (!data.success) throw new Error(data.error);
        if (!data.data.symbol) throw new Error('Missing symbol');
      });
    }

    await this.test('Quote has correct structure', async () => {
      const response = await fetch(`${API_URL}/api/quote/AAPL`);
      const data = await response.json();
      
      if (response.status === 404) return; // Skip if not found
      
      const quote = data.data;
      if (!quote.symbol) throw new Error('Missing symbol');
      if (typeof quote.price !== 'number') throw new Error('Missing price');
      if (typeof quote.change !== 'number') throw new Error('Missing change');
      if (typeof quote.changePercent !== 'number') throw new Error('Missing changePercent');
    });
  }

  async testSearch() {
    this.log('\n🔍 Search Tests', 'blue');
    this.log('─'.repeat(60));

    await this.test('Search for "apple"', async () => {
      const response = await fetch(`${API_URL}/api/search?q=apple`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      if (!Array.isArray(data.data.results)) throw new Error('Results is not an array');
    });

    await this.test('Search with empty query returns error', async () => {
      const response = await fetch(`${API_URL}/api/search`);
      const data = await response.json();
      if (data.success) throw new Error('Should fail with empty query');
    });

    await this.test('Search results have correct structure', async () => {
      const response = await fetch(`${API_URL}/api/search?q=tech`);
      const data = await response.json();
      
      if (!data.data.results.length) return; // Skip if no results
      
      const result = data.data.results[0];
      if (!result.symbol) throw new Error('Missing symbol');
      if (!result.name) throw new Error('Missing name');
    });
  }

  async testQuotesBatch() {
    this.log('\n📦 Batch Quote Tests', 'blue');
    this.log('─'.repeat(60));

    await this.test('Get multiple quotes at once', async () => {
      const response = await fetch(`${API_URL}/api/quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbols: ['AAPL', 'GOOGL'] })
      });
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      if (!Array.isArray(data.data.quotes)) throw new Error('Quotes is not an array');
    });

    await this.test('Batch quotes with invalid request returns error', async () => {
      const response = await fetch(`${API_URL}/api/quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbols: [] })
      });
      
      const data = await response.json();
      if (data.success) throw new Error('Should fail with empty symbols array');
    });
  }

  async testSubscriptions() {
    this.log('\n🔔 Subscription Tests', 'blue');
    this.log('─'.repeat(60));

    await this.test('Subscribe to watchlist updates', async () => {
      const response = await fetch(`${API_URL}/api/subscribe/${WATCHLIST_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval: 5000 })
      });
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      // May fail if already subscribed, that's ok
      if (!data.success && response.status !== 400) {
        throw new Error(data.error);
      }
    });

    await this.test('Get active subscriptions', async () => {
      const response = await fetch(`${API_URL}/api/subscriptions`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error);
      if (!Array.isArray(data.data.activeSubscriptions)) {
        throw new Error('activeSubscriptions is not an array');
      }
    });

    await this.test('Unsubscribe from watchlist', async () => {
      const response = await fetch(`${API_URL}/api/subscribe/${WATCHLIST_ID}`, {
        method: 'DELETE'
      });
      
      // May fail if not subscribed, that's ok
      if (!response.ok && response.status !== 404) {
        throw new Error(`HTTP ${response.status}`);
      }
    });
  }

  printSummary() {
    const total = this.passed + this.failed;
    const percentage = ((this.passed / total) * 100).toFixed(1);

    this.log('\n╔════════════════════════════════════════════════════════════╗', 'cyan');
    this.log('║                    Test Summary                            ║', 'cyan');
    this.log('╠════════════════════════════════════════════════════════════╣', 'cyan');
    this.log(`║ Total:  ${total.toString().padEnd(58 - 9)}║`, 'cyan');
    this.log(`║ Passed: ${this.passed.toString().padEnd(58 - 9)}║`, 'green');
    this.log(`║ Failed: ${this.failed.toString().padEnd(58 - 9)}║`, this.failed > 0 ? 'red' : 'green');
    this.log(`║ Rate:   ${percentage}%${' '.repeat(58 - 10 - percentage.length)}║`, 'cyan');
    this.log('╚════════════════════════════════════════════════════════════╝\n', 'cyan');

    if (this.failed === 0) {
      this.log('🎉 All tests passed!', 'green');
      process.exit(0);
    } else {
      this.log('❌ Some tests failed!', 'red');
      process.exit(1);
    }
  }
}

// Run tests
const suite = new APITestSuite();
suite.run().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

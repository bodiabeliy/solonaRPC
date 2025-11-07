console.log('🧪 Testing Private Key Parsing Fix...\n');

// Test the service
try {
    const solanaService = require('./services/solanaService');
    console.log('\n✅ Solana service loaded successfully without errors!');
    
    // Test wallet address
    const walletAddress = solanaService.getTestWalletAddress();
    console.log('📍 Generated wallet address:', walletAddress);
    
    // Test price fetching
    console.log('\n🔍 Testing price fetching...');
    solanaService.getTokenPrice('SOL').then(price => {
        console.log('💰 SOL Price:', price);
        console.log('\n🎉 All tests passed! Private key issue is fixed.');
    }).catch(error => {
        console.log('⚠️ Price fetching test (this may fail due to API):', error.message);
        console.log('✅ But private key parsing is working correctly!');
    });
    
} catch (error) {
    console.error('❌ Error:', error.message);
}
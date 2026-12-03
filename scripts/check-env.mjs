const [major, minor] = process.versions.node.split('.').map(Number);
const ok = major > 20 || (major === 20 && minor >= 9);
console.log(`Node.js ${process.versions.node}: ${ok ? 'OK' : 'UPDATE REQUIRED (20.9+)'}`);
console.log('Run mode is controlled by ASSETFLOW_DEMO_MODE in .env.local.');
if (!ok) process.exitCode = 1;

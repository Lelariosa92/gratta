const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Navigate to the game page
  await page.goto('https://3000-ibkn3dwny88xeybvzzppx-6532622b.e2b.dev/play/form-test-1757154943448');
  
  // Wait for page to load
  await page.waitForSelector('#playBtn');
  
  // Listen for console logs
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  
  console.log('Page loaded, clicking play button...');
  
  // Click the play button
  await page.click('#playBtn');
  
  // Wait a bit to see what happens
  await page.waitForTimeout(3000);
  
  // Check if registration form appeared
  const gameResult = await page.$('#gameResult');
  if (gameResult) {
    const isVisible = await gameResult.isVisible();
    const content = await gameResult.innerHTML();
    console.log('GameResult visible:', isVisible);
    console.log('GameResult content:', content.substring(0, 100) + '...');
    
    if (content.includes('Registrazione Richiesta')) {
      console.log('SUCCESS: Registration form appeared!');
    } else {
      console.log('FAILED: Registration form did not appear');
    }
  } else {
    console.log('ERROR: gameResult element not found');
  }
  
  await browser.close();
})();
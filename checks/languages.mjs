import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:5173');
const variants=[{id:'en',button:'English',heading:'Pure spices.',product:'Hari Saunf',filter:'Whole spices',search:'Search spices',input:'Search the spice collection',close:'Close product'},
{id:'hi',button:'हिन्दी',heading:'असली मसाले।',product:'हरी सौंफ',filter:'साबुत मसाले',search:'मसाले खोजें',input:'मसालों के संग्रह में खोजें',close:'मसाले की जानकारी बंद करें'},
{id:'pa',button:'ਪੰਜਾਬੀ',heading:'ਅਸਲੀ ਮਸਾਲੇ।',product:'ਹਰੀ ਸੌਂਫ਼',filter:'ਸਾਬਤ ਮਸਾਲੇ',search:'ਮਸਾਲੇ ਲੱਭੋ',input:'ਮਸਾਲਿਆਂ ਦੇ ਸੰਗ੍ਰਹਿ ਵਿੱਚ ਲੱਭੋ',close:'ਮਸਾਲੇ ਦੀ ਜਾਣਕਾਰੀ ਬੰਦ ਕਰੋ'}];
for(const lang of variants){
 await page.getByRole('button',{name:lang.button,exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang',lang.id);await expect(page.locator('h1')).toContainText(lang.heading);await page.reload();await expect(page.locator('html')).toHaveAttribute('lang',lang.id);
 await page.getByRole('button',{name:lang.filter,exact:true}).click();await expect(page.locator('.product-card')).toHaveCount(4);
 await page.locator('.product-title').filter({hasText:lang.product}).click();await expect(page.getByRole('dialog',{name:lang.product,exact:true})).toBeVisible();await expect(page.locator('.detail-info>p')).not.toBeEmpty();await page.getByRole('button',{name:lang.close,exact:true}).click();
 await page.getByRole('button',{name:lang.search,exact:true}).click();for(const query of ['saunf','सौंफ','ਸੌਂਫ਼']){await page.getByRole('textbox',{name:lang.input}).fill(query);await expect(page.locator('.search-results>button')).toHaveCount(1);await expect(page.locator('.search-results')).toContainText(lang.product)}await page.keyboard.press('Escape');
 for(const width of [1440,1101,1024,768,390,320]){await page.setViewportSize({width,height:900});const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,bodySize:parseFloat(getComputedStyle(document.body).fontSize),descriptionSize:parseFloat(getComputedStyle(document.querySelector('.hero-copy>p')).fontSize)}));if(result.overflow)throw Error('Overflow '+lang.id+' '+width);if(result.descriptionSize<16)throw Error('Small paragraph '+lang.id+' '+width)}
 await page.setViewportSize({width:1440,height:1000});console.log(lang.id+': translation, saved preference, product modal, filters, cross-language search and six viewport sizes passed');
}
if(errors.length)throw Error(errors.join('\n'));await browser.close();

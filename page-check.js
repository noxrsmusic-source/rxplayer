(function () {
  // bharosemand ad URL: har ad blocker ise rokta hai, bina blocker ke ye khulta hai
  const TEST_URL = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

  // cosmetic blocking: ad jaisa dikhne wala nakli box hide hua ya nahi
  function baitHidden() {
    return new Promise(resolve => {
      const bait = document.createElement('div');
      bait.className = 'adsbox ad-banner ad-placement textads banner-ads pub_300x250';
      bait.style.cssText = 'position:absolute;left:-9999px;width:300px;height:250px';
      document.documentElement.appendChild(bait); // body ke bahar, taki gate-hide CSS ise na chhupaye
      setTimeout(() => {
        const s = getComputedStyle(bait);
        const hidden = !bait.offsetHeight || s.display === 'none' || s.visibility === 'hidden';
        bait.remove();
        resolve(hidden);
      }, 200);
    });
  }

  // network / DNS blocking: ad server tak request pahunchti hai ya nahi
  async function requestBlocked(url) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 7000);
    try {
      await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: stop.signal });
      return false;
    } catch (e) {
      return true;
    } finally {
      clearTimeout(timer);
    }
  }

  function showPopup() {
    const box = document.createElement('div');
    box.id = 'gate-box';
    box.setAttribute('role', 'alertdialog');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:#0a0a0f;color:#fff;font-family:sans-serif;text-align:center';
    box.innerHTML =
      '<div style="max-width:380px;background:#1a1a24;border-radius:12px;padding:26px">' +
      '<h2 style="margin:0 0 10px">Please turn off your ad blocker</h2>' +
      '<p style="margin:0 0 18px;line-height:1.6">Ads se hi ye site chalti hai. Ad blocker, Brave Shields ya ad-blocking DNS band karke Retry dabayein.</p>' +
      '<button type="button" style="border:0;border-radius:8px;padding:12px 34px;background:#e50914;color:#fff;font-weight:700;cursor:pointer">Retry</button></div>';
    box.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(box);
  }

  async function check() {
    const [bait, request] = await Promise.all([baitHidden(), requestBlocked(TEST_URL)]);
    console.log('page-check:', { baitHidden: bait, requestBlocked: request });
    if (bait || request) showPopup();
    else document.getElementById('gate-hide')?.remove();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
  else check();
})();

(function () {
  // Перевод страниц 1688 на русский через виджет Google Переводчика.
  // Исходный HTML сохраняется до перевода: импорт читает оригинал, а не перевод.
  if (!/(^|\.)1688\.com$/i.test(location.hostname)) return 'not-1688';
  if (window.__msavdoOriginalUrl !== location.href) {
    window.__msavdoOriginalUrl = location.href;
    window.__msavdoOriginalHTML = document.documentElement.outerHTML;
  }
  if (!document.getElementById('msavdo-translate-style')) {
    var style = document.createElement('style');
    style.id = 'msavdo-translate-style';
    style.textContent = '.goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame{display:none!important}body{top:0!important}.goog-text-highlight{background:none!important;box-shadow:none!important}';
    (document.head || document.documentElement).appendChild(style);
  }
  document.cookie = 'googtrans=/zh-CN/ru;domain=.1688.com;path=/;max-age=31536000;SameSite=None;Secure';
  document.cookie = 'googtrans=/zh-CN/ru;path=/;max-age=31536000;SameSite=None;Secure';
  if (window.__msavdoTranslateApplied) return 'already-translated';
  if (window.__msavdoTranslateStarted && !window.__msavdoTranslateFailed) return 'loading';
  var oldScript = document.getElementById('msavdo-google-translate-script');
  if (oldScript) oldScript.remove();
  var oldBox = document.getElementById('msavdo-google-translate');
  if (oldBox) oldBox.remove();
  window.__msavdoTranslateStarted = true;
  window.__msavdoTranslateFailed = false;
  var box = document.createElement('div');
  box.id = 'msavdo-google-translate';
  box.style.cssText = 'position:fixed;left:-10000px;top:-10000px;z-index:-1';
  (document.body || document.documentElement).appendChild(box);
  window.msavdoGoogleTranslateInit = function () {
    try {
      new google.translate.TranslateElement({ pageLanguage: 'zh-CN', includedLanguages: 'ru', autoDisplay: false }, 'msavdo-google-translate');
      var tries = 0;
      (function chooseRussian() {
        var select = box.querySelector('select.goog-te-combo') || document.querySelector('select.goog-te-combo');
        if (select) {
          if (select.value !== 'ru') {
            select.value = 'ru';
            select.dispatchEvent(new Event('change'));
          }
          window.__msavdoTranslateApplied = true;
          return;
        }
        if (tries++ < 40) setTimeout(chooseRussian, 250);
        else window.__msavdoTranslateFailed = true;
      })();
    } catch (e) {
      window.__msavdoTranslateFailed = true;
    }
  };
  var script = document.createElement('script');
  script.id = 'msavdo-google-translate-script';
  script.src = 'https://translate.google.com/translate_a/element.js?cb=msavdoGoogleTranslateInit';
  script.async = true;
  script.onerror = function () { window.__msavdoTranslateFailed = true; };
  (document.head || document.documentElement).appendChild(script);
  return 'loading';
})();

/*
 * mv·inks — Anfrageformular (DE /anfrage.html, EN /en/booking.html)
 *
 * Seit 26.11.2026 eigenes PHP-Skript auf Mavies Netcup-Webspace statt Web3Forms.
 * Grund: Web3Forms hat Anfragen still verschluckt (Erfolg angezeigt, keine Mail).
 * Das Skript vergibt eine Vorgangsnummer MVI-JJMMTT-XXXX, protokolliert jede
 * Anfrage und meldet Versandfehler — wie das Formular von Pain Made Pretty.
 */
(function () {
  'use strict';

  var ANFRAGE_URL = 'https://painmadepretty-tattoo.de/api/mvinks-anfrage.php';
  var WHATSAPP = 'https://wa.me/4915159025721';

  var form = document.getElementById('booking-form');
  if (!form) return;

  var en = document.documentElement.lang === 'en';
  var success = document.getElementById('form-success');
  var geladen = Date.now(); // Spamschutz: Bots schicken in unter 3 Sekunden ab

  var TEXT = en ? {
    senden: 'Sending...',
    knopf: 'Send request',
    fehler: 'Your request could not be sent. Please try again or message me on WhatsApp.',
    wa: 'Hi Mavie, here are my reference images for my request '
  } : {
    senden: 'Wird gesendet...',
    knopf: 'Anfrage absenden',
    fehler: 'Deine Anfrage konnte nicht gesendet werden. Bitte versuche es erneut oder schreib mir per WhatsApp.',
    wa: 'Hallo Mavie, hier sind meine Referenzbilder zu meiner Anfrage '
  };

  // Liest ein Feld unter einem seiner Namen (DE-Seite und EN-Seite heißen teils anders).
  function wert(namen) {
    for (var i = 0; i < namen.length; i++) {
      var el = form.elements[namen[i]];
      if (el && el.value) return String(el.value).trim();
    }
    return '';
  }

  function zeigeErfolg(vorgang) {
    form.style.display = 'none';
    success.classList.add('visible');
    var box = document.getElementById('vorgang-box');
    if (box && vorgang) {
      document.getElementById('vorgang-nr').textContent = vorgang;
      document.getElementById('vorgang-wa').href =
        WHATSAPP + '?text=' + encodeURIComponent(TEXT.wa + vorgang);
      box.hidden = false;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    var btnHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = TEXT.senden;

    var daten = new FormData();
    daten.append('standort', wert(['standort', 'location']));
    daten.append('konzept', wert(['konzept', 'concept']));
    daten.append('platzierung', wert(['platzierung', 'placement']));
    daten.append('groesse', wert(['groesse', 'size']));
    daten.append('zeitraum', wert(['zeitraum']));
    daten.append('wunschmonat', wert(['wunschmonat']));
    daten.append('name', wert(['name']));
    daten.append('email', wert(['email']));
    daten.append('telefon', wert(['telefon', 'phone']));
    daten.append('website', wert(['website'])); // Honeypot, für Menschen unsichtbar
    daten.append('form_ts', String(geladen));
    daten.append('locale', en ? 'en' : 'de');

    try {
      var res = await fetch(ANFRAGE_URL, { method: 'POST', body: daten });
      var antwort = await res.json().catch(function () { return null; });
      if (res.ok && antwort && antwort.ok) {
        zeigeErfolg(antwort.vorgang);
        return;
      }
    } catch (err) { /* Netzwerkfehler → unten */ }

    btn.disabled = false;
    btn.innerHTML = btnHtml;
    alert(TEXT.fehler);
  });
})();

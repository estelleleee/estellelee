// Small machine sounds for the site, made in the browser with the Web Audio
// API. No audio files:
//   tick / space — one typewriter key, for each letter of the opening line
//   click        — a dry click for a link or a note
//
// Browsers block sound until the visitor clicks or taps something. The first
// gesture unlocks audio, and a sound asked for in that same click is played
// after the unlock resolves.

(function () {
  var AC = window.AudioContext || window.webkitAudioContext;

  if (!AC) {
    window.siteSound = { play: function () {} };
    return;
  }

  var ctx = null;
  var pending = null; // the one sound waiting for audio to unlock

  function audio() {
    if (!ctx) ctx = new AC();
    return ctx;
  }

  // a short burst of noise, shaped and filtered
  function noise(c, len, freq, q, vol, type) {
    var samples = Math.floor(c.sampleRate * len);
    var buffer = c.createBuffer(1, samples, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < samples; i++) {
      var fade = 1 - i / samples;
      data[i] = (Math.random() * 2 - 1) * fade * fade;
    }

    var src = c.createBufferSource();
    src.buffer = buffer;

    var filter = c.createBiquadFilter();
    filter.type = type || "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q || 1;

    var gain = c.createGain();
    var t = c.currentTime;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t);
    src.stop(t + len);
  }

  function thump(c, from, to, len, vol) {
    var t = c.currentTime;
    var body = c.createOscillator();
    var gain = c.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(from, t);
    body.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    body.connect(gain);
    gain.connect(c.destination);
    body.start(t);
    body.stop(t + len + 0.01);
  }

  function key(c, hard) {
    noise(c, 0.03, 1900 + Math.random() * 700, 1.1, hard ? 0.1 : 0.07);
    thump(c, 170 + Math.random() * 40, 95, 0.04, 0.045);
  }

  function click(c) {
    noise(c, 0.026, 1600, 1.2, 0.09, "highpass");
    thump(c, 320, 150, 0.035, 0.03);
  }

  function strike(c, kind) {
    if (kind === "click") click(c);
    else key(c, kind === "space");
  }

  function play(kind) {
    var c = audio();
    if (c.state === "running") {
      strike(c, kind);
      return;
    }

    // Blocked. Keep only the newest request, so a page that queued a whole
    // line of keys does not fire them all at once when sound unlocks.
    pending = kind;
    var resumed = c.resume();
    if (resumed && typeof resumed.then === "function") {
      resumed
        .then(function () {
          if (c.state !== "running") return;
          var queued = pending;
          pending = null;
          if (queued) strike(c, queued);
        })
        .catch(function () {});
    }
  }

  window.siteSound = { play: play };

  // the first gesture unlocks sound for the rest of the page
  ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
    window.addEventListener(
      type,
      function () {
        var c = audio();
        if (c.state === "suspended") c.resume();
      },
      { once: true }
    );
  });

  function bind() {
    // section links: a click, then go. The tiny wait lets the click finish
    // before the page changes.
    Array.prototype.forEach.call(
      document.querySelectorAll(".nav a, .brand"),
      function (link) {
        link.addEventListener("click", function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
            return;
          }
          play("click");
          e.preventDefault();
          window.setTimeout(function () {
            window.location.href = link.href;
          }, 90);
        });
      }
    );

    // a note opening, and the note closing again
    Array.prototype.forEach.call(document.querySelectorAll(".entry"), function (entry) {
      entry.addEventListener("click", function () {
        play("click");
      });
    });

    var noteClose = document.querySelector(".note-close");
    if (noteClose) noteClose.addEventListener("click", function () { play("click"); });

  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();

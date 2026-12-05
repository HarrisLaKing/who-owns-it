// Runs entirely in the browser. Nothing is stored or sent.
(function () {
  var form = document.getElementById('checklist');
  var thing = document.getElementById('thing');
  var missing = document.getElementById('missing');
  var result = document.getElementById('result');
  var title = document.getElementById('result-title');
  var body = document.getElementById('result-body');
  var tips = document.getElementById('result-tips');

  var TIPS = {
    owner: 'Who owns it: search the name plus "reviews" or "scam" before you give it money.',
    sees: "Who sees it: open your phone's settings and look at what this app has permission to use. Turn off what it doesn't need.",
    leave: "What leaving costs: find the cancel button now, before you need it. If you can't find one, that tells you something."
  };

  // Quick-pick chips fill the name box
  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      thing.value = chip.dataset.pick;
    });
  });

  // Yes / Not sure / No buttons act like radio buttons per question
  document.querySelectorAll('.step[data-q]').forEach(function (step) {
    var buttons = step.querySelectorAll('.choice');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        missing.hidden = true;
      });
    });
  });

  function answers() {
    var out = {};
    document.querySelectorAll('.step[data-q]').forEach(function (step) {
      var picked = step.querySelector('.choice[aria-pressed="true"]');
      out[step.dataset.q] = picked ? picked.dataset.val : null;
    });
    return out;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = answers();
    if (!a.owner || !a.sees || !a.leave) {
      missing.hidden = false;
      result.hidden = true;
      return;
    }
    var name = thing.value.trim() || 'this';
    var yes = ['owner', 'sees', 'leave'].filter(function (k) { return a[k] === 'yes'; }).length;

    tips.innerHTML = '';
    result.classList.remove('good', 'warn', 'stop');

    if (yes === 3) {
      result.classList.add('good');
      title.textContent = 'You know the deal.';
      body.textContent = 'You know who owns ' + name + ', who sees your information, and how to leave. Check again once a year, or whenever the price changes.';
    } else if (yes >= 1) {
      result.classList.add('warn');
      title.textContent = 'Worth a closer look.';
      body.textContent = 'You answered yes to ' + yes + ' of 3 for ' + name + ". Here's where to start:";
    } else {
      result.classList.add('stop');
      title.textContent = "Let's slow down.";
      body.textContent = 'No shame. Most people never ask these questions. Start with one: find out how to cancel ' + name + '. Then come back and check again.';
    }

    if (yes < 3) {
      ['owner', 'sees', 'leave'].forEach(function (k) {
        if (a[k] !== 'yes') {
          var li = document.createElement('li');
          li.textContent = TIPS[k];
          tips.appendChild(li);
        }
      });
    }

    result.hidden = false;
    result.focus();
  });

  document.getElementById('again').addEventListener('click', function () {
    form.reset();
    document.querySelectorAll('.choice, .chip').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    result.hidden = true;
    missing.hidden = true;
    thing.focus();
  });

  document.getElementById('print').addEventListener('click', function () {
    document.body.classList.add('printing-sheet');
    window.print();
  });
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('printing-sheet');
  });
})();

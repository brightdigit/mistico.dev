// Type-to-confirm demo: mirrors Mistico's Production commit dialog. Nothing is sent anywhere.
(function () {
  var form = document.getElementById('confirm-form');
  if (!form) return;
  var input = document.getElementById('confirm-input');
  var commit = document.getElementById('confirm-commit');
  var out = document.getElementById('confirm-result');
  var expected = form.getAttribute('data-expected') || 'Player';

  input.addEventListener('input', function () {
    commit.disabled = input.value !== expected;
    out.textContent = '';
  });
  document.getElementById('confirm-cancel').addEventListener('click', function () {
    input.value = '';
    commit.disabled = true;
    out.textContent = 'Cancelled. Nothing changed.';
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value !== expected) return;
    out.textContent = '✓ 2 records saved (demo). Change tags matched, no conflicts.';
    input.value = '';
    commit.disabled = true;
  });
})();

function copyLink(btn) {
    var url = btn.getAttribute('data-url');
    if (!url) return;
    // Swap only the label so the icon is kept
    var label = btn.querySelector('.btn-label') || btn;
    var orig  = label.textContent;
    function flash(text) {
        label.textContent = text;
        setTimeout(function() {
            label.textContent = orig;
            btn.classList.remove('copied');
        }, 2000);
    }
    navigator.clipboard.writeText(url).then(function() {
        btn.classList.add('copied');
        flash('\u2713 Copied');
    }).catch(function() {
        flash('\u2717 Error');
    });
}

function inlineConfirm(btn) {
    var form    = btn.closest('form');
    var actions = btn.closest('.td-actions');
    var msg     = btn.getAttribute('data-confirm') || 'Are you sure?';

    Array.from(actions.children).forEach(function(el) { el.style.display = 'none'; });

    var conf = document.createElement('span');
    conf.className = 'inline-confirm';
    conf.innerHTML = '<span class="inline-confirm-text">' + msg + '</span>';

    var yesBtn = document.createElement('button');
    yesBtn.type = 'button';
    yesBtn.className = 'btn btn-sm btn-danger';
    yesBtn.textContent = 'Yes';
    yesBtn.onclick = function() { form.submit(); };

    var noBtn = document.createElement('button');
    noBtn.type = 'button';
    noBtn.className = 'btn btn-sm btn-ghost';
    noBtn.textContent = 'Cancel';
    noBtn.onclick = function() {
        actions.removeChild(conf);
        Array.from(actions.children).forEach(function(el) { el.style.display = ''; });
    };

    conf.appendChild(yesBtn);
    conf.appendChild(noBtn);
    actions.appendChild(conf);
    return false;
}

// ── Edit dialog ───────────────────────────────────────────────────────────────

function initEditModal() {
    var modal   = document.getElementById('edit-modal');
    if (!modal) return; // the dialog only exists on the dashboard, but this script also runs on the storage page
    var expires = document.getElementById('edit-expires');
    var max     = document.getElementById('edit-max');
    var chips   = modal.querySelectorAll('[data-add-days]');
    var opener  = null;
    var current = '';

    function clearChips() {
        chips.forEach(function(c) { c.classList.remove('active'); });
    }

    function close() {
        modal.classList.remove('is-open');
        if (opener) opener.focus();
    }

    // Extends from the current expiry date, or from today if already expired
    function addDays(days) {
        var base = current > expires.min ? current : expires.min;
        var d = new Date(base + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() + days);
        var iso = d.toISOString().slice(0, 10);
        return iso > expires.max ? expires.max : iso;
    }

    document.addEventListener('click', function(e) {
        var btn = e.target.closest('.edit-btn');
        if (!btn) return;
        opener  = btn;
        current = btn.dataset.expires;
        document.getElementById('edit-token').value = btn.dataset.token;
        document.getElementById('edit-name').textContent = btn.dataset.name;
        document.getElementById('edit-count').textContent = btn.dataset.count;
        expires.value = current;
        max.value = btn.dataset.max;
        clearChips();
        modal.classList.add('is-open');
        expires.focus();
    });

    chips.forEach(function(chip) {
        chip.addEventListener('click', function() {
            expires.value = addDays(parseInt(chip.dataset.addDays, 10));
            clearChips();
            chip.classList.add('active');
        });
    });

    expires.addEventListener('input', clearChips);
    document.getElementById('edit-cancel').addEventListener('click', close);
    modal.addEventListener('mousedown', function(e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initEditModal();

    document.addEventListener('click', function(e) {
        var btn = e.target.closest('.copy-btn');
        if (btn) { copyLink(btn); return; }

        var confirmBtn = e.target.closest('[data-confirm]');
        if (confirmBtn) { e.preventDefault(); inlineConfirm(confirmBtn); } // submit only after "Yes"
    });

    var updateBtn = document.getElementById('do-update-btn');
    if (updateBtn) {
        updateBtn.addEventListener('click', function() {
            if (!confirm('Update the app now? The page will reload afterwards.')) return;

            var status = document.getElementById('update-status');
            updateBtn.disabled = true;
            updateBtn.textContent = 'Updating…';
            status.style.display = 'none';

            var csrf = document.querySelector('meta[name="csrf-token"]');

            fetch('do_update.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: 'csrf_token=' + encodeURIComponent(csrf ? csrf.content : '')
            })
            .then(function(r) { return r.json(); })
            .then(function(data) {
                if (data.success) {
                    status.style.display = 'inline';
                    status.textContent = '✓ Updated to v' + data.version + ' — reloading…';
                    setTimeout(function() { location.reload(); }, 2000);
                } else {
                    updateBtn.disabled = false;
                    updateBtn.textContent = 'Update now';
                    status.style.display = 'inline';
                    status.style.color = '#991b1b';
                    status.textContent = '✗ ' + (data.error || 'Unknown error');
                }
            })
            .catch(function() {
                updateBtn.disabled = false;
                updateBtn.textContent = 'Update now';
                status.style.display = 'inline';
                status.style.color = '#991b1b';
                status.textContent = '✗ Network error — please try again';
            });
        });
    }
});

// Rankings & Priorities Logic
document.addEventListener('DOMContentLoaded', function() {
  function getTabFromHash() {
    const h = window.location.hash.replace('#', '');
    return (h === 'rankings' || h === 'priorities') ? h : 'departments';
  }

  function switchTab(tab) {
    document.querySelectorAll('.tab-switch-btn').forEach(function(b) {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    const deptSection = document.getElementById('tab-departments');
    const rankSection = document.getElementById('tab-rankings');
    const prioSection = document.getElementById('tab-priorities');
    if (!deptSection || !rankSection || !prioSection) return;
    
    deptSection.style.display = (tab === 'departments') ? 'block' : 'none';
    prioSection.style.display = (tab === 'priorities') ? 'block' : 'none';
    rankSection.style.display = (tab === 'rankings') ? 'block' : 'none';

    if (history.replaceState) history.replaceState(null, '', '#' + tab);

    if (tab === 'rankings' || tab === 'priorities') {
      if (!window.RankingsController.rendered) window.RankingsController.render();
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.tab-switch-btn').forEach(function(b) {
      b.addEventListener('click', function() { switchTab(b.dataset.tab); });
    });
    switchTab(getTabFromHash());
    window.addEventListener('hashchange', function() { switchTab(getTabFromHash()); });
  });

  window.RankingsController = {
    rendered: false,
    data: null,
    getData: function() {
      try { return JSON.parse(sessionStorage.getItem('bdu_student_data')); } catch (e) { return null; }
    },
    render: function() {
      this.data = this.getData();
      if (!this.data) return;
      this.rendered = true;

      const bio = this.data.biography || {};
      const summary = this.data.summary || {};
      const placement = this.data.placement || {};
      const results = placement.results || [];
      const criteria = placement.criteria || [];

      // Render Priorities
      const prioSection = document.getElementById('priority-section');
      if (prioSection) {
        if (results.length > 0) {
          let html = '<div class="priority-list">';
          results.forEach(function(r) {
            const isSel = String(r.status).toLowerCase().indexOf('selected') !== -1;
            html += '<div class="priority-card' + (isSel ? ' is-selected' : '') + '">' +
                    '<div class="priority-num">' + (r.priority || '—') + '</div>' +
                    '<div><div class="priority-dept">' + (r.department || '—') + '</div>' +
                    '<div class="priority-score">Score: ' + (r.totalScore || '—') + '</div></div>' +
                    '<div class="priority-status ' + (isSel ? 'selected' : 'rejected') + '">' + (r.status || '—') + '</div>' +
                    '</div>';
          });
          html += '</div>';
          prioSection.innerHTML = '<div class="rankings-section"><div class="rankings-section-head"><span>Placement Priorities</span></div>' + html + '</div>';
        } else {
          prioSection.innerHTML = '<div class="rankings-empty"><div class="rankings-empty-title">No priorities submitted</div></div>';
        }
      }

      // Render Criteria in Rankings
      const criteriaSection = document.getElementById('criteria-section');
      if (criteriaSection && criteria.length > 0) {
        let html = '<div class="criteria-list">';
        criteria.forEach(function(c) {
          html += '<div class="criteria-row"><div class="criteria-name">' + (c.name || '—') + '</div>' +
                  '<div class="criteria-value">' + (c.scored && c.scored !== '---' ? c.scored : '—') + ' / ' + (c.maximum || '—') + '</div></div>';
        });
        html += '</div>';
        criteriaSection.innerHTML = '<div class="rankings-section"><div class="rankings-section-head"><span>Your Criteria Breakdown</span></div>' + html + '</div>';
      }
    }
  };
});

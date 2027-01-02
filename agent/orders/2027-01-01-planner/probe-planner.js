  // (1.24.73) planner_1273: orders k1 and k2 of 2027-01-01 (tests/planner_events_1273.js, planner_jobs_1273.js; agent/orders/2027-01-01-planner).
  // An event's time, change and repeats; the job list; the reminder while Lantern is open. Every day is named, so nothing recorded depends on
  // the computer's date. Each part says 'not built' while its order is not in, and fails for that only in an integration run's last wave.
  await section('planner_1273', async () => {
    const was = location.hash, KEYS = ['planner.events', 'planner.jobs', 'planner.bell'], had = KEYS.map((k) => L.store.get(k, null)), today = L.today;
    const r = { times: 'not built', days: 'not built', change: 'not built', jobs: 'not built', bell: 'not built', shown: 'not built' };
    const D = L.plannerDates, P = L.plannerDocs, J = L.plannerJobs, B = L.plannerBell;
    try {
      KEYS.forEach((k) => L.store.set(k, k === 'planner.events' ? {} : k === 'planner.jobs' ? [] : { on: false, before: 0 }));
      if (D && D.readTime) r.times = ['clinic 9am', 'bus 6:30am', 'call at 14:30', 'mix bleach 1:10', '9-11am clinic', 'at 3:30 school', 'closed until 5pm'].map((t) => D.readTime(t) || '-').join(' ');
      if (D && P.change) {
        P.add('2030-01-31', 'rent', 'monthly'); P.add('2030-05-14', 'council', 'monthlyday'); P.add('2030-05-07', 'filter', 'weekly2');
        r.days = ['2030-02-28', '2030-06-11', '2030-06-14', '2030-05-14', '2030-05-21'].map((d) => P.on(d).map((e) => e.text).join('+') || '-').join(' ');
        const id = P.add('2030-07-01', 'market 7am', 'weekly');
        const bad = P.change('2030-07-01', id, '2030-07-08', 'one', { date: '2030-07-10', text: 'market', time: '08:00', cycle: 'none', until: '' });
        r.change = [bad, ...['2030-07-01', '2030-07-08', '2030-07-10', '2030-07-15'].map((d) => P.on(d).map((e) => e.time + ' ' + e.text).join('+') || '-')].join('/');
      }
      if (J && J.add) {
        L.today = () => '2030-01-31';
        const id = J.add({ text: 'Grease the pump', who: 'Amina', due: '2030-01-20', again: '1month' }); J.set(id, 'done');
        r.jobs = J.list().map((j) => [j.state, j.due, j.log.join()].join(' ')).join();
        L.today = today;
      }
      if (B && B.check && D) {
        P.add('2030-03-10', 'clinic 9am', 'none');
        const at = (h, m) => new Date(2030, 2, 10, h, m, 0), off = B.check(at(9, 0)).length;
        L.store.set('planner.bell', { on: true, before: 10 });
        r.bell = [off, B.check(at(8, 49)).length, B.check(at(8, 50)).length, document.querySelectorAll('#pl-bell').length, B.check(at(10, 1)).length, document.querySelectorAll('#pl-bell').length].join();
        L.store.set('planner.bell', { on: false, before: 0 });
      }
      if (P.change && J && B) {
        P.open('2030-07-10'); await sleep(200);
        r.shown = [document.querySelectorAll('main .pl-row').length, document.querySelectorAll('main details.pj').length, document.querySelectorAll("main [aria-label='Remind me while Lantern is open']").length, document.documentElement.scrollWidth <= window.innerWidth].join();
      }
    } finally {
      L.today = today;
      const b = document.getElementById('pl-bell'); if (b) b.remove();
      KEYS.forEach((k, i) => { if (had[i] === null) localStorage.removeItem('lantern.' + k); else L.store.set(k, had[i]); });
      location.hash = was; await sleep(150);
    }
    held(r.times === '09:00 06:30 14:30 - - - -', 'k1, a time read from the words: ' + r.times);
    held(r.days === 'rent council - council filter', 'k1, the repeats: ' + r.days);
    held(r.change === '/07:00 market 7am/-/08:00 market/07:00 market 7am', 'k1, one day of a series changed: ' + r.change);
    held(r.jobs === 'todo 2030-02-28 2030-01-31', 'k2, a job that comes again: ' + r.jobs);
    held(r.bell === '0,0,1,1,0,0', 'k2, the reminder: ' + r.bell);
    held(r.shown === '1,1,1,true', 'k1 and k2, the Planner: ' + r.shown);
    return r;
  });

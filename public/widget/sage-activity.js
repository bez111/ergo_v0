(() => {
  const list = document.getElementById('list');

  function elapsed(timestamp) {
    const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (seconds < 60) return seconds + 's ago';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + 'm ago';
    const hours = Math.floor(minutes / 60);
    return hours < 24 ? hours + 'h ago' : Math.floor(hours / 24) + 'd ago';
  }

  function span(className, text) {
    const element = document.createElement('span');
    element.className = className;
    element.textContent = text;
    return element;
  }

  function activityRow(event) {
    const settled = event.type === 'settlement';
    const row = document.createElement('a');
    row.className = 'row';
    row.target = '_blank';
    row.rel = 'noopener';
    const base = settled ? 'https://www.ergoblockchain.org/r/sage/' : 'https://testnet.ergoplatform.com/transactions/';
    row.href = base + encodeURIComponent(event.txId);
    const meta = span('meta', '');
    meta.append(span('tx', event.txId), span('when', 'block ' + Number(event.blockHeight).toLocaleString() + ' · ' + elapsed(event.timestamp)));
    const nanoErg = Number(settled ? event.paymentNanoErg : event.inflowNanoErg);
    const amount = span('amt', nanoErg > 0 ? (nanoErg / 1e9).toFixed(9).replace(/\.?0+$/, '') : '0');
    const unit = document.createElement('small');
    unit.textContent = 'erg';
    amount.append(unit);
    const label = settled ? 'Settled' : event.type === 'issuance' ? 'Issued' : 'Transfer';
    row.append(span(settled ? 'chip' : 'chip issue', label), meta, amount);
    return row;
  }

  async function load() {
    try {
      const response = await fetch('/api/sage/activity?limit=5');
      if (!response.ok) throw Error('Activity feed unavailable');
      const { events } = await response.json();
      if (!Array.isArray(events)) throw Error('Invalid activity feed');
      list.className = events.length ? '' : 'empty';
      list.replaceChildren(...events.map(activityRow));
      if (!events.length) list.textContent = 'No activity yet — be the first to ask Sage a paid query.';
    } catch {
      list.className = 'empty';
      list.textContent = 'Could not reach the activity feed.';
    }
  }

  load();
  setInterval(load, 60000);
})();

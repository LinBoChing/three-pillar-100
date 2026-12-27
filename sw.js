document.getElementById('importBulk').onclick = () => {

  const raw = document.getElementById('bulkInput').value;

  // 支援真正換行及文字形式的 \n
  const normalized = raw
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n?/g, '\n');

  const lines = normalized
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean);

  if (!lines.length) {
    alert('請先貼上歷史獎號');
    return;
  }

  const dated = lines.map(parseLine);
  let ok = 0;

  // 有日期的格式
  if (dated.every(Boolean)) {

    for (const x of dated) {
      const idx = db[game].findIndex(
        d => d.date === x.date
      );

      if (idx >= 0) {
        db[game][idx] = x;
      } else {
        db[game].push(x);
      }

      ok++;
    }

  } else {

    // 福運長虹純五碼格式
    const rows = lines.map(line => {
      const ns = parseNums(line);

      return ns.length === 5 &&
        new Set(ns).size === 5
        ? ns.sort((a, b) => a - b)
        : null;
    });

    if (!rows.every(Boolean)) {
      alert('辨識失敗：每行必須有5個不重複的1～39號碼。');
      return;
    }

    if (!confirm(
      '成功辨識 ' + rows.length +
      ' 期資料，第一行為最新一期，確定匯入？'
    )) return;

    db[game] = rows.map((ns, i) => ({
      date: '0000-00-' +
        String(rows.length - i).padStart(6, '0'),
      nums: ns
    }));

    ok = rows.length;
  }

  sortData();
  save();
  render();

  alert('匯入成功！共 ' + ok + ' 期。');
};

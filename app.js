const $ = id => document.getElementById(id);
let latestUrl = '';

$('createBtn').addEventListener('click', async () => {
  const button = $('createBtn');
  button.disabled = true;
  button.textContent = 'Creating…';
  try {
    const response = await fetch('/api/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform: $('platform').value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not create campaign.');
    latestUrl = data.url;
    $('linkOut').href = data.url;
    $('linkOut').textContent = data.url;
    $('result').classList.remove('hidden');
    await loadCampaigns();
  } catch (error) {
    alert(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Generate training link <span>↗</span>';
  }
});

$('copyBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(latestUrl);
    $('copyBtn').textContent = 'Copied!';
    setTimeout(() => $('copyBtn').textContent = 'Copy link', 1400);
  } catch {
    alert('Copy was unavailable. Select and copy the link instead.');
  }
});

$('refreshBtn').addEventListener('click', loadCampaigns);

async function loadCampaigns() {
  const response = await fetch('/api/campaigns');
  const list = await response.json();
  $('totalCampaigns').textContent = list.length;
  $('totalClicks').textContent = list.reduce((n, c) => n + c.clicks, 0);
  $('totalDemos').textContent = list.reduce((n, c) => n + c.demos, 0);
  $('campaigns').replaceChildren();

  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'No campaigns yet. Create your first simulation above.';
    $('campaigns').append(empty);
    return;
  }

  list.slice().reverse().forEach(c => {
    const item = document.createElement('article');
    item.className = 'campaign';
    const title = document.createElement('strong');
    title.textContent = `${c.platform} awareness simulation`;
    const meta = document.createElement('p');
    meta.className = 'muted';
    meta.textContent = `${c.clicks} link opens · ${c.demos} demo actions`;
    const link = document.createElement('a');
    link.href = `/s/${encodeURIComponent(c.id)}`;
    link.textContent = 'Open simulation ↗';
    link.target = '_blank';
    link.rel = 'noopener';
    item.append(title, meta, link);
    $('campaigns').append(item);
  });
}

loadCampaigns().catch(() => {});

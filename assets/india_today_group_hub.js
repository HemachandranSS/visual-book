const hubMagazineCounts = {
  businessToday: 115,
  indiaToday: 424,
  autoToday: 43,
  total: 582,
};

const label = hubMagazineCounts.total === 1 ? 'Issue' : 'Issues';
const countEl = document.getElementById('count');
if (countEl) {
  countEl.textContent = `${hubMagazineCounts.total} ${label}`;
}

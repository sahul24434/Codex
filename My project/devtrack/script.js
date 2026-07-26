const storageKey = 'devtrack-applications';
const form = document.querySelector('#applicationForm');
const list = document.querySelector('#applicationList');
const filter = document.querySelector('#statusFilter');
const template = document.querySelector('#applicationTemplate');

const demoApplications = [
  { id: 1, company: 'BrightLabs', role: 'Frontend Intern', location: 'Remote', date: '2026-07-20', status: 'Interview', link: '', notes: 'Prepare portfolio walkthrough for the first interview.' },
  { id: 2, company: 'Nova Systems', role: 'Junior Web Developer', location: 'Chennai', date: '2026-07-15', status: 'Applied', link: '', notes: 'Follow up after one week.' }
];

function readApplications() {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : demoApplications;
}
function saveApplications(applications) { localStorage.setItem(storageKey, JSON.stringify(applications)); }
function formatDate(value) { return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
function updateStats(applications) {
  document.querySelector('#totalApplications').textContent = applications.length;
  ['Applied', 'Interview', 'Offer', 'Rejected'].forEach(status => {
    document.querySelector(`#${status.toLowerCase()}Count`).textContent = applications.filter(item => item.status === status).length;
  });
}
function render() {
  const applications = readApplications();
  const selected = filter.value;
  const visible = selected === 'All' ? applications : applications.filter(item => item.status === selected);
  list.innerHTML = '';
  if (!visible.length) { list.innerHTML = '<div class="empty-state"><strong>No applications here yet.</strong>Add an application or choose another filter.</div>'; }
  visible.sort((a, b) => b.date.localeCompare(a.date)).forEach(item => {
    const node = template.content.cloneNode(true);
    node.querySelector('h3').textContent = item.company;
    node.querySelector('.role').textContent = item.role;
    node.querySelector('.meta').textContent = `${item.location || 'Location not added'} · Applied ${formatDate(item.date)}`;
    const notes = node.querySelector('.notes'); notes.textContent = item.notes || ''; if (!item.notes) notes.remove();
    const badge = node.querySelector('.status'); badge.textContent = item.status; badge.classList.add(item.status.toLowerCase());
    const jobLink = node.querySelector('.job-link');
    if (item.link) jobLink.href = item.link; else jobLink.remove();
    node.querySelector('.delete-button').addEventListener('click', () => { saveApplications(readApplications().filter(application => application.id !== item.id)); render(); });
    list.append(node);
  });
  updateStats(applications);
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const applications = readApplications();
  applications.push({ id: Date.now(), ...data });
  saveApplications(applications);
  form.reset();
  form.querySelector('[name="date"]').value = new Date().toISOString().slice(0, 10);
  render();
});
filter.addEventListener('change', render);
document.querySelector('#clearData').addEventListener('click', () => {
  if (window.confirm('Clear all saved applications from this browser?')) { saveApplications([]); render(); }
});
form.querySelector('[name="date"]').value = new Date().toISOString().slice(0, 10);
render();

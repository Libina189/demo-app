const API_BASE = '/api/items';

const form = document.getElementById('item-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const itemIdInput = document.getElementById('item-id');
const nameInput = document.getElementById('name');
const fatherInput = document.getElementById('father');
const motherInput = document.getElementById('mother');
const spouseInput = document.getElementById('spouse');
const descriptionInput = document.getElementById('description');
const itemsList = document.getElementById('items-list');
const emptyState = document.getElementById('empty-state');

// Fetch all items and render
async function loadItems() {
  try {
    const res = await fetch(API_BASE);
    const items = await res.json();
    renderItems(items);
  } catch (err) {
    console.error('Failed to load items:', err);
    itemsList.innerHTML = '<p class="empty-state" style="color: #ef4444;">Failed to load items. Is the server running?</p>';
  }
}

function renderItems(items) {
  if (items.length === 0) {
    emptyState.style.display = 'block';
    itemsList.querySelectorAll('.item-card').forEach(el => el.remove());
    return;
  }

  emptyState.style.display = 'none';
  const existingCards = itemsList.querySelectorAll('.item-card');
  existingCards.forEach(el => el.remove());

  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-content">
        <h3>${escapeHtml(item.name)}</h3>
        ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
      </div>
      <div class="item-actions">
        <button class="btn-edit" data-id="${item.id}">Edit</button>
        <button class="btn-delete" data-id="${item.id}">Delete</button>
      </div>
    `;

    card.querySelector('.btn-edit').addEventListener('click', () => setEditMode(item));
    card.querySelector('.btn-delete').addEventListener('click', () => deleteItem(item.id));

    itemsList.appendChild(card);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Form submission - Create or Update
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = itemIdInput.value;
  const name = nameInput.value.trim();
  const father = fatherInput.value.trim();
  const mother = motherInput.value.trim();
  const spouse = spouseInput.value.trim();
  const description = descriptionInput.value.trim();

  if (!name) return;

  submitBtn.disabled = true;

  try {
    if (id) {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, father, mother, spouse }),
      });
      if (!res.ok) throw new Error('Update failed');
    } else {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, father, mother, spouse}),
      });
      if (!res.ok) throw new Error('Create failed');
    }

    resetForm();
    loadItems();
  } catch (err) {
    console.error(err);
    alert('Something went wrong. Please try again.');
  } finally {
    submitBtn.disabled = false;
  }
});

function setEditMode(item) {
  itemIdInput.value = item.id;
  nameInput.value = item.name;
  fatherInput.value = item.father || '';
  motherInput.value = item.mother || '';
  spouseInput.value = item.spouse || '';
  descriptionInput.value = item.description || '';
  formTitle.textContent = 'Edit Item';
  submitBtn.textContent = 'Update Item';
  cancelBtn.style.display = 'inline-block';
  nameInput.focus();
}

function resetForm() {
  itemIdInput.value = '';
  nameInput.value = '';
  fatherInput.value = '';
  motherInput.value = '';
  spouseInput.value = '';
  descriptionInput.value = '';
  formTitle.textContent = 'Add Item';
  submitBtn.textContent = 'Add Item';
  cancelBtn.style.display = 'none';
}

cancelBtn.addEventListener('click', resetForm);

async function deleteItem(id) {
  if (!confirm('Delete this item?')) return;

  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    loadItems();
  } catch (err) {
    console.error(err);
    alert('Failed to delete item.');
  }
}

// Initial load
loadItems();

'use strict';

/* ═══════════════════════════════════════════════════════════════════════
   RECIPE BOX PWA — app.js
   Modules: Store | Router | Timer | ServingAdjuster | UI | FormBuilder
   ═══════════════════════════════════════════════════════════════════════ */

/* ── 1. Constants & Config ─────────────────────────────────────────── */

const STORAGE_KEYS = {
  RECIPES: 'rcb_recipes',
};

const CATEGORIES = [
  'Breakfast', 'Pasta', 'Soups', 'Salads', 'Mains',
  'Desserts', 'Snacks', 'Drinks', 'Bread', 'Vegetarian',
];

const CATEGORY_ICONS = {
  Breakfast:  '🍳',
  Pasta:      '🍝',
  Soups:      '🍲',
  Salads:     '🥗',
  Mains:      '🍖',
  Desserts:   '🍰',
  Snacks:     '🍿',
  Drinks:     '🥤',
  Bread:      '🍞',
  Vegetarian: '🥦',
};

const SAMPLE_RECIPES = [
  {
    title:       'Classic Spaghetti Carbonara',
    category:    'Pasta',
    servings:    2,
    cookTime:    20,
    photoUrl:    '',
    favorite:    false,
    createdAt:   Date.now(),
    ingredients: [
      { qty: '200', unit: 'g',      name: 'spaghetti' },
      { qty: '100', unit: 'g',      name: 'pancetta or guanciale' },
      { qty: '2',   unit: '',       name: 'large eggs' },
      { qty: '50',  unit: 'g',      name: 'Pecorino Romano, grated' },
      { qty: '1',   unit: 'tsp',    name: 'black pepper' },
      { qty: '1',   unit: 'pinch',  name: 'salt' },
    ],
    steps: [
      'Bring a large pot of salted water to a boil.',
      'Cook spaghetti al dente per package instructions. Reserve 1 cup pasta water before draining.',
      'Fry pancetta in a cold pan over medium heat until crispy. Remove from heat.',
      'Whisk eggs and Pecorino Romano in a bowl. Season with black pepper.',
      'Add hot drained pasta to the pancetta pan off heat. Toss to coat in the fat.',
      'Pour egg mixture over pasta, stirring quickly. Add pasta water a splash at a time for a creamy sauce.',
      'Serve immediately topped with extra cheese and pepper.',
    ],
  },
  {
    title:       'Overnight Oats',
    category:    'Breakfast',
    servings:    1,
    cookTime:    5,
    photoUrl:    '',
    favorite:    false,
    createdAt:   Date.now() - 1000,
    ingredients: [
      { qty: '80',  unit: 'g',    name: 'rolled oats' },
      { qty: '200', unit: 'ml',   name: 'milk or oat milk' },
      { qty: '2',   unit: 'tbsp', name: 'Greek yogurt' },
      { qty: '1',   unit: 'tbsp', name: 'chia seeds' },
      { qty: '1',   unit: 'tbsp', name: 'honey or maple syrup' },
      { qty: '50',  unit: 'g',    name: 'fresh berries' },
    ],
    steps: [
      'Mix oats, milk, yogurt, chia seeds and sweetener in a jar.',
      'Stir well until combined. Seal and refrigerate overnight (at least 6 hours).',
      'In the morning, stir again. Add a splash of milk if too thick.',
      'Top with fresh berries and an extra drizzle of honey. Serve cold.',
    ],
  },
  {
    title:       'Tomato Basil Soup',
    category:    'Soups',
    servings:    4,
    cookTime:    35,
    photoUrl:    '',
    favorite:    true,
    createdAt:   Date.now() - 2000,
    ingredients: [
      { qty: '800', unit: 'g',       name: 'canned whole tomatoes' },
      { qty: '1',   unit: 'large',   name: 'onion, diced' },
      { qty: '4',   unit: 'cloves',  name: 'garlic, minced' },
      { qty: '2',   unit: 'tbsp',    name: 'olive oil' },
      { qty: '500', unit: 'ml',      name: 'vegetable stock' },
      { qty: '10',  unit: 'leaves',  name: 'fresh basil' },
      { qty: '1',   unit: 'tsp',     name: 'sugar' },
      { qty: '',    unit: '',        name: 'salt and pepper to taste' },
      { qty: '2',   unit: 'tbsp',    name: 'heavy cream (optional)' },
    ],
    steps: [
      'Warm olive oil in a large pot over medium heat. Sauté onion until translucent, about 5 minutes.',
      'Add garlic and cook 1 more minute until fragrant.',
      'Pour in canned tomatoes with juices, stock, sugar, salt and pepper. Bring to a simmer.',
      'Simmer uncovered for 20 minutes until slightly thickened.',
      'Add fresh basil leaves, then blend until smooth using an immersion blender.',
      'Stir in cream if using. Taste and adjust seasoning.',
      'Serve hot with crusty bread.',
    ],
  },
  {
    title:       'Chocolate Lava Cake',
    category:    'Desserts',
    servings:    4,
    cookTime:    15,
    photoUrl:    '',
    favorite:    false,
    createdAt:   Date.now() - 3000,
    ingredients: [
      { qty: '150', unit: 'g',      name: 'dark chocolate (70%)' },
      { qty: '100', unit: 'g',      name: 'unsalted butter' },
      { qty: '2',   unit: '',       name: 'whole eggs' },
      { qty: '2',   unit: '',       name: 'egg yolks' },
      { qty: '80',  unit: 'g',      name: 'caster sugar' },
      { qty: '40',  unit: 'g',      name: 'plain flour' },
      { qty: '1',   unit: 'pinch',  name: 'salt' },
    ],
    steps: [
      'Preheat oven to 200°C / 392°F. Grease four ramekins with butter and dust with cocoa powder.',
      'Melt chocolate and butter together over simmering water. Stir until smooth. Cool 5 minutes.',
      'Whisk eggs, yolks and sugar together until pale and slightly thickened.',
      'Fold egg mixture into the chocolate. Fold in flour and salt until just combined.',
      'Divide batter evenly into ramekins. Refrigerate up to 24 hours at this point if needed.',
      'Bake for exactly 12 minutes until edges are set but centre is still jiggly.',
      'Run a knife around the edge, invert onto plates, count to 10, then remove ramekin.',
      'Serve immediately with ice cream or cream.',
    ],
  },
];

/* ── 2. State ──────────────────────────────────────────────────────── */

let deferredInstallPrompt = null;

/* ── 3. Store — localStorage CRUD ─────────────────────────────────── */

const Store = {
  recipes: [],

  init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RECIPES);
      this.recipes = raw ? JSON.parse(raw) : [];
    } catch {
      this.recipes = [];
    }
    if (this.recipes.length === 0) {
      this.recipes = SAMPLE_RECIPES.map((r) => ({ ...r, id: generateId() }));
      this.save();
    }
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEYS.RECIPES, JSON.stringify(this.recipes));
    } catch (err) {
      console.warn('[RCB] localStorage save failed:', err);
    }
  },

  getAll()    { return this.recipes; },
  getById(id) { return this.recipes.find((r) => r.id === id) || null; },

  add(data) {
    const recipe = {
      id:        generateId(),
      createdAt: Date.now(),
      favorite:  false,
      ...data,
    };
    this.recipes.unshift(recipe);
    this.save();
    return recipe;
  },

  update(id, data) {
    const idx = this.recipes.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    this.recipes[idx] = { ...this.recipes[idx], ...data };
    this.save();
    return this.recipes[idx];
  },

  delete(id) {
    this.recipes = this.recipes.filter((r) => r.id !== id);
    this.save();
  },

  toggleFavorite(id) {
    const r = this.getById(id);
    if (!r) return false;
    r.favorite = !r.favorite;
    this.save();
    return r.favorite;
  },

  search(query, category, favoritesOnly) {
    const q = (query || '').toLowerCase().trim();
    return this.recipes.filter((r) => {
      if (favoritesOnly && !r.favorite) return false;
      if (category && category !== 'all') {
        if (r.category !== category) return false;
      }
      if (!q) return true;
      if (r.title.toLowerCase().includes(q)) return true;
      if (r.category.toLowerCase().includes(q)) return true;
      return r.ingredients.some((i) => i.name.toLowerCase().includes(q));
    });
  },
};

/* ── 4. Router — view switching ────────────────────────────────────── */

const Router = {
  current:         'home',
  currentRecipeId: null,
  editingId:       null,

  showView(view, recipeId) {
    document.querySelectorAll('.view').forEach((v) => v.classList.add('hidden'));
    const el = document.getElementById(`view-${view}`);
    if (el) el.classList.remove('hidden');
    this.current = view;

    const searchWrap = document.getElementById('search-wrap');
    const filterBar  = document.getElementById('filter-bar');
    const btnAdd     = document.getElementById('btn-add-recipe');

    const isHome = view === 'home';
    searchWrap.classList.toggle('hidden', !isHome);
    filterBar.classList.toggle('hidden', !isHome);
    btnAdd.classList.toggle('hidden', view === 'form');

    if (view === 'detail' && recipeId) {
      this.currentRecipeId = recipeId;
      UI.renderDetail(recipeId);
    }
    if (view === 'form') {
      UI.renderForm(this.editingId);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  },

  goHome() {
    Timer.reset();
    this.showView('home');
    UI.renderHome();
  },

  goDetail(id) {
    Timer.reset();
    this.showView('detail', id);
  },

  goAdd() {
    this.editingId = null;
    this.showView('form');
  },

  goEdit(id) {
    this.editingId = id;
    this.showView('form');
  },
};

/* ── 5. Timer ──────────────────────────────────────────────────────── */

const Timer = {
  totalSeconds:     0,
  remainingSeconds: 0,
  interval:         null,
  isRunning:        false,
  RADIUS:           52,
  CIRC:             2 * Math.PI * 52, // ≈ 326.73

  init() {
    const prog = document.getElementById('timer-progress');
    if (prog) {
      prog.setAttribute('stroke-dasharray', this.CIRC.toFixed(2));
      prog.setAttribute('stroke-dashoffset', '0');
    }
  },

  setDuration(minutes) {
    this.reset();
    const mins = Math.max(1, Math.round(Number(minutes) || 1));
    this.totalSeconds     = mins * 60;
    this.remainingSeconds = this.totalSeconds;
    const inputEl = document.getElementById('timer-input');
    if (inputEl) inputEl.value = mins;
    this._render();
  },

  start() {
    if (this.isRunning || this.remainingSeconds <= 0) return;
    this.isRunning = true;
    document.getElementById('btn-timer-start').classList.add('hidden');
    document.getElementById('btn-timer-pause').classList.remove('hidden');
    document.getElementById('timer-done').classList.add('hidden');

    this.interval = setInterval(() => {
      this.remainingSeconds--;
      this._render();
      if (this.remainingSeconds <= 0) this._onDone();
    }, 1000);
  },

  pause() {
    if (!this.isRunning) return;
    clearInterval(this.interval);
    this.interval  = null;
    this.isRunning = false;
    document.getElementById('btn-timer-start').classList.remove('hidden');
    document.getElementById('btn-timer-pause').classList.add('hidden');
  },

  reset() {
    this.pause();
    this.remainingSeconds = this.totalSeconds;
    const doneEl = document.getElementById('timer-done');
    if (doneEl) doneEl.classList.add('hidden');
    this._render();
  },

  _onDone() {
    this.pause();
    this.remainingSeconds = 0;
    this._render();
    const doneEl = document.getElementById('timer-done');
    if (doneEl) doneEl.classList.remove('hidden');
    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
    showToast('⏰ Timer done!');
  },

  _render() {
    const s   = this.remainingSeconds;
    const mm  = String(Math.floor(s / 60)).padStart(2, '0');
    const ss  = String(s % 60).padStart(2, '0');
    const displayEl = document.getElementById('timer-display');
    if (displayEl) displayEl.textContent = `${mm}:${ss}`;

    const fraction = this.totalSeconds > 0
      ? this.remainingSeconds / this.totalSeconds
      : 1;
    const offset = this.CIRC * (1 - fraction);
    const progEl = document.getElementById('timer-progress');
    if (progEl) progEl.setAttribute('stroke-dashoffset', offset.toFixed(2));
  },
};

/* ── 6. ServingAdjuster ────────────────────────────────────────────── */

const ServingAdjuster = {
  originalServings: 1,
  currentServings:  1,
  recipeId:         null,

  attach(recipe) {
    this.recipeId         = recipe.id;
    this.originalServings = recipe.servings;
    this.currentServings  = recipe.servings;
    const inputEl = document.getElementById('input-servings');
    if (inputEl) inputEl.value = recipe.servings;
    this.renderIngredients(recipe.ingredients);
  },

  adjust(delta) {
    const next = this.currentServings + delta;
    if (next < 1 || next > 99) return;
    this.currentServings = next;
    const inputEl = document.getElementById('input-servings');
    if (inputEl) inputEl.value = next;
    const recipe = Store.getById(this.recipeId);
    if (recipe) this.renderIngredients(recipe.ingredients);
  },

  setFromInput(value) {
    const n = parseInt(value, 10);
    if (isNaN(n) || n < 1 || n > 99) return;
    this.currentServings = n;
    const recipe = Store.getById(this.recipeId);
    if (recipe) this.renderIngredients(recipe.ingredients);
  },

  scaleQty(qtyStr, origS, newS) {
    if (!qtyStr || !qtyStr.trim()) return qtyStr;
    const num = parseFloat(qtyStr);
    if (isNaN(num) || origS === 0) return qtyStr;
    const scaled = (num / origS) * newS;
    return String(parseFloat(scaled.toFixed(2)));
  },

  renderIngredients(ingredients) {
    const list = document.getElementById('ingredient-list');
    if (!list) return;
    list.innerHTML = '';
    ingredients.forEach((ing) => {
      const scaledQty = this.scaleQty(ing.qty, this.originalServings, this.currentServings);
      const li = document.createElement('li');
      li.className = 'ingredient-item';
      li.innerHTML =
        `<span class="ing-qty">${escHtml(scaledQty)}</span>` +
        `<span class="ing-unit">${escHtml(ing.unit)}</span>` +
        `<span class="ing-name">${escHtml(ing.name)}</span>`;
      if (this.currentServings !== this.originalServings && ing.qty && parseFloat(ing.qty)) {
        const orig = document.createElement('span');
        orig.className = 'ing-original';
        orig.textContent = `(orig: ${ing.qty})`;
        li.appendChild(orig);
      }
      list.appendChild(li);
    });
  },
};

/* ── 7. UI — render functions ──────────────────────────────────────── */

const UI = {
  searchQuery:   '',
  activeFilter:  'all',
  favoritesOnly: false,

  renderHome() {
    const recipes = Store.search(this.searchQuery, this.activeFilter, this.favoritesOnly);
    const grid    = document.getElementById('recipe-grid');
    const empty   = document.getElementById('empty-state');
    grid.innerHTML = '';

    if (recipes.length === 0) {
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    recipes.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'recipe-card';
      card.dataset.id = r.id;
      card.setAttribute('role', 'listitem');

      const icon = CATEGORY_ICONS[r.category] || '🍽';
      let photoHtml;
      if (r.photoUrl) {
        photoHtml =
          `<img src="${escHtml(r.photoUrl)}" alt="${escHtml(r.title)}" class="card-photo" loading="lazy" ` +
          `onerror="this.classList.add('hidden');this.nextElementSibling.style.display='flex'" />` +
          `<div class="card-photo-fallback" style="display:none">${icon}</div>`;
      } else {
        photoHtml = `<div class="card-photo-fallback">${icon}</div>`;
      }

      card.innerHTML =
        `<div class="card-media">${photoHtml}</div>` +
        `<div class="card-body">` +
          `<span class="category-chip">${escHtml(r.category)}</span>` +
          `<h3 class="card-title">${escHtml(r.title)}</h3>` +
          `<div class="card-meta">` +
            `<span>👥 ${r.servings}</span>` +
            `<span>⏱ ${r.cookTime}m</span>` +
          `</div>` +
        `</div>` +
        `<button class="btn-heart${r.favorite ? ' active' : ''}" ` +
                `data-id="${r.id}" ` +
                `aria-label="${r.favorite ? 'Remove from' : 'Add to'} favorites" ` +
                `aria-pressed="${r.favorite}"` +
        `>${r.favorite ? '❤️' : '🤍'}</button>`;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-heart')) return;
        Router.goDetail(r.id);
      });

      grid.appendChild(card);
    });
  },

  renderDetail(id) {
    const r = Store.getById(id);
    if (!r) { Router.goHome(); return; }

    // Photo
    const photoEl    = document.getElementById('detail-photo');
    const fallbackEl = document.getElementById('detail-photo-fallback');
    const icon       = CATEGORY_ICONS[r.category] || '🍽';

    if (r.photoUrl) {
      photoEl.src = r.photoUrl;
      photoEl.alt = r.title;
      photoEl.classList.remove('hidden');
      fallbackEl.textContent = icon;
      fallbackEl.style.display = 'none';
      photoEl.onerror = () => {
        photoEl.classList.add('hidden');
        fallbackEl.style.display = 'flex';
      };
    } else {
      photoEl.classList.add('hidden');
      fallbackEl.textContent    = icon;
      fallbackEl.style.display  = 'flex';
    }

    // Header fields
    document.getElementById('detail-category').textContent     = r.category;
    document.getElementById('detail-title').textContent        = r.title;
    document.getElementById('detail-servings-meta').textContent = `👥 ${r.servings} servings`;
    document.getElementById('detail-cooktime-meta').textContent = `⏱ ${r.cookTime} min`;

    // Favorite button
    const favBtn = document.getElementById('btn-favorite');
    favBtn.classList.toggle('active', r.favorite);
    favBtn.setAttribute('aria-pressed', r.favorite);
    favBtn.textContent = r.favorite ? '❤️' : '🤍';
    favBtn.setAttribute('aria-label', r.favorite ? 'Remove from favorites' : 'Add to favorites');

    // Serving adjuster + ingredient list
    ServingAdjuster.attach(r);

    // Steps
    const stepsList = document.getElementById('steps-list');
    stepsList.innerHTML = '';
    r.steps.forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      stepsList.appendChild(li);
    });

    // Timer
    Timer.setDuration(r.cookTime);
  },

  renderForm(editingId) {
    const isEdit = !!editingId;
    document.getElementById('form-title').textContent = isEdit ? 'Edit Recipe' : 'New Recipe';
    FormBuilder.reset(isEdit ? Store.getById(editingId) : null);
  },

  renderFilterChips() {
    const bar     = document.getElementById('filter-bar');
    bar.innerHTML = '';

    const filters = [
      { key: 'all',       label: '🍽 All' },
      { key: 'favorites', label: '❤ Favorites' },
      ...CATEGORIES.map((c) => ({ key: c, label: `${CATEGORY_ICONS[c] || ''} ${c}` })),
    ];

    filters.forEach(({ key, label }) => {
      const btn = document.createElement('button');
      btn.className  = `chip${this.activeFilter === key ? ' chip--active' : ''}`;
      btn.dataset.filter = key;
      btn.textContent    = label;
      btn.setAttribute('aria-pressed', this.activeFilter === key);

      btn.addEventListener('click', () => {
        this.activeFilter  = key;
        this.favoritesOnly = key === 'favorites';
        this.renderFilterChips();
        this.renderHome();
      });

      bar.appendChild(btn);
    });
  },
};

/* ── 8. FormBuilder — dynamic rows ────────────────────────────────── */

const FormBuilder = {

  reset(recipe) {
    document.getElementById('recipe-form').reset();
    document.getElementById('ingredients-list-builder').innerHTML = '';
    document.getElementById('steps-list-builder').innerHTML       = '';
    document.getElementById('form-errors').classList.add('hidden');

    if (recipe) {
      document.getElementById('f-title').value    = recipe.title;
      document.getElementById('f-category').value = recipe.category;
      document.getElementById('f-servings').value = recipe.servings;
      document.getElementById('f-cooktime').value = recipe.cookTime;
      document.getElementById('f-photo').value    = recipe.photoUrl || '';
      recipe.ingredients.forEach((i) => this.addIngredientRow(i));
      recipe.steps.forEach((s)       => this.addStepRow(s));
    } else {
      this.addIngredientRow();
      this.addIngredientRow();
      this.addStepRow();
    }
  },

  addIngredientRow(ing) {
    const container = document.getElementById('ingredients-list-builder');
    const row       = document.createElement('div');
    row.className   = 'ingredient-row';
    row.innerHTML =
      `<input type="text" class="input-field f-ing-qty" placeholder="qty" ` +
        `value="${escHtml(ing?.qty || '')}" aria-label="Quantity" />` +
      `<input type="text" class="input-field f-ing-unit" placeholder="unit" ` +
        `value="${escHtml(ing?.unit || '')}" aria-label="Unit" />` +
      `<input type="text" class="input-field f-ing-name" placeholder="ingredient" ` +
        `value="${escHtml(ing?.name || '')}" aria-label="Ingredient name" required />` +
      `<button type="button" class="btn-remove-row" aria-label="Remove ingredient">×</button>`;
    row.querySelector('.btn-remove-row').addEventListener('click', () => row.remove());
    container.appendChild(row);
    return row;
  },

  addStepRow(text) {
    const container = document.getElementById('steps-list-builder');
    const num       = container.children.length + 1;
    const row       = document.createElement('div');
    row.className   = 'step-row';
    row.innerHTML =
      `<span class="step-num-badge">${num}</span>` +
      `<textarea class="input-field f-step" rows="2" ` +
        `placeholder="Describe step ${num}…" aria-label="Step ${num}">${escHtml(text || '')}</textarea>` +
      `<button type="button" class="btn-remove-row" aria-label="Remove step">×</button>`;

    row.querySelector('.btn-remove-row').addEventListener('click', () => {
      row.remove();
      // Renumber badges
      container.querySelectorAll('.step-num-badge').forEach((el, i) => {
        el.textContent = i + 1;
      });
    });
    container.appendChild(row);
    return row;
  },

  collectIngredients() {
    return Array.from(document.querySelectorAll('.ingredient-row')).map((row) => ({
      qty:  row.querySelector('.f-ing-qty').value.trim(),
      unit: row.querySelector('.f-ing-unit').value.trim(),
      name: row.querySelector('.f-ing-name').value.trim(),
    })).filter((i) => i.name);
  },

  collectSteps() {
    return Array.from(document.querySelectorAll('.f-step'))
      .map((ta) => ta.value.trim())
      .filter(Boolean);
  },

  validate() {
    const errEl  = document.getElementById('form-errors');
    const errors = [];

    if (!document.getElementById('f-title').value.trim())
      errors.push('Recipe title is required.');
    if (!document.getElementById('f-category').value)
      errors.push('Category is required.');
    if (this.collectIngredients().length === 0)
      errors.push('Add at least one ingredient.');
    if (this.collectSteps().length === 0)
      errors.push('Add at least one step.');

    if (errors.length) {
      errEl.innerHTML = errors.map((e) => `<p>${escHtml(e)}</p>`).join('');
      errEl.classList.remove('hidden');
      errEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return false;
    }
    errEl.classList.add('hidden');
    return true;
  },

  collect() {
    return {
      title:       document.getElementById('f-title').value.trim(),
      category:    document.getElementById('f-category').value,
      servings:    parseInt(document.getElementById('f-servings').value, 10) || 2,
      cookTime:    parseInt(document.getElementById('f-cooktime').value, 10) || 30,
      photoUrl:    document.getElementById('f-photo').value.trim(),
      ingredients: this.collectIngredients(),
      steps:       this.collectSteps(),
    };
  },
};

/* ── 9. Helpers ────────────────────────────────────────────────────── */

function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let _toastTimer = null;

function showToast(msg, duration) {
  const dur  = duration || 2800;
  const prev = document.querySelector('.toast');
  if (prev) prev.remove();
  clearTimeout(_toastTimer);

  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  document.body.appendChild(el);

  _toastTimer = setTimeout(() => {
    el.classList.add('toast-out');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }, dur);
}

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `rcb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/* ── 10. Service Worker Registration ────────────────────────────────── */

async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      console.log('[RCB] SW registered:', reg.scope);
    } catch (err) {
      console.warn('[RCB] SW registration failed:', err);
    }
  }
}

/* ── 11. Event Listener Binding ────────────────────────────────────── */

function bindListeners() {

  /* ── Search (debounced 250ms) ─────────────── */
  let searchTimer = null;
  document.getElementById('search-input').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      UI.searchQuery = e.target.value;
      UI.renderHome();
    }, 250);
  });

  /* ── Add recipe (header btn + empty state btn) ── */
  document.getElementById('btn-add-recipe').addEventListener('click', () => Router.goAdd());
  document.getElementById('btn-empty-add').addEventListener('click', () => Router.goAdd());

  /* ── Back buttons ────────────────────────── */
  document.getElementById('btn-back').addEventListener('click', () => Router.goHome());
  document.getElementById('btn-form-cancel').addEventListener('click', () => {
    if (Router.editingId) Router.goDetail(Router.editingId);
    else Router.goHome();
  });

  /* ── Favorite toggle (detail view) ──────── */
  document.getElementById('btn-favorite').addEventListener('click', () => {
    const id    = Router.currentRecipeId;
    const isFav = Store.toggleFavorite(id);
    const btn   = document.getElementById('btn-favorite');
    btn.classList.toggle('active', isFav);
    btn.setAttribute('aria-pressed', isFav);
    btn.textContent = isFav ? '❤️' : '🤍';
    btn.setAttribute('aria-label', isFav ? 'Remove from favorites' : 'Add to favorites');
  });

  /* ── Edit / Delete (detail view) ────────── */
  document.getElementById('btn-edit-recipe').addEventListener('click', () => {
    Router.goEdit(Router.currentRecipeId);
  });

  document.getElementById('btn-delete-recipe').addEventListener('click', () => {
    document.getElementById('modal-delete').classList.remove('hidden');
  });

  document.getElementById('btn-confirm-delete').addEventListener('click', () => {
    Store.delete(Router.currentRecipeId);
    document.getElementById('modal-delete').classList.add('hidden');
    showToast('Recipe deleted.');
    Router.goHome();
  });

  document.getElementById('btn-cancel-delete').addEventListener('click', () => {
    document.getElementById('modal-delete').classList.add('hidden');
  });

  /* ── Modal: close on backdrop click / Escape ─ */
  document.getElementById('modal-delete').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      document.getElementById('modal-delete').classList.add('hidden');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('modal-delete').classList.add('hidden');
    }
  });

  /* ── Serving Adjuster ────────────────────── */
  document.getElementById('btn-servings-dec').addEventListener('click', () => {
    ServingAdjuster.adjust(-1);
  });
  document.getElementById('btn-servings-inc').addEventListener('click', () => {
    ServingAdjuster.adjust(+1);
  });
  document.getElementById('input-servings').addEventListener('change', (e) => {
    ServingAdjuster.setFromInput(e.target.value);
  });

  /* ── Timer ───────────────────────────────── */
  document.getElementById('btn-timer-start').addEventListener('click', () => Timer.start());
  document.getElementById('btn-timer-pause').addEventListener('click', () => Timer.pause());
  document.getElementById('btn-timer-reset').addEventListener('click', () => Timer.reset());
  document.getElementById('timer-input').addEventListener('change', (e) => {
    Timer.setDuration(parseInt(e.target.value, 10) || 1);
  });

  /* ── Form: add ingredient / step rows ──── */
  document.getElementById('btn-add-ingredient').addEventListener('click', () => {
    FormBuilder.addIngredientRow();
  });
  document.getElementById('btn-add-step').addEventListener('click', () => {
    FormBuilder.addStepRow();
  });

  /* ── Form submit ──────────────────────── */
  document.getElementById('recipe-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!FormBuilder.validate()) return;
    const data = FormBuilder.collect();
    if (Router.editingId) {
      Store.update(Router.editingId, data);
      showToast('Recipe updated! ✅');
      Router.goDetail(Router.editingId);
      Router.editingId = null;
    } else {
      const recipe = Store.add(data);
      showToast('Recipe saved! 🍽');
      Router.goDetail(recipe.id);
    }
    UI.renderHome();
  });

  /* ── Card grid: heart toggle (event delegation) ── */
  document.getElementById('recipe-grid').addEventListener('click', (e) => {
    const heartBtn = e.target.closest('.btn-heart');
    if (!heartBtn) return;
    e.stopPropagation();
    const id    = heartBtn.dataset.id;
    const isFav = Store.toggleFavorite(id);
    heartBtn.classList.toggle('active', isFav);
    heartBtn.setAttribute('aria-pressed', isFav);
    heartBtn.textContent = isFav ? '❤️' : '🤍';
    heartBtn.setAttribute('aria-label', `${isFav ? 'Remove from' : 'Add to'} favorites`);
  });

  /* ── Install prompt ──────────────────────── */
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.getElementById('install-banner').classList.remove('hidden');
  });

  document.getElementById('btn-install').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    console.log('[RCB] Install outcome:', outcome);
    deferredInstallPrompt = null;
    document.getElementById('install-banner').classList.add('hidden');
  });

  document.getElementById('btn-dismiss-install').addEventListener('click', () => {
    document.getElementById('install-banner').classList.add('hidden');
  });

  window.addEventListener('appinstalled', () => {
    document.getElementById('install-banner').classList.add('hidden');
    deferredInstallPrompt = null;
    showToast('App installed! 🎉');
  });

  /* ── URL shortcut: ?action=add ─────────── */
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'add') {
    Router.goAdd();
  }
}

/* ── 12. App Init ──────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  registerServiceWorker();
  Store.init();
  Timer.init();
  UI.renderFilterChips();
  UI.renderHome();
  Router.showView('home');
  bindListeners();
});

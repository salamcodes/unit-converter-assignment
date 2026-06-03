
const CATEGORIES = {

  length: {
    label: 'Length Converter',
    subtitle: 'Convert between metric and imperial length units',
    
    units: [
      { key: 'mm',  label: 'Millimeters (mm)',  factor: 0.001         },
      { key: 'cm',  label: 'Centimeters (cm)',  factor: 0.01          },
      { key: 'm',   label: 'Meters (m)',         factor: 1             }, 
      { key: 'km',  label: 'Kilometers (km)',    factor: 1000          },
      { key: 'in',  label: 'Inches (in)',         factor: 0.0254        },
      { key: 'ft',  label: 'Feet (ft)',           factor: 0.3048        },
      { key: 'yd',  label: 'Yards (yd)',          factor: 0.9144        },
      { key: 'mi',  label: 'Miles (mi)',           factor: 1609.344      },
    ],
    defaultFrom: 'm',
    defaultTo:   'ft',
    type: 'factor',
  },

  mass: {
    label: 'Mass / Weight Converter',
    subtitle: 'Convert between metric and imperial mass units',
    
    units: [
      { key: 'mg',  label: 'Milligrams (mg)',    factor: 0.001  },
      { key: 'g',   label: 'Grams (g)',           factor: 1      }, // base
      { key: 'kg',  label: 'Kilograms (kg)',      factor: 1000   },
      { key: 'lb',  label: 'Pounds (lb)',          factor: 453.592},
      { key: 'oz',  label: 'Ounces (oz)',          factor: 28.3495},
    ],
    defaultFrom: 'kg',
    defaultTo:   'lb',
    type: 'factor',
  },

  temperature: {
    label: 'Temperature Converter',
    subtitle: 'Convert between Celsius, Fahrenheit, and Kelvin',
   
    units: [
      { key: 'C', label: 'Celsius (°C)'    },
      { key: 'F', label: 'Fahrenheit (°F)' },
      { key: 'K', label: 'Kelvin (K)'      },
    ],
    defaultFrom: 'C',
    defaultTo:   'F',
    type: 'temperature',

    /* Forward conversion functions: fromUnit → toCelsius (normalise to C) */
    toCelsius: {
      C: (v) => v,
      F: (v) => (v - 32) * (5 / 9),
      K: (v) => v - 273.15,
    },

    /* Celsius → target unit */
    fromCelsius: {
      C: (v) => v,
      F: (v) => v * (9 / 5) + 32,
      K: (v) => v + 273.15,
    },
  },

  digital: {
    label: 'Digital Storage Converter',
    subtitle: 'Convert between bits, bytes, and larger storage units',
  
    units: [
      { key: 'bit', label: 'Bits (bit)',           factor: 1            }, 
      { key: 'B',   label: 'Bytes (B)',             factor: 8            },
      { key: 'KB',  label: 'Kilobytes (KB)',        factor: 8_000        },
      { key: 'MB',  label: 'Megabytes (MB)',        factor: 8_000_000    },
      { key: 'GB',  label: 'Gigabytes (GB)',        factor: 8_000_000_000},
      { key: 'TB',  label: 'Terabytes (TB)',        factor: 8_000_000_000_000},
    ],
    defaultFrom: 'GB',
    defaultTo:   'MB',
    type: 'factor',
  },
};


  //  2. STATE

const state = {
  activeCategory: 'length',
  lastEdited: 'from',   
};

/* ============================================================
   3. DOM REFERENCES
   ============================================================ */
const dom = {
  title:       document.getElementById('converter-title'),
  subtitle:    document.getElementById('converter-subtitle'),
  inputFrom:   document.getElementById('input-from'),
  inputTo:     document.getElementById('input-to'),
  selectFrom:  document.getElementById('unit-from'),
  selectTo:    document.getElementById('unit-to'),
  formulaText: document.getElementById('formula-text'),
  swapBtn:     document.getElementById('swap-btn'),
  categoryBtns: document.querySelectorAll('.category-btn'),
};


  //  4. CORE CONVERSION LOGIC


/**

 * @param {string} categoryKey  - e.g. 'length'
 * @param {number} value        - numeric input
 * @param {string} fromKey      - unit key of source
 * @param {string} toKey        - unit key of target
 * @returns {number}
 */
function convert(categoryKey, value, fromKey, toKey) {
  const category = CATEGORIES[categoryKey];

  if (fromKey === toKey) return value;

  if (category.type === 'temperature') {
   
    const inCelsius = category.toCelsius[fromKey](value);
    /* Step 2: convert from Celsius to target */
    return category.fromCelsius[toKey](inCelsius);
  }

 
  const fromUnit = category.units.find((u) => u.key === fromKey);
  const toUnit   = category.units.find((u) => u.key === toKey);
  const valueInBase = value * fromUnit.factor;
  return valueInBase / toUnit.factor;
}

/**

 * @param {number} num
 * @returns {string}
 */
function formatResult(num) {
  if (num === null || num === undefined || isNaN(num)) return '';
  if (!isFinite(num)) return '∞';
  if (num === 0) return '0';

  const abs = Math.abs(num);

  if (abs >= 1e15 || (abs < 1e-9 && abs > 0)) {
  
    return num.toExponential(6);
  }

 
  const rounded = parseFloat(num.toPrecision(12));

 
  return rounded.toString();
}


  //  5. FORMULA DISPLAY
  


function updateFormula() {
  const category  = CATEGORIES[state.activeCategory];
  const fromKey   = dom.selectFrom.value;
  const toKey     = dom.selectTo.value;

  const fromLabel = category.units.find((u) => u.key === fromKey)?.label ?? fromKey;
  const toLabel   = category.units.find((u) => u.key === toKey)?.label ?? toKey;

  if (fromKey === toKey) {
    dom.formulaText.textContent = 'Same unit selected — no conversion needed.';
    return;
  }

  if (category.type === 'temperature') {
   
    const formulaMap = {
      'C-F': 'F = (C × 9/5) + 32',
      'F-C': 'C = (F − 32) × 5/9',
      'C-K': 'K = C + 273.15',
      'K-C': 'C = K − 273.15',
      'F-K': 'K = (F − 32) × 5/9 + 273.15',
      'K-F': 'F = (K − 273.15) × 9/5 + 32',
    };
    const key = `${fromKey}-${toKey}`;
    dom.formulaText.textContent = formulaMap[key] ?? `${fromLabel} → ${toLabel}`;
    return;
  }

  
  const result = convert(state.activeCategory, 1, fromKey, toKey);
  const formatted = formatResult(result);

 
  const fromShort = fromLabel.replace(/.*\((.+)\)/, '$1');
  const toShort   = toLabel.replace(/.*\((.+)\)/, '$1');

  dom.formulaText.textContent = `1 ${fromShort} = ${formatted} ${toShort}`;
}


  //  6. POPULATE UNIT DROPDOWNS



function populateSelects() {
  const category = CATEGORIES[state.activeCategory];

  /* Clear existing options */
  dom.selectFrom.innerHTML = '';
  dom.selectTo.innerHTML   = '';

  category.units.forEach((unit) => {
    const optFrom = new Option(unit.label, unit.key);
    const optTo   = new Option(unit.label, unit.key);
    dom.selectFrom.appendChild(optFrom);
    dom.selectTo.appendChild(optTo);
  });

  /* Set default selections */
  dom.selectFrom.value = category.defaultFrom;
  dom.selectTo.value   = category.defaultTo;
}


  //  7. UI UPDATES

function updateHeader() {
  const category = CATEGORIES[state.activeCategory];
  dom.title.textContent    = category.label;
  dom.subtitle.textContent = category.subtitle;
}


function runConversionFrom() {
  const raw = dom.inputFrom.value.trim();
  if (raw === '' || raw === '-') {
    dom.inputTo.value = '';
    updateFormula();
    return;
  }
  const value = parseFloat(raw);
  if (isNaN(value)) {
    dom.inputTo.value = '';
    return;
  }
  const result = convert(
    state.activeCategory,
    value,
    dom.selectFrom.value,
    dom.selectTo.value
  );
  dom.inputTo.value = formatResult(result);
  updateFormula();
}


function runConversionTo() {
  const raw = dom.inputTo.value.trim();
  if (raw === '' || raw === '-') {
    dom.inputFrom.value = '';
    updateFormula();
    return;
  }
  const value = parseFloat(raw);
  if (isNaN(value)) {
    dom.inputFrom.value = '';
    return;
  }
  const result = convert(
    state.activeCategory,
    value,
    dom.selectTo.value,
    dom.selectFrom.value
  );
  dom.inputFrom.value = formatResult(result);
  updateFormula();
}


  //  8. CATEGORY SWITCH
  

/**
 * @param {string} categoryKey
 */
function switchCategory(categoryKey) {
  state.activeCategory = categoryKey;

  /* Update nav button styles */
  dom.categoryBtns.forEach((btn) => {
    const isActive = btn.dataset.category === categoryKey;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive.toString());
  });

  updateHeader();
  populateSelects();


  dom.inputFrom.value = '';
  dom.inputTo.value   = '';

  updateFormula();
}

  //  9. SWAP UNITS
  


function swapUnits() {
  const tempUnit  = dom.selectFrom.value;
  const tempValue = dom.inputFrom.value;

  dom.selectFrom.value = dom.selectTo.value;
  dom.selectTo.value   = tempUnit;

 
  if (dom.inputFrom.value.trim() !== '') {
    runConversionFrom();
  } else if (dom.inputTo.value.trim() !== '') {
    runConversionTo();
  }

  updateFormula();
}

  //  10. EVENT LISTENERS


dom.categoryBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchCategory(btn.dataset.category));
});

dom.inputFrom.addEventListener('input', () => {
  state.lastEdited = 'from';
  runConversionFrom();
});

dom.inputTo.addEventListener('input', () => {
  state.lastEdited = 'to';
  runConversionTo();
});


dom.selectFrom.addEventListener('change', () => {
  if (state.lastEdited === 'to') {
    runConversionTo();
  } else {
    runConversionFrom();
  }
  updateFormula();
});

dom.selectTo.addEventListener('change', () => {
  if (state.lastEdited === 'to') {
    runConversionTo();
  } else {
    runConversionFrom();
  }
  updateFormula();
});

/* Swap button */
dom.swapBtn.addEventListener('click', swapUnits);

  //  11. INITIALISE

(function init() {
  switchCategory('length');
})();

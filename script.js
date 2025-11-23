/* Kalkulator logic tanpa eval(), dengan precedence. */
(function(){
  const exprEl = document.getElementById('expression');
  const outEl = document.getElementById('output');
  const historyList = document.getElementById('historyList');
  const memValEl = document.getElementById('memVal');

  let tokens = [];
  let current = '';
  let lastResult = null;
  let memory = 0;
  let history = [];

  const operators = { '+':1, '−':1, '-':1, '×':2, '*':2, '÷':2, '/':2 };
  const isOp = t => Object.keys(operators).includes(t);

  function updateDisplay(){
    exprEl.textContent = (tokens.join(' ') + (current ? ' ' + current : '')).trim();
    if (current !== '') {
      outEl.textContent = formatNumber(current);
    } else if (lastResult !== null) {
      outEl.textContent = formatNumber(String(lastResult));
    } else {
      outEl.textContent = '0';
    }
  }

  function formatNumber(s){
    if (s === 'Error') return 'Error';
    let n = Number(s);
    if (!isFinite(n)) return 'Error';
    if (Number.isInteger(n)) return n.toString();
    return parseFloat(n.toFixed(10)).toString();
  }

  function pushNumberToTokens(){
    if (current === '') return;
    tokens.push(current);
    current = '';
  }

  function clearAll(){
    tokens = [];
    current = '';
    lastResult = null;
    updateDisplay();
  }

  function clearEntry(){
    current = '';
    updateDisplay();
  }

  function backspace(){
    if (current.length > 0){
      current = current.slice(0,-1);
    } else if (tokens.length > 0){
      current = tokens.pop() || '';
      if (isOp(current)) {
        current = tokens.pop() || '';
      }
    }
    updateDisplay();
  }

  function addDigit(d){
    if (d === '0' && current === '0') return;
    if (current === '0' && d !== '.') current = d;
    else current += d;
    updateDisplay();
  }

  function addDot(){
    if (current.includes('.')) return;
    if (current === '') current = '0.';
    else current += '.';
    updateDisplay();
  }

  function addOperator(op){
    if (op === '-') op = '−';
    if (current === '' && tokens.length === 0 && op === '−') {
      current = '-';
      updateDisplay();
      return;
    }
    if (current === '-') return;

    if (current !== '') {
      tokens.push(current);
      current = '';
    }

    if (tokens.length === 0 && (op === '+' || op === '×' || op === '÷')) return;

    if (isOp(tokens[tokens.length -1])) {
      tokens[tokens.length -1] = op;
    } else {
      tokens.push(op);
    }
    updateDisplay();
  }

  function evaluateTokens(rawTokens){
    if (rawTokens.length === 0) return 0;
    const t1 = [];
    let i=0;
    while (i < rawTokens.length){
      let tok = rawTokens[i];
      if (tok === '×' || tok === '*' || tok === '÷' || tok === '/'){
        let prev = t1.pop();
        let next = rawTokens[++i];
        let a = Number(prev);
        let b = Number(next);
        if (!isFinite(a) || !isFinite(b)) return NaN;
        if (tok === '×' || tok === '*') t1.push(String(a * b));
        else {
          if (b === 0) return Infinity;
          t1.push(String(a / b));
        }
        i++;
        continue;
      } else {
        t1.push(tok);
        i++;
      }
    }

    let result = Number(t1[0]);
    if (!isFinite(result)) return NaN;
    i = 1;
    while (i < t1.length){
      let op = t1[i++];
      let num = Number(t1[i++]);
      if (!isFinite(num)) return NaN;
      if (op === '+' ) result = result + num;
      else if (op === '−' || op === '-') result = result - num;
      else return NaN;
    }
    return result;
  }

  function compute(){
    if (current === '-') {
      current = '';
      updateDisplay();
      return;
    }
    pushNumberToTokens();
    if (tokens.length === 0) return;

    if (isOp(tokens[tokens.length -1])) tokens.pop();

    const res = evaluateTokens(tokens);
    if (res === Infinity) {
      lastResult = null;
      outEl.textContent = 'Error (division by zero)';
      tokens = [];
      current = '';
      return;
    }
    if (!isFinite(res)){
      lastResult = null;
      outEl.textContent = 'Error';
      tokens = [];
      current = '';
      return;
    }

    lastResult = res;
    const expr = tokens.join(' ');
    addHistory(expr, res);

    current = String(res);
    tokens = [];
    updateDisplay();
  }

  function addHistory(expr, result){
    if (!expr) return;
    history.unshift({expr, result});
    if (history.length > 5) history.pop();
    renderHistory();
  }

  function renderHistory(){
    historyList.innerHTML = '';
    if (history.length === 0){
      historyList.innerHTML = '<div class="small">Belum ada riwayat</div>';
      return;
    }
    history.forEach((h)=>{
      const div = document.createElement('div');
      div.className = 'hist-item';
      div.tabIndex = 0;
      div.title = 'Klik untuk gunakan hasil';
      div.innerHTML = `<div class="small">${h.expr}</div><div>${formatNumber(String(h.result))}</div>`;
      div.addEventListener('click', () => {
        current = String(h.result);
        updateDisplay();
      });
      historyList.appendChild(div);
    });
  }

  function memPlus(){
    const val = Number(current !== '' ? current : (lastResult !== null ? lastResult : 0));
    if (!isFinite(val)) return;
    memory += val;
    memValEl.textContent = formatNumber(String(memory));
  }
  function memMinus(){
    const val = Number(current !== '' ? current : (lastResult !== null ? lastResult : 0));
    if (!isFinite(val)) return;
    memory -= val;
    memValEl.textContent = formatNumber(String(memory));
  }
  function memRecall(){
    current = String(memory);
    updateDisplay();
  }
  function memClear(){
    memory = 0;
    memValEl.textContent = formatNumber(String(memory));
  }

  // Button bindings
  document.querySelectorAll('[data-num]').forEach(b=>{
    b.addEventListener('click', ()=> addDigit(b.dataset.num));
  });
  document.querySelectorAll('.op').forEach(b=>{
    b.addEventListener('click', ()=> addOperator(b.dataset.op));
  });
  document.getElementById('dot').addEventListener('click', addDot);
  document.getElementById('clearAll').addEventListener('click', clearAll);
  document.getElementById('clearEntry').addEventListener('click', clearEntry);
  document.getElementById('equals').addEventListener('click', compute);
  document.getElementById('backspace').addEventListener('click', backspace);

  document.getElementById('mPlus').addEventListener('click', memPlus);
  document.getElementById('mMinus').addEventListener('click', memMinus);
  document.getElementById('mRec').addEventListener('click', memRecall);
  document.getElementById('mClear').addEventListener('click', memClear);

  // Keyboard
  window.addEventListener('keydown', (e)=>{
    if (e.ctrlKey || e.metaKey) return;
    const k = e.key;

    if (k >= '0' && k <= '9') {
      e.preventDefault();
      addDigit(k);
    } else if (k === '.' || k === ',') {
      e.preventDefault();
      addDot();
    } else if (k === '+' ) { e.preventDefault(); addOperator('+'); }
    else if (k === '-' ) { e.preventDefault(); addOperator('−'); }
    else if (k === '*' ) { e.preventDefault(); addOperator('×'); }
    else if (k === '/' ) { e.preventDefault(); addOperator('÷'); }
    else if (k === 'Enter' || k === '=') {
      e.preventDefault();
      compute();
    } else if (k === 'Backspace') {
      e.preventDefault();
      backspace();
    } else if (k === 'Escape') {
      e.preventDefault();
      clearAll();
    } else if (k === 'Delete') {
      e.preventDefault();
      clearEntry();
    }
  });

  updateDisplay();
  renderHistory();
})();

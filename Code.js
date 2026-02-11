const output = document.getElementById('output');
const input = document.getElementById('input');
const runBtn = document.getElementById('runBtn');

const variables = {};

function appendOutput(text, className = '') {
  const line = document.createElement('div');
  if (className) line.classList.add(className);
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function evaluateExpression(val) {
  if (val in variables) return variables[val];
  const n = parseInt(val, 10);
  return isNaN(n) ? val : n;
}

function processCommand(line) {
  if (!line.trim()) return;

  // Support multi-line: execute line by line
  const lines = line.trim().split('\n');
  for (const singleLine of lines) {
    processSingleCommand(singleLine.trim());
  }
}

function processSingleCommand(line) {
  if (!line) return;

  appendOutput('x+ > ' + line, 'command');

  let ifMatch = line.match(/^if\s+(\w+)\s*==\s*(\S+)\s*then\s+(.+)$/i);
  if (ifMatch) {
    const varName = ifMatch[1];
    const cmpVal = evaluateExpression(ifMatch[2]);
    const cmd = ifMatch[3];
    if (variables[varName] == cmpVal) {
      processSingleCommand(cmd);
    } else {
      appendOutput(`Condition false, skipping '${cmd}'`);
    }
    return;
  }

  let loopMatch = line.match(/^loop\s+(\d+)\s+(.+)$/i);
  if (loopMatch) {
    const n = parseInt(loopMatch[1], 10);
    if (isNaN(n) || n <= 0) {
      appendOutput('Use: loop <positive_number> <command>');
      return;
    }
    for (let i = 0; i < n; i++) {
      processSingleCommand(loopMatch[2]);
    }
    return;
  }

  const tokens = line.split(' ');
  const cmd = tokens[0].toLowerCase();

  switch(cmd) {
    case 'say': {
      const msg = line.slice(4);
      appendOutput(msg);
      break;
    }
    case 'add': {
      if (tokens.length >= 3) {
        const a = parseInt(tokens[1], 10);
        const b = parseInt(tokens[2], 10);
        if (!isNaN(a) && !isNaN(b)) {
          appendOutput(String(a + b));
        } else {
          appendOutput('Use: add <num1> <num2>');
        }
      } else {
        appendOutput('Use: add <num1> <num2>');
      }
      break;
    }
    case 'repeat': {
      if (tokens.length >= 3) {
        const n = parseInt(tokens[1], 10);
        if (!isNaN(n) && n > 0) {
          const msg = tokens.slice(2).join(' ');
          for (let i = 0; i < n; i++) {
            appendOutput(msg);
          }
        } else {
          appendOutput('Use: repeat <count> <message>');
        }
      } else {
        appendOutput('Use: repeat <count> <message>');
      }
      break;
    }
    case 'let': {
      if (tokens.length >= 3) {
        const varName = tokens[1];
        const valueRaw = tokens.slice(2).join(' ');
        const valueNum = parseInt(valueRaw, 10);
        variables[varName] = isNaN(valueNum) ? valueRaw : valueNum;
        appendOutput(`Variable '${varName}' = '${variables[varName]}'`);
      } else {
        appendOutput('Use: let <variable> <value>');
      }
      break;
    }
    case 'print': {
      if (tokens.length === 2) {
        const varName = tokens[1];
        if (varName in variables) {
          appendOutput(variables[varName]);
        } else {
          appendOutput(`Variable '${varName}' not found.`);
        }
      } else {
        appendOutput('Use: print <variable>');
      }
      break;
    }
    case 'clear': {
      output.innerHTML = '';
      break;
    }
    case 'help': {
      appendOutput('X+ Language Commands:');
      appendOutput(' - say <text>           : print any text');
      appendOutput(' - add <num1> <num2>    : add two numbers');
      appendOutput(' - repeat <n> <text>    : print text n times');
      appendOutput(' - let <var> <value>    : create/set a variable');
      appendOutput(' - print <var>          : show variable value');
      appendOutput(' - if <var> == <val> then <cmd> : run cmd if var equals val');
      appendOutput(' - loop <n> <cmd>       : run cmd n times');
      appendOutput(' - clear                : clear the screen');
      appendOutput(' - help                 : show this help');
      appendOutput(' - end                  : exit terminal');
      break;
    }
    case 'end': {
      appendOutput('Goodbye!');
      input.disabled = true;
      runBtn.disabled = true;
      break;
    }
    default: {
      appendOutput("Unknown command. Type 'help' for a list.");
    }
  }
}

runBtn.addEventListener('click', () => {
  if (!input.disabled) {
    processCommand(input.value);
    input.value = '';
  }
});

// Run command on Ctrl+Enter in textarea
input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    runBtn.click();
  }
});

// Initial welcome message
appendOutput('Welcome to the enhanced X+ language terminal!');
appendOutput('Type "help" to see commands.\n');

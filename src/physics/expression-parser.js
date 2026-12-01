const COORDINATES = new Set(["x", "y", "z", "t"]);
const CONSTANTS = new Map([
  ["pi", Math.PI],
  ["e", Math.E],
]);
const FUNCTIONS = new Map([
  ["sin", { min: 1, max: 1, evaluate: Math.sin }],
  ["cos", { min: 1, max: 1, evaluate: Math.cos }],
  ["tan", { min: 1, max: 1, evaluate: Math.tan }],
  ["exp", { min: 1, max: 1, evaluate: Math.exp }],
  ["log", { min: 1, max: 1, evaluate: Math.log }],
  ["sqrt", { min: 1, max: 1, evaluate: Math.sqrt }],
  ["abs", { min: 1, max: 1, evaluate: Math.abs }],
  ["tanh", { min: 1, max: 1, evaluate: Math.tanh }],
  ["min", { min: 2, max: 8, evaluate: Math.min }],
  ["max", { min: 2, max: 8, evaluate: Math.max }],
]);
const MAX_SOURCE_LENGTH = 512;
const MAX_TOKENS = 256;
const MAX_NODES = 256;
const MAX_DEPTH = 32;

function isDigit(character) {
  return character >= "0" && character <= "9";
}

function isIdentifierStart(character) {
  return (character >= "a" && character <= "z")
    || (character >= "A" && character <= "Z")
    || character === "_";
}

function isIdentifierPart(character) {
  return isIdentifierStart(character) || isDigit(character);
}

function tokenize(source) {
  if (typeof source !== "string" || source.length === 0) {
    throw new SyntaxError("Enter a mathematical expression.");
  }
  if (source.length > MAX_SOURCE_LENGTH) {
    throw new RangeError(`Expression must be ${MAX_SOURCE_LENGTH} characters or fewer.`);
  }

  const tokens = [];
  let index = 0;
  while (index < source.length) {
    const character = source[index];
    if (/\s/.test(character)) {
      index += 1;
      continue;
    }

    const position = index;
    if (isDigit(character) || (character === "." && isDigit(source[index + 1] ?? ""))) {
      let hasDigit = false;
      while (isDigit(source[index] ?? "")) {
        hasDigit = true;
        index += 1;
      }
      if (source[index] === ".") {
        index += 1;
        while (isDigit(source[index] ?? "")) {
          hasDigit = true;
          index += 1;
        }
      }
      if (source[index] === "e" || source[index] === "E") {
        const exponentStart = index;
        index += 1;
        if (source[index] === "+" || source[index] === "-") index += 1;
        const digitsStart = index;
        while (isDigit(source[index] ?? "")) index += 1;
        if (digitsStart === index) {
          throw new SyntaxError(`Malformed exponent at character ${exponentStart + 1}.`);
        }
      }
      const value = Number(source.slice(position, index));
      if (!hasDigit || !Number.isFinite(value)) {
        throw new SyntaxError(`Invalid number at character ${position + 1}.`);
      }
      tokens.push({ type: "number", value, position });
    } else if (isIdentifierStart(character)) {
      index += 1;
      while (isIdentifierPart(source[index] ?? "")) index += 1;
      tokens.push({
        type: "identifier",
        value: source.slice(position, index),
        position,
      });
    } else if ("+-*/^(),".includes(character)) {
      index += 1;
      tokens.push({ type: character, value: character, position });
    } else {
      throw new SyntaxError(`Unsupported character "${character}" at character ${position + 1}.`);
    }

    if (tokens.length > MAX_TOKENS) {
      throw new RangeError(`Expression must contain ${MAX_TOKENS} tokens or fewer.`);
    }
  }
  tokens.push({ type: "eof", value: "", position: source.length });
  return tokens;
}

class ExpressionParser {
  constructor(tokens, parameters) {
    this.tokens = tokens;
    this.parameters = parameters;
    this.index = 0;
    this.nodeCount = 0;
  }

  current() {
    return this.tokens[this.index];
  }

  consume(type) {
    if (this.current().type !== type) return null;
    return this.tokens[this.index++];
  }

  expect(type, description) {
    const token = this.consume(type);
    if (!token) {
      throw new SyntaxError(`Expected ${description} at character ${this.current().position + 1}.`);
    }
    return token;
  }

  node(value) {
    this.nodeCount += 1;
    if (this.nodeCount > MAX_NODES) {
      throw new RangeError(`Expression must contain ${MAX_NODES} operations or fewer.`);
    }
    return value;
  }

  parse() {
    const expression = this.additive(0);
    if (this.current().type !== "eof") {
      throw new SyntaxError(`Unexpected "${this.current().value}" at character ${this.current().position + 1}.`);
    }
    return expression;
  }

  additive(depth) {
    let left = this.multiplicative(depth);
    while (this.current().type === "+" || this.current().type === "-") {
      const operator = this.tokens[this.index++].type;
      left = this.node({
        type: "binary",
        operator,
        left,
        right: this.multiplicative(depth),
      });
    }
    return left;
  }

  multiplicative(depth) {
    let left = this.unary(depth);
    while (this.current().type === "*" || this.current().type === "/") {
      const operator = this.tokens[this.index++].type;
      left = this.node({
        type: "binary",
        operator,
        left,
        right: this.unary(depth),
      });
    }
    return left;
  }

  unary(depth) {
    if (depth > MAX_DEPTH) {
      throw new RangeError(`Expression nesting must be ${MAX_DEPTH} levels or fewer.`);
    }
    const operator = this.consume("+") || this.consume("-");
    if (operator) {
      return this.node({
        type: "unary",
        operator: operator.type,
        value: this.unary(depth + 1),
      });
    }
    return this.power(depth);
  }

  power(depth) {
    const left = this.primary(depth);
    if (!this.consume("^")) return left;
    return this.node({
      type: "binary",
      operator: "^",
      left,
      right: this.unary(depth + 1),
    });
  }

  primary(depth) {
    if (depth > MAX_DEPTH) {
      throw new RangeError(`Expression nesting must be ${MAX_DEPTH} levels or fewer.`);
    }
    const number = this.consume("number");
    if (number) return this.node({ type: "number", value: number.value });

    const identifier = this.consume("identifier");
    if (identifier) {
      if (this.consume("(")) return this.functionCall(identifier, depth + 1);
      const name = identifier.value;
      if (COORDINATES.has(name) || CONSTANTS.has(name) || this.parameters.has(name)) {
        return this.node({ type: "identifier", name });
      }
      throw new SyntaxError(`Unsupported symbol "${name}" at character ${identifier.position + 1}.`);
    }

    if (this.consume("(")) {
      const expression = this.additive(depth + 1);
      this.expect(")", "closing parenthesis");
      return expression;
    }
    throw new SyntaxError(`Expected a number, symbol, or parenthesized expression at character ${this.current().position + 1}.`);
  }

  functionCall(identifier, depth) {
    const definition = FUNCTIONS.get(identifier.value);
    if (!definition) {
      throw new SyntaxError(`Unsupported function "${identifier.value}" at character ${identifier.position + 1}.`);
    }
    const args = [];
    if (this.current().type !== ")") {
      args.push(this.additive(depth));
      while (this.consume(",")) args.push(this.additive(depth));
    }
    this.expect(")", "closing parenthesis");
    if (args.length < definition.min || args.length > definition.max) {
      const expected = definition.min === definition.max
        ? `${definition.min}`
        : `${definition.min} to ${definition.max}`;
      throw new SyntaxError(`${identifier.value} expects ${expected} argument(s).`);
    }
    return this.node({ type: "call", name: identifier.value, args });
  }
}

function finiteResult(value, position) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Expression produced a non-finite value near character ${position + 1}.`);
  }
  return value;
}

function evaluateNode(node, scope) {
  if (node.type === "number") return node.value;
  if (node.type === "identifier") {
    if (CONSTANTS.has(node.name)) return CONSTANTS.get(node.name);
    if (COORDINATES.has(node.name) && !Object.hasOwn(scope, node.name)) return 0;
    if (!Object.hasOwn(scope, node.name)) {
      throw new RangeError(`No value was provided for parameter "${node.name}".`);
    }
    const value = scope[node.name];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new RangeError(`Value for "${node.name}" must be a finite number.`);
    }
    return value;
  }
  if (node.type === "unary") {
    const value = evaluateNode(node.value, scope);
    return node.operator === "-" ? -value : value;
  }
  if (node.type === "binary") {
    const left = evaluateNode(node.left, scope);
    const right = evaluateNode(node.right, scope);
    if (node.operator === "/" && right === 0) {
      throw new RangeError("Division by zero is undefined.");
    }
    const result = node.operator === "+"
      ? left + right
      : node.operator === "-"
        ? left - right
        : node.operator === "*"
          ? left * right
          : node.operator === "/"
            ? left / right
            : left ** right;
    return finiteResult(result, 0);
  }

  const definition = FUNCTIONS.get(node.name);
  const values = node.args.map((argument) => evaluateNode(argument, scope));
  if (node.name === "log" && values[0] <= 0) {
    throw new RangeError("log is defined only for positive values.");
  }
  if (node.name === "sqrt" && values[0] < 0) {
    throw new RangeError("sqrt is defined only for nonnegative values.");
  }
  return finiteResult(definition.evaluate(...values), 0);
}

export function compileExpression(source, parameterNames = []) {
  if (!Array.isArray(parameterNames)) {
    throw new TypeError("Parameter names must be provided as an array.");
  }
  const parameters = new Set();
  for (const name of parameterNames) {
    if (
      typeof name !== "string"
      || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)
      || COORDINATES.has(name)
      || CONSTANTS.has(name)
      || FUNCTIONS.has(name)
    ) {
      throw new SyntaxError(`Invalid or reserved parameter name "${name}".`);
    }
    if (parameters.has(name)) {
      throw new SyntaxError(`Duplicate parameter name "${name}".`);
    }
    parameters.add(name);
  }

  const parser = new ExpressionParser(tokenize(source), parameters);
  const expression = parser.parse();
  return (scope = {}) => {
    if (scope === null || typeof scope !== "object" || Array.isArray(scope)) {
      throw new TypeError("Expression values must be provided as an object.");
    }
    return evaluateNode(expression, scope);
  };
}

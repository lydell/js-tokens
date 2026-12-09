import { describe, test, expect } from "vitest";
import jsTokens from "../build/index.js";

const keywords1 = [
  "await",
  "case",
  "default",
  "delete",
  "do",
  "in",
  "instanceof",
  "new",
  "typeof",
  "void",
].map((keyword) => ({
  tokens: [keyword],
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const keywords2 = ["return", "throw", "yield"].map((keyword) => ({
  tokens: [keyword],
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: false,
  canHavePostfixIncDec: false,
}));

const keywords3 = ["else"].map((keyword) => ({
  tokens: [keyword],
  expressionAfter: true,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

// A `/` cannot come right after these keywords (or after the label in
// `break label`) on the same line. After a line terminator, a new statement
// starts.
const keywords4 = ["break", "continue", "debugger"].map((keyword) => ({
  tokens: [keyword],
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: false,
  canHavePostfixIncDec: true,
}));

const labels = ["break", "continue"].map((keyword) => ({
  tokens: [keyword, " ", "label"],
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: false,
  canHavePostfixIncDec: true,
}));

const nonKeywords = [
  ...keywords1,
  ...keywords2,
  ...keywords3,
  ...keywords4,
].map(({ tokens: [keyword] }) => ({
  tokens: [`x${keyword}`],
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: true,
}));

// Keywords used as property names (`x.default`) end an expression, like any
// other property access.
const memberKeywords = [
  ...[...keywords1, ...keywords2, ...keywords3, ...keywords4].map(
    ({ tokens: [keyword] }) => ["x", ".", keyword],
  ),
  ...[...keywords1, ...keywords2, ...keywords3, ...keywords4].map(
    ({ tokens: [keyword] }) => ["x", "?.", keyword],
  ),
].map((tokens) => ({
  tokens,
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: true,
}));

const literals = [
  ['""'],
  ["''"],
  ["``"],
  ["`${", "x", "}`"],
  ["/a/g"],
  ["0"],
  ["<", "div", "/", ">"],
  ["<", "div", ">", "<", "/", "div", ">"],
].map((tokens) => ({
  tokens,
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: true,
}));

const interpolations = [
  ["`${"],
  ["`${", "x", "}${"],
  ["<", "div", " ", "x", "=", "{"],
  ["<", ">", "{"],
].map((tokens) => ({
  tokens,
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const unaryOperators = [
  ["+"],
  ["-"],
  ["~"],
  ["!"],
  ["[", "..."],
  ["{", "..."],
  ["<", "div", " ", "{", "..."],
  ["<", ">", "{", "..."],
].map((tokens) => ({
  tokens,
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const binaryOperators = [
  "&&",
  "||",
  "??",
  "<",
  "<=",
  ">",
  ">=",
  "!=",
  "!==",
  "==",
  "===",
  "+",
  "-",
  "%",
  "&",
  "|",
  "^",
  "/",
  "*",
  "**",
  "<<",
  ">>",
  ">>>",
  ",",
].map((operator) => ({
  tokens: ["x", operator],
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const ternaryOperators = [
  ["x", "?"],
  ["x", "?", "y", ":"],
].map((tokens) => ({
  tokens,
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const assignmentOperators = [
  "=",
  "+=",
  "-=",
  "%=",
  "&=",
  "&&=",
  "|=",
  "||=",
  "??=",
  "^=",
  "/=",
  "*=",
  "**=",
  "<<=",
  ">>=",
  ">>>=",
].map((operator) => ({
  tokens: ["x", operator],
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const nonExpressionParenKeywords = ["for", "if", "while", "with"];

const nonExpressionParenEnds = []
  .concat(
    ...nonExpressionParenKeywords.map((keyword) => [
      [keyword, "(", "x", ")"],
      [keyword, " ", "(", "x", ")"],
      [keyword, "\n", "(", "x", ")"],
      [keyword, "//comment", "\r\n", "/*\n*/", "(", "x", ")"],
      [
        keyword,
        "(",
        "x",
        "(",
        "(",
        "1",
        "/",
        "2",
        ")",
        "/",
        "3",
        ")",
        "+",
        "(",
        "4",
        "*",
        "5",
        ")",
        ")",
      ],
      ...nonExpressionParenKeywords.map((keyword2) => [
        keyword,
        "(",
        "function",
        "(",
        ")",
        "{",
        keyword2,
        "(",
        "x",
        ")",
        ";",
        "}",
        ")",
      ]),
    ]),
    [
      ["for", " ", "await", "(", "x", ")"],
      ["for", " ", "await", " ", "(", "x", ")"],
      ["for", "\n", "await", "\n", "(", "x", ")"],
      ["for", "/**/", "await", "//comment", "\r\n", "/*\n*/", "(", "x", ")"],
    ],
  )
  .map((tokens) => ({
    tokens,
    expressionAfter: true,
    braceAfterIsExpression: false,
    canHaveLineTerminatorAfter: true,
    canHavePostfixIncDec: false,
  }));

const expressionParenEnds = [
  ["(", "x", ")"],
  ["await", "(", "x", ")"],
  ...nonExpressionParenKeywords.map((keyword) => [
    `x${keyword}`,
    "(",
    "x",
    ")",
  ]),
  ...nonExpressionParenKeywords.map((keyword) => [
    "x",
    ".",
    keyword,
    "(",
    "x",
    ")",
  ]),
  ...nonExpressionParenKeywords.map((keyword) => [
    "x",
    "?.",
    keyword,
    "(",
    "x",
    ")",
  ]),
  [
    "(",
    "x",
    "(",
    "(",
    "1",
    "/",
    "2",
    ")",
    "/",
    "3",
    ")",
    "+",
    "(",
    "4",
    "*",
    "5",
    ")",
    ")",
  ],
].map((tokens) => ({
  tokens,
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: true,
}));

const miscPunctuators1 = [["("], ["["], ["{", "key", ":"]].map((tokens) => ({
  tokens,
  expressionAfter: true,
  braceAfterIsExpression: true,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const miscPunctuators2 = [
  ["[", "]"],
  ["x", "[", "x", "]"],
].map((tokens) => ({
  tokens,
  expressionAfter: false,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: true,
}));

const miscPunctuators3 = [["{"], [";"]].map((tokens) => ({
  tokens,
  expressionAfter: true,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
}));

const arrowPunctuator = {
  tokens: ["x", "=>"],
  expressionAfter: true,
  braceAfterIsExpression: false,
  canHaveLineTerminatorAfter: true,
  canHavePostfixIncDec: false,
};

const all = [
  ...keywords1,
  ...keywords2,
  ...keywords3,
  ...keywords4,
  ...labels,
  ...nonKeywords,
  ...memberKeywords,
  ...literals,
  ...interpolations,
  ...unaryOperators,
  ...binaryOperators,
  ...ternaryOperators,
  ...assignmentOperators,
  ...nonExpressionParenEnds,
  ...expressionParenEnds,
  ...miscPunctuators1,
  ...miscPunctuators2,
  ...miscPunctuators3,
  arrowPunctuator,
];

const separators = [
  [[], ["\n"]],
  [[" "], ["\u2028"]],
  [["/**/"], ["/*\r*/"]],
  [
    ["/**/", "\t", "/*/**/"],
    ["/*\u2029*/", "\u00a0", "//", "\r\n"],
  ],
];

function run(code, expressionType) {
  describe(expressionType, () => {
    for (const variation of all) {
      for (const [separator, newlineSeparator] of separators) {
        check([...variation.tokens, ...separator], code, (token) => {
          expect(token.type).toBe(
            variation.expressionAfter ? expressionType : "Punctuator",
          );
        });

        check([...variation.tokens, ...newlineSeparator], code, (token) => {
          expect(token.type).toBe(
            variation.canHaveLineTerminatorAfter
              ? variation.expressionAfter
                ? expressionType
                : "Punctuator"
              : expressionType,
          );
        });

        for (const incDec of ["++", "--"]) {
          for (const incDec2 of [undefined, "++", "--"]) {
            check(
              [...variation.tokens, incDec, ...separator, incDec2],
              code,
              (token) => {
                expect(token.type).toBe(
                  variation.canHavePostfixIncDec
                    ? "Punctuator"
                    : expressionType,
                );
              },
            );

            check(
              [...variation.tokens, ...newlineSeparator, incDec, incDec2],
              code,
              (token) => {
                expect(token.type).toBe(expressionType);
              },
            );
          }
        }

        if (variation.expressionAfter) {
          if (variation.braceAfterIsExpression) {
            check(
              [...variation.tokens, ...separator, "{", ...separator, "}"],
              code,
              (token) => {
                expect(token.type).toBe("Punctuator");
              },
            );

            check(
              [
                ...variation.tokens,
                ...separator,
                "{",
                "key",
                ":",
                "{",
                "}",
                "}",
                ...separator,
              ],
              code,
              (token) => {
                expect(token.type).toBe("Punctuator");
              },
            );
          } else {
            check(
              [...variation.tokens, "{", "}", ...newlineSeparator],
              code,
              (token) => {
                expect(token.type).toBe(expressionType);
              },
            );

            check(
              [
                ...variation.tokens,
                "{",
                "label",
                ":",
                "{",
                "}",
                "}",
                ...newlineSeparator,
              ],
              code,
              (token) => {
                expect(token.type).toBe(expressionType);
              },
            );
          }
        }

        check(
          [...variation.tokens, ...newlineSeparator, "{", "}"],
          code,
          (token) => {
            expect(token.type).toBe(
              variation.canHaveLineTerminatorAfter
                ? variation.expressionAfter && variation.braceAfterIsExpression
                  ? "Punctuator"
                  : expressionType
                : expressionType,
            );
          },
        );
      }
    }
  });
}

function check(passedPreceding, code, fn) {
  const filtered = [].concat(
    ...passedPreceding.filter(Boolean).map((value, index, array) => {
      if (index === 0) {
        return [value];
      } else {
        const previous = array[index - 1];
        return previous.length === 1 && value.startsWith(previous)
          ? [" ", value]
          : [value];
      }
    }),
  );
  const last = filtered[filtered.length - 1];
  const preceding = code.startsWith(last) ? [...filtered, " "] : filtered;

  const fullCode = preceding.join("") + code;
  const title = fullCode
    .replace(/\r/g, "␍")
    .replace(/\n/g, "␊")
    .replace(/\u2028/g, "㉘")
    .replace(/\u2029/g, "㉙");

  test(title, () => {
    const tokens = Array.from(jsTokens(fullCode, { jsx: true }));

    expect(tokens.length).toBeGreaterThanOrEqual(preceding.length + 1);

    expect(
      tokens.slice(0, preceding.length).map((token) => token.value),
    ).toEqual(preceding);

    fn(tokens[preceding.length]);
  });
}

run("/", "RegularExpressionLiteral");
run("<", "JSXPunctuator");

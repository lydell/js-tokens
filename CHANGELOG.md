### Version 10.0.3 (2026-12-14)

- Fixed: `/` on a new line after `break`, `continue` or `debugger` (or after `break label` and `continue label`) is now tokenized as the start of a `RegularExpressionLiteral`, just like after `return`. Previously, `if (y) break\n/a/g.test(s)` was tokenized as containing division. The same goes for `<` with `jsx: true`, which is now tokenized as the start of JSX instead of as a comparison. Thanks to @bardrop for fixing!

### Version 10.0.2 (2026-11-26)

- Fixed: `/` after `for await (...)` is now tokenized as the start of a `RegularExpressionLiteral`, just like after `for (...)`. Previously, `for await (const x of y) /re/g.test(x)` was tokenized as containing division. Thanks to @bardrop for fixing!

### Version 10.0.1 (2026-11-21)

- Fixed: Keywords used as property names, such as `a.default` or `a?.return`, are now treated like any other property name. Previously, `a.default / 2` was tokenized as containing a `RegularExpressionLiteral` (`/ 2`… up to the next `/`), because `default` usually comes before an expression. Thanks to @bardrop for fixing!
- Fixed: `/` after the `in` keyword is now tokenized as the start of a `RegularExpressionLiteral`, as in `"a" in /b/`. Previously it was treated as division.

### Version 10.0.0 (2025-12-08)

- Changed: js-tokens is now an ESM package! This means that it has `"type": "module"` (instead of `"type": "commonjs"`) in package.json, and `export default jsTokens` in the JavaScript code (instead of `module.exports = jsTokens`). If you were already using ESM, this probably won’t make any difference for you. For CommonJS users, `const jsTokens = require("js-tokens")` should still work if you use Node.js 20.19.0 or later (which support `require(esm)`). Thanks to fisker Cheung (@fisker)!

### Version 9.0.1 (2024-11-22)

- Fixed: `/a[/]/` is now parsed as a `RegularExpressionLiteral` again (regression from 8.0.3). Thanks to No Two (@noootwo) for reporting!

### Version 9.0.0 (2024-02-08)

- Added: Support for ES2023: `#!` hashbang comments at the start of files.

### Version 8.0.3 (2024-02-03)

- Fixed: Extremely long string literals, template literals, regex literals, identifiers, comments, and runs of whitespace are now supported where possible. We’re talking about 10 million characters long. Previously, such long tokens could make the regex engine of the runtime give up and throw a `Maximum call stack size exceeded` or similar error. There are still a few [even more extreme such edge cases][known-failures], which I don’t think can be solved but are documented at least.

### Version 8.0.2 (2023-09-09)

- Fixed: The TypeScript type definitions shipped in the npm package are now more correct. Previously they used `export default`, but apparently `export =` is the correct syntax to use for packages that export a single function, which can be used both in CJS and MJS. (Read more about [Incorrect default export]). It should now be possible to do `const jsTokens = require("js-tokens")` in a `@ts-checked`ed JS file without TypeScript complaining. Note: This requires `"esModuleInterop": true` in your tsconfig.json, but as far as I can tell that’s not a breaking change, since importing js-tokens with `"esModuleInterop": false` didn’t work at runtime anyway.

### Version 8.0.1 (2023-01-16)

- Fixed: `/]/` is now parsed as a `RegularExpressionLiteral`. That’s invalid regex syntax, unless [Annex B: Additional ECMAScript Features for Web Browsers][annexb] is honored, which js-tokens does. Thanks to Jared Hughes (@jared-hughes) for reporting and fixing!

### Version 8.0.0 (2022-05-15)

Support for ES2022!

- Added: Support for the `d` regex flag.

- Added: A new token type – `PrivateIdentifier` – for things like `#name`.

  `this.#name` now tokenizes differently:
  - Before: `IdentifierName: this`, `Punctuator: .`, `Invalid: #`, `IdentifierName: name`
  - After: `IdentifierName: this`, `Punctuator: .`, `PrivateIdentifier: #name`

### Version 7.0.0 (2021-04-25)

- Added: Support for ES2021: The `||=`, `&&=` and `??=` operators, as well as underscores in numeric literals (`1_000`).

### Version 6.0.0 (2020-04-13)

- Changed: The main export of this module is no longer a regex (accompanied by a small helper function). Instead, the only export is a function that tokenizes JavaScript (which was the main use case of the regex). The tokenization is still powered by basically the same regex as before, but is now wrapped up in 300–400 lines of code. This is required to tokenize regex and templates correctly, and to support JSX (see below).
- Changed: You no longer need `.default` when using CommonJS: `const jsTokens = require("js-tokens")`. (`import jsTokens from "js-tokens"` also works in module environments.)
- Changed: Node.js 10 or later is now required (because [Unicode property escapes] are used.)
- Changed: The tokens are now named like in the ECMAScript spec.
- Changed: Whitespace and line terminator sequences are now matched as separate tokens to match the spec.
- Added: TypeScript definition.
- Added: Support for JSX: `jsTokens("<p>Hello, world!</p>", { jsx: true })`.
- Added: Support for BigInt syntax: `5n`.
- Added: Support for `?.` and `??`.
- Added: Support for legacy octal and octal like numeric literals.
- Improved: Template literals now support infinite nesting, and separate tokens are made for interpolations.
- Improved: Regex vs division detection. js-tokens now passes all [but 3][edge-cases] of [test262-parser-tests].
- Improved: Unclosed regular expressions are now matched as such, instead of as division.
- Improved: Invalid non-ASCII characters are no longer matched as identifier names.

### Version 5.0.0 (2019-06-15)

- Added: Support for ES2019. The only change is that `\u2028` and `\u2029` are now allowed unescaped inside string literals.

### Version 4.0.0 (2018-01-28)

- Added: Support for ES2018. The only change needed was recognizing the `s` regex flag.
- Changed: _All_ tokens returned by the `matchToToken` function now have a `closed` property. It is set to `undefined` for the tokens where “closed” doesn’t make sense. This means that all tokens objects have the same shape, which might improve performance.

These are the breaking changes:

- `'/a/s'.match(jsTokens)` no longer returns `['/', 'a', '/', 's']`, but `['/a/s']`. (There are of course other variations of this.)
- Code that rely on some token objects not having the `closed` property could now behave differently.

### Version 3.0.2 (2017-06-28)

- No code changes. Just updates to the readme.

### Version 3.0.1 (2017-01-30)

- Fixed: ES2015 unicode escapes with more than 6 hex digits are now matched correctly.

### Version 3.0.0 (2017-01-11)

This release contains one breaking change, that should [improve performance in V8][v8-perf]:

> So how can you, as a JavaScript developer, ensure that your RegExps are fast? If you are not interested in hooking into RegExp internals, make sure that neither the RegExp instance, nor its prototype is modified in order to get the best performance:
>
> ```js
> var re = /./g;
> re.exec(""); // Fast path.
> re.new_property = "slow";
> ```

This module used to export a single regex, with `.matchToToken` bolted on, just like in the above example. This release changes the exports of the module to avoid this issue.

Before:

```js
import jsTokens from "js-tokens";
// or:
var jsTokens = require("js-tokens");
var matchToToken = jsTokens.matchToToken;
```

After:

```js
import jsTokens, { matchToToken } from "js-tokens";
// or:
var jsTokens = require("js-tokens").default;
var matchToToken = require("js-tokens").matchToToken;
```

[v8-perf]: http://v8project.blogspot.se/2017/01/speeding-up-v8-regular-expressions.html

### Version 2.0.0 (2016-06-19)

- Added: Support for ES2016. In other words, support for the `**` exponentiation operator.

These are the breaking changes:

- `'**'.match(jsTokens)` no longer returns `['*', '*']`, but `['**']`.
- `'**='.match(jsTokens)` no longer returns `['*', '*=']`, but `['**=']`.

### Version 1.0.3 (2016-03-27)

- Improved: Made the regex ever so slightly smaller.
- Updated: The readme.

### Version 1.0.2 (2015-10-18)

- Improved: Limited npm package contents for a smaller download. Thanks to @zertosh!

### Version 1.0.1 (2015-06-20)

- Fixed: Declared an undeclared variable.

### Version 1.0.0 (2015-02-26)

- Changed: Merged the 'operator' and 'punctuation' types into 'punctuator'. That type is now equivalent to the Punctuator token in the ECMAScript specification. (Backwards-incompatible change.)
- Fixed: A `-` followed by a number is now correctly matched as a punctuator followed by a number. It used to be matched as just a number, but there is no such thing as negative number literals. (Possibly backwards-incompatible change.)

### Version 0.4.1 (2015-02-21)

- Added: Support for the regex `u` flag.

### Version 0.4.0 (2015-02-21)

- Improved: `jsTokens.matchToToken` performance.
- Added: Support for octal and binary number literals.
- Added: Support for template strings.

### Version 0.3.1 (2015-01-06)

- Fixed: Support for unicode spaces. They used to be allowed in names (which is very confusing), and some unicode newlines were wrongly allowed in strings and regexes.

### Version 0.3.0 (2014-12-19)

- Changed: The `jsTokens.names` array has been replaced with the `jsTokens.matchToToken` function. The capturing groups of `jsTokens` are no longer part of the public API; instead use said function. See this [gist] for an example. (Backwards-incompatible change.)
- Changed: The empty string is now considered an “invalid” token, instead an “empty” token (its own group). (Backwards-incompatible change.)
- Removed: component support. (Backwards-incompatible change.)

[gist]: https://gist.github.com/lydell/be49dbf80c382c473004

### Version 0.2.0 (2014-06-19)

- Changed: Match ES6 function arrows (`=>`) as an operator, instead of its own category (“functionArrow”), for simplicity. (Backwards-incompatible change.)
- Added: ES6 splats (`...`) are now matched as an operator (instead of three punctuations). (Backwards-incompatible change.)

### Version 0.1.0 (2014-03-08)

- Initial release.

[annexb]: https://tc39.es/ecma262/#sec-additional-ecmascript-features-for-web-browsers
[edge-cases]: https://github.com/lydell/js-tokens/blob/0db8dbbfad9aa2ed1c94370c9632ce682c224bf8/README.md#known-errors
[incorrect default export]: https://github.com/arethetypeswrong/arethetypeswrong.github.io/blob/4706e9a84892be17888bb01a4d85c0bfed3230c2/docs/problems/FalseExportDefault.md
[known-failures]: https://github.com/lydell/js-tokens/blob/4ea8315f5d2c271a63685a590e92d89ce192bca0/README.md#known-failures
[test262-parser-tests]: https://github.com/tc39/test262-parser-tests
[unicode property escapes]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions/Unicode_Property_Escapes

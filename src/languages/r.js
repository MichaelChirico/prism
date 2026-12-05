/** @type {import('../types.d.ts').LanguageProto<'r'>} */
export default {
	id: 'r',
	grammar: {
		'comment': {
			pattern: /#.*/,
			greedy: true,
		},
		'raw-string': {
			// R 4.0+ raw strings: r"(...)", R'---[...]---', r"{...}", r"|...|" (see RawStringValue in R src/main/gram.y)
			pattern:
				/(?<![.\p{L}\p{N}_])[rR](["'])(-*)(?:\([\s\S]*?\)|\[[\s\S]*?\]|\{[\s\S]*?\}|\|[\s\S]*?\|)\2\1/u,
			greedy: true,
			alias: 'string',
		},
		'string': {
			pattern: /(['"])(?:\\[\s\S]|(?!\1)[^\\])*\1/,
			greedy: true,
		},
		'identifier': {
			// Backtick-quoted non-syntactic names: `my-fn`, `if`, `%in%`
			pattern: /`(?:\\[\s\S]|[^\\`])*`/,
			greedy: true,
			inside: {
				'punctuation': /^`|`$/,
			},
		},
		'percent-operator': {
			// Includes user-defined operators
			// and %%, %*%, %/%, %in%, %o%, %x%
			pattern: /%[^%\r\n]*%/,
			greedy: true,
			alias: 'operator',
		},
		'boolean': /(?<![.\p{L}\p{N}_])(?:FALSE|TRUE)(?![.\p{L}\p{N}_])/u,
		'ellipsis': {
			pattern: /(?<![.\p{L}\p{N}_])\.\.(?:\.|\d+)(?![.\p{L}\p{N}_])/u,
			alias: 'keyword',
		},
		'number': [
			/(?<![.\p{L}\p{N}_])(?:Inf|NaN)(?![.\p{L}\p{N}_])/u,
			// Hexadecimal literals (optional hex fraction and binary exponent p/P)
			/(?<![.\p{L}\p{N}_])0[xX](?:[\da-fA-F]+(?:\.[\da-fA-F]*)?|\.[\da-fA-F]+)(?:[pP][+-]?\d+)?[iL]?(?![.\p{L}\p{N}_])/u,
			// Decimal literals (optional decimal exponent e/E)
			/(?<![.\p{L}\p{N}_])(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?[iL]?(?![.\p{L}\p{N}_])/u,
		],
		'keyword': [
			/(?<![.\p{L}\p{N}_])(?:NA|NA_character_|NA_complex_|NA_integer_|NA_real_|NULL|break|else|for|function|if|in|next|repeat|while)(?![.\p{L}\p{N}_])/u,
			// R 4.1+ shorthand lambda: \(x) x + 1
			/\\(?=\s*\()/,
		],
		'placeholder': {
			// R 4.2+ native pipe placeholder: _
			pattern: /(?<![.\p{L}\p{N}_])_(?![.\p{L}\p{N}_])/u,
			alias: 'keyword',
		},
		// Includes R 4.1+ |> pipe, experimental => pipe-bind (_R_USE_PIPEBIND_), :=, :::, **, and ?
		'operator': /->{0,2}|<(?:=|<?-)?|=[=>]?|[>!]=?|:=|:{1,3}|\|[>|]?|&&?|\*\*?|[+\/^$@~?]/,
		'punctuation': /[(){}\[\],;]/,
	},
};

/** @type {import('../types.d.ts').LanguageProto<'r'>} */
export default {
	id: 'r',
	grammar () {
		const identBoundaryBefore = /(?<![.\p{L}\p{N}_])/u.source;
		const identBoundaryAfter = /(?![.\p{L}\p{N}_])/u.source;
		const word = (/** @type {RegExp | string} */ re) =>
			RegExp(
				identBoundaryBefore +
					(typeof re === 'string' ? re : re.source) +
					identBoundaryAfter,
				'u'
			);
		const booleanWords = /(?:FALSE|TRUE)/.source;
		const ellipsisPattern = /\.\.(?:\.|\d+)/.source;
		const specialNumbers = /(?:Inf|NaN)/.source;
		const keywordWords =
			/(?:NA|NA_character_|NA_complex_|NA_integer_|NA_real_|NULL|break|else|for|function|if|in|next|repeat|while)/
				.source;
		const reserved = `(?:${booleanWords}|${ellipsisPattern}|${specialNumbers}|${keywordWords})`;
		const syntacticIdent =
			`(?!${reserved}${identBoundaryAfter})` + /(?:\.(?!\d)|\p{L})[\p{L}\p{N}._]*/u.source;
		const backtickIdent = /`(?:\\[\s\S]|[^\\`])+`/.source;
		const anyIdent = `(?:${backtickIdent}|${identBoundaryBefore}${syntacticIdent})`;
		const paramName = `(?:${backtickIdent}|${syntacticIdent}|${/\.\.\./.source})`;

		return {
			'doc-comment': {
				// {roxygen2} documentation comments: #' @param x ... (also ##', ###')
				pattern: /(^[\t ]*)#+'.*/m,
				lookbehind: true,
				greedy: true,
				alias: 'comment',
				inside: {
					'parameter': {
						pattern: RegExp(
							/(^#+'[\t ]*@param[\t ]+)/.source +
								`${paramName}(?:,${paramName})*(?!\\S)`,
							'u'
						),
						lookbehind: true,
						alias: 'variable',
						inside: {
							// Non-greedy so `^` re-anchors on each trailing slice after every `,`
							'punctuation': {
								pattern: RegExp(`(^${paramName}),`, 'u'),
								lookbehind: true,
							},
						},
					},
					'keyword': {
						pattern: /(^#+'[\t ]*)@[a-zA-Z][a-zA-Z\d]*(?!\S)/,
						lookbehind: true,
					},
				},
			},
			'comment': {
				pattern: /#.*/,
				greedy: true,
			},
			'raw-string': {
				// R 4.0+ raw strings: r"(...)", R'---[...]---', r"{...}", r"|...|" (see RawStringValue in R src/main/gram.y)
				pattern: RegExp(
					identBoundaryBefore +
						/[rR](["'])(-*)(?:\([\s\S]*?\)|\[[\s\S]*?\]|\{[\s\S]*?\}|\|[\s\S]*?\|)\2\1/
							.source,
					'u'
				),
				greedy: true,
				alias: 'string',
			},
			'string': {
				pattern: /(['"])(?:\\[\s\S]|(?!\1)[^\\])*\1/,
				greedy: true,
			},
			'namespace': {
				pattern: RegExp(anyIdent + /(?=[\t ]*::)/.source, 'u'),
				greedy: true,
			},
			'function-variable': {
				pattern: RegExp(
					anyIdent + /(?=[\t ]*(?:<<?-|:=|=)\s*(?:function|\\)\s*\()/.source,
					'u'
				),
				greedy: true,
				alias: 'function',
			},
			'function': {
				pattern: RegExp(anyIdent + /(?=[\t ]*\()/.source, 'u'),
				greedy: true,
			},
			'property': [
				{
					// Same-line backticked property/slot: df$`if`, df$`a#b`
					// Uses [\t ]* so lookbehind never crosses newlines out of comments ending in $ or @.
					pattern: RegExp(/([$@][\t ]*)/.source + backtickIdent),
					lookbehind: true,
					greedy: true,
				},
				{
					pattern: RegExp(
						/([$@]\s*)/.source + `(?:${backtickIdent}|${syntacticIdent})`,
						'u'
					),
					lookbehind: true,
				},
			],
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
			'boolean': word(booleanWords),
			'ellipsis': {
				pattern: word(ellipsisPattern),
				alias: 'keyword',
			},
			'number': [
				word(specialNumbers),
				// Hexadecimal literals (optional hex fraction and binary exponent p/P)
				word(/0[xX](?:[\da-fA-F]+(?:\.[\da-fA-F]*)?|\.[\da-fA-F]+)(?:[pP][+-]?\d+)?[iL]?/),
				// Decimal literals (optional decimal exponent e/E)
				word(/(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?[iL]?/),
			],
			'keyword': [
				word(keywordWords),
				// R 4.1+ shorthand lambda: \(x) x + 1
				/\\(?=\s*\()/,
			],
			'placeholder': {
				// R 4.2+ native pipe placeholder: _
				pattern: word('_'),
				alias: 'keyword',
			},
			// Base R built-in constants (?Constants)
			'constant': RegExp(
				identBoundaryBefore +
					/(?:LETTERS|letters|month\.(?:abb|name)|pi)/.source +
					identBoundaryAfter,
				'u'
			),
			// Includes R 4.1+ |> pipe, experimental => pipe-bind (_R_USE_PIPEBIND_), :=, :::, **, and ?
			'operator': /->{0,2}|<(?:=|<?-)?|=[=>]?|[>!]=?|:=|:{1,3}|\|[>|]?|&&?|\*\*?|[+\/^$@~?]/,
			'punctuation': /[(){}\[\],;]/,
		};
	},
};

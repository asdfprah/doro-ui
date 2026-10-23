const DIRECTIVE_PATTERN =
  /^\s*(eslint-|eslint\s|global\s|exported\s|@ts-expect-error|@ts-ignore|@vue-ignore|@vue-expect-error|\/\s*<reference\s)/

/**
 * Determines whether a comment is a tooling directive (ESLint, TypeScript or triple-slash reference)
 * rather than prose.
 * @param {string} value Raw comment content without its delimiters.
 * @returns {boolean} True when the comment is a directive.
 */
function isDirective(value) {
  return DIRECTIVE_PATTERN.test(value)
}

/**
 * Determines whether a script comment is a JSDoc block (`/** ... *\/`).
 * @param {import('estree').Comment} comment Comment node from the script AST.
 * @returns {boolean} True when the comment is a JSDoc block.
 */
function isJsdoc(comment) {
  return comment.type === 'Block' && comment.value.startsWith('*')
}

/**
 * Determines whether a script comment is the hashbang line of an executable (`#!/usr/bin/env node`).
 * @param {import('estree').Comment} comment Comment node from the script AST.
 * @returns {boolean} True when the comment is a hashbang.
 */
function isHashbang(comment) {
  return /** @type {string} */ (comment.type) === 'Shebang'
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Only allow JSDoc blocks; disallow line, block and template comments that are not tooling directives',
    },
    schema: [],
    messages: {
      script:
        'Only JSDoc comments are allowed. Move this text into the JSDoc of the function or component.',
      template: 'Comments are not allowed in templates.',
    },
  },
  /**
   * Creates the rule visitors.
   * @param {import('eslint').Rule.RuleContext} context ESLint rule context.
   * @returns {import('eslint').Rule.RuleListener} Visitors for the linted file.
   */
  create(context) {
    const sourceCode = context.sourceCode

    return {
      /**
       * Reports every forbidden comment once the whole file has been parsed.
       * @returns {void}
       */
      'Program:exit'() {
        for (const comment of sourceCode.getAllComments()) {
          if (isJsdoc(comment) || isHashbang(comment) || isDirective(comment.value)) {
            continue
          }
          context.report({
            loc: /** @type {import('estree').SourceLocation} */ (comment.loc),
            messageId: 'script',
          })
        }

        const ast =
          /** @type {{ templateBody?: { comments?: Array<{ value: string, loc: import('estree').SourceLocation }> } }} */ (
            /** @type {unknown} */ (sourceCode.ast)
          )
        for (const comment of ast.templateBody?.comments ?? []) {
          if (isDirective(comment.value)) {
            continue
          }
          context.report({ loc: comment.loc, messageId: 'template' })
        }
      },
    }
  },
}

export default rule

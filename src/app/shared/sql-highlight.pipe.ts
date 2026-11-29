import { Pipe, PipeTransform } from '@angular/core';

const KEYWORDS = new Set(
  (
    'select from where group by order having with as and or not in is null like join left right inner outer on using ' +
    'case when then else end distinct partition over window qualify limit union all merge into update set insert ' +
    'values matched declare default interval desc asc true false if day month year int64 cast'
  ).split(' ')
);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Resaltado de SQL muy liviano (sin dependencias). */
@Pipe({ name: 'sqlHighlight' })
export class SqlHighlightPipe implements PipeTransform {
  transform(sql: string): string {
    const re = /(--[^\n]*)|('(?:[^'\\]|\\.)*')|(`[^`]*`)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b(\s*\()?/g;
    let out = '';
    let last = 0;
    for (let m: RegExpExecArray | null; (m = re.exec(sql)); ) {
      out += esc(sql.slice(last, m.index));
      last = re.lastIndex;
      const [all, comment, str, ident, num, word, paren] = m;
      if (comment) out += `<span class="c">${esc(comment)}</span>`;
      else if (str) out += `<span class="s">${esc(str)}</span>`;
      else if (ident) out += `<span class="t">${esc(ident)}</span>`;
      else if (num) out += `<span class="n">${num}</span>`;
      else if (word && KEYWORDS.has(word.toLowerCase())) out += `<span class="k">${word}</span>${esc(paren ?? '')}`;
      else if (word && paren) out += `<span class="f">${word}</span>${esc(paren)}`;
      else out += esc(all);
    }
    return out + esc(sql.slice(last));
  }
}

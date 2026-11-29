'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const changes=[
  {
    "before": " const local=extracted.get(n),prev=m.get(currentId()),note=pref.notes[currentId()]||{text:'',kind:'',difficulty:''},audit=commented(r),legal=legalComment(r);",
    "after": " const local=extracted.get(n),prev=m.get(currentId()),note=pref.notes[currentId()]||{text:'',kind:'',difficulty:''},audit=commented(r),legal=legalComment(r);\n // AUD-UX-010 / QT-05: disponibilidade de comentário não equivale a elegibilidade vigente.\n const direct=rows.filter(x=>legalComment(x)).length,reader=rows.filter(x=>commented(x)).length;\n const coverage=rows.filter(x=>commented(x)||legalComment(x)).length;\n const commentCoverage='<div id=\"aq-comment-coverage\" class=\"note\"><p><strong>Comentários desta prova:</strong> <span id=\"aq-comment-total\">'+coverage+' de '+rows.length+'</span> referências com comentário pontual.</p><p><span id=\"aq-comment-direct\">'+direct+'</span> no banco histórico · <span id=\"aq-comment-reader\">'+reader+'</span> no Leitor · <span id=\"aq-comment-missing\">'+(rows.length-coverage)+'</span> sem comentário identificado.</p><p class=\"aq-small\">Uma referência pode ter ambos os comentários; o total não duplica. Use o filtro Comentário pontual para localizá-los. O filtro Atualização jurídica pendente seleciona referências sem comentário direto no banco; pode incluir comentários no Leitor. Comentário pontual não certifica direito vigente nem dispensa o PDF original.</p></div>';\n"
  },
  {
    "before": "+'</p>'+\n '<div class=\"aq-import\">",
    "after": "+'</p>'+commentCoverage+\n '<div class=\"aq-import\">"
  }
];
const blob=s=>{const b=Buffer.from(s,'utf8');return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')};
module.exports=source=>{
 for(const c of [...changes].reverse()){
  assert.equal(source.split(c.after).length,2,'AUD-UX-010: somente o delta explícito, trecho único');
  source=source.replace(c.after,()=>c.before);
 }
 assert.equal(blob(source),'236c687ff0e8c4742f2f062b98f2bfb35b8493c6','AUD-UX-010: restituição literal do blob de base');
 return source;
};

'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),json=p=>JSON.parse(read(p)),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const source=read('revisao-inteligente.js'),prior=require('./aud-ux-011-legado.cjs')(source);
A.throws(()=>require('./aud-ux-011-legado.cjs')(source+'\n'),/somente o delta/);A.ok(!prior.includes('chapterCardHTML'));
const rows=JSON.parse(source.match(/const BOOK_CARD_LINKS=Object\.freeze\((\[[\s\S]*?\])\);/)[1]);
const z={};z.window=z;vm.createContext(z);for(const p of ['dados/flashcards-editoriais.js','dados/metodo-agu-referencias.js'])vm.runInContext(read(p),z);
const records=json('livros/editorial/cartoes-aprovados.json').records;
const former=require('./aud-ux-011-legado.cjs').priorLinks(source);
const formerRows=JSON.parse(former.match(/const BOOK_CARD_LINKS=Object\.freeze\((\[[\s\S]*?\])\);/)[1]);
A.equal(formerRows.length,9);A.equal(new Set(formerRows.map(r=>r[0])).size,9);A.equal(new Set(formerRows.map(r=>r[3])).size,4);
A.deepEqual(rows.slice(0,9),formerRows);A.equal(rows.length,36);A.equal(new Set(rows.map(r=>r[0])).size,36);
A.deepEqual(rows.slice(9).map(r=>r[0]).sort(),require('./fixtures/fecha013-con-delta.json').addedIds.slice().sort());
A.ok(!rows.some(r=>/fecha011-cand-(05|21)$/.test(r[0])));
A.throws(()=>require('./fecha015-con-links-legado.cjs')(source+'\n'),/somente o delta/);
for(const [id,code,chapter,section,edition,version,contentHash,sectionHash,title,evidence] of rows){
 const c=z.AGU_EDITORIAL_CARDS.find(x=>x.id===id),rec=records.find(x=>x.card.id===id),s=rec.card,m=json('livros/metodo/'+chapter+'.json'),p=json('livros/catalogo.json').disciplines.flatMap(d=>d.chapters).find(x=>x.id===chapter),b=z.AGU_METHOD_BOOK_REFERENCES.chapters[chapter],part=m.sections.find(x=>x.id===section);
 A.equal(c.editorialStatus,'aprovado');A.equal(s.status,'aprovado');A.ok(!rec.suspended);A.equal(c.code,code);A.deepEqual(s.curricularIds,[code]);A.equal(c.chapterId,chapter);A.equal(s.chapterId,chapter);A.equal(c.sectionId,section);A.equal(s.sectionId,section);A.equal(c.editorialVersion,version);A.equal(s.cardVersion,version);A.equal(s.chapterEdition,edition);A.equal(m.edition,edition);A.equal(p.edition,edition);A.equal(p.status,'publicado');A.equal(b.edition,edition);A.ok(b.sections.includes(section)&&b.curricularIds.includes(code));
 A.equal(c.contentSha256,contentHash);A.equal(rec.contentSha256,contentHash);A.equal(hash({front:s.front,back:s.back,sources:s.sources,chapterEdition:s.chapterEdition,cardVersion:s.cardVersion}),contentHash);
 A.equal(part.title,title);A.equal(part.sha256,sectionHash);A.equal(s.dependencies.sections[section],sectionHash);
 for(const [key,h] of Object.entries(s.dependencies.sources))A.equal(hash(m.sources.find(x=>x.id===key)),h);
 A.equal(c.approval.evidenceSha256,evidence);A.equal(s.approval.evidenceSha256,evidence);A.ok(m.reviewCards.some(x=>x.cardId===id&&x.sectionId===section&&x.status==='aprovado'&&x.approval.evidenceSha256===evidence));
}
console.log('AUD_UX_011_FC08_NODE_OK: 9 snapshots, 4 seções, hashes de conteúdo, seção e fontes, catálogo e reversão literal');
console.log('FECHA015_CON_LINKS_NODE_OK: 9+27 snapshots, dependências, catálogo e restituição literal');

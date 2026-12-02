"""Reproduz a atualização dos 129 dispositivos originais da PR #154."""
import csv,hashlib,json,re,sys,pathlib
p=pathlib.Path(__file__).resolve().parent
with (p/'cotejo-fonte.csv').open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f,delimiter=';'))
laws=json.load(sys.stdin)
assert len(rows)==129
urls={
'L5172':'https://www2.camara.leg.br/legin/fed/lei/1960-1969/lei-5172-25-outubro-1966-358971-normaatualizada-pl.html',
'L8112':'https://www2.camara.leg.br/legin/fed/lei/1990/lei-8112-11-dezembro-1990-322161-normaatualizada-pl.html',
'L9469':'https://www2.camara.leg.br/legin/fed/lei/1997/lei-9469-10-julho-1997-365364-normaatualizada-pl.html',
'DL2848':'https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-2848-7-dezembro-1940-412868-normaatualizada-pe.html',
}
notes={
('L8112','117','Inciso II'):' (Parágrafo único acrescido',
('L9469','1','Caput'):' (“Caput” do artigo',
('DL2848','25','Parágrafo único'):' (Parágrafo único acrescido',
}
n=0
for law in laws:
 lid=law['id'];sha=next(r['sha256_captura'] for r in rows if r['diploma']==lid);url=urls[lid]
 law.update(source=url,sourceAuthority='Câmara dos Deputados',sourceVersion='Texto atualizado oficial da Câmara · seleção de artigos cotejada em 02/12/2026',checkedOn='2026-12-02',section='LEI-001 · seleção parcial em ramo de revisão',textVersionId=f'{lid}@2026-12-02-lei001-camara-{sha[:12]}',auditStatus='parcial_nao_certificado',contentImport='primary_selected',contentCoverage='partial',publicavel=False,textVerification=dict(status='compared',checkedOn='2026-12-02',scope='selected_articles'))
 law['sourceCapture']={'sha256':sha,'source':url,'consultedAt':'2026-12-02','comparison':'docs/LEI-001/cotejo-fonte.csv'}
 for a in law['articles']:
  art=a['id'].split(':art')[1];a['sourceLocator']='Art. '+art
  for c in a['clauses']:
   r=rows[n];n+=1
   assert (r['diploma'],r['artigo'],r['rotulo_espelho'],r['texto_espelho'])==(lid,art,c['label'],c['text']), c['id']
   text=r['texto_oficial']; key=(lid,art,c['label'])
   if key in notes and notes[key] in text:
    text,officialNote=text.split(notes[key],1)
    officialNote=notes[key].lstrip()+officialNote
    c['editorialNotes']=[{'text':officialNote,'url':url}]
   elif key==('L9469','4-A','Caput'):
    text=text.replace('Advocacia- Geral','Advocacia-Geral')
   assert 'http://' not in text
   c['text']=text
   if key==('L9469','1','§ 2º'):assert c['textStatus']=='revoked_in_source'
   c['sourceLocator']='Art. '+art+' · '+c['label']
  if lid=='L5172' and art in ['3','4','5','108','109','110','111','112','113']:
   a.setdefault('sourceNotices',[]).append({'text':'Texto oficial atual para esta seleção; não reconstitui redação na data dos concursos históricos. Não extrapolar para os dispositivos alterados pela LC 236/2026, não incluídos neste lote.','url':'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp236.htm'})
assert n==129
assert sum(len(l['articles']) for l in laws)==34
out=json.dumps(laws,ensure_ascii=False,indent=2)
print("/* LEI-001: seleção oficial parcial, ativação exclusiva para revisão da PR #154. */\n(function(root){'use strict';const base=root.AGU_LEGAL_CORPUS;if(!base||base.schema!=='agu-legal-reader-v1')return;const laws="+out+";\nfor(const law of laws){if(!base.laws.some(x=>x.id===law.id))base.laws.push(law)}})(window);")

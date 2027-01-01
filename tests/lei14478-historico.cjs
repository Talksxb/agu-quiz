'use strict';
const A=require('node:assert/strict'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const files={
  "index.html": {
    "before": "86849328fc69464e47f10080a7243e4ce83628e18b72ebd433da1d7752e4111f",
    "after": "37dbc3c5f2bd3d2834d25d8ef9ac35157935785069d123074f38fd777c5d41ec",
    "old": "<script src=\"leitor-juridico.js?v=20261217-ctn\"></script>",
    "new": "<script src=\"dados/legislacao-l14478-integral.js?v=20270101-l14478\"></script>\n<script src=\"leitor-juridico.js?v=20270101-l14478\"></script>"
  },
  "leitor-juridico.js": {
    "before": "1334ed18bf94e80683bbe36c09690bdcd3e24f3ada49bc8aa04803b2ef2ba51d",
    "after": "fc90fe0be34b73c65f76ff9f473c1eb4e0accada55d38be013d84dcd458d3a03",
    "old": "L8213:['Direito Previdenciário']",
    "new": "L8213:['Direito Previdenciário'],L14478:['Direito Administrativo','Direito Penal e Processual Penal','Direito do Consumidor','Transversal']"
  }
};
module.exports=(input,file)=>{
 const e=files[file];if(!e)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!raw.includes(e.new))return input;
 A.equal(sha(raw),e.after,'L14478: entrada exata '+file);
 A.equal(raw.split(e.new).length,2,'L14478: delta único '+file);
 const s=raw.replace(e.new,()=>e.old);
 A.equal(sha(s),e.before,'L14478: restituição autenticada '+file);
 return binary?Buffer.from(s):s;
};

// Source commune au radar et aux missions. Copier dans Apps Script via tests/sync.cjs.
var CairnV2 = (function () {
  function mean(list) { return list.reduce(function (a,b) { return a+b; },0)/list.length; }
  function scores(rows) {
    if (!rows.length) return null;
    var themes=[], socle=[];
    for (var i=0;i<7;i++) themes.push(mean(rows.map(function(row){return mean(row.slice(i*4,i*4+4));})));
    for (var k=28;k<32;k++) socle.push(mean(rows.map(function(row){return row[k];})));
    return {themes:themes,socle:socle};
  }
  // Heuristiques de discussion à calibrer en pilote. Jamais de notes individuelles dans la sortie.
  function signal(values, gaps) {
    var m=mean(values);
    return {
      partage: mean(values.map(function(x){return (x-m)*(x-m);})) >= 1-1e-10,
      detail: gaps.filter(function(x){return x>=1.5;}).length>=2
    };
  }
  function niveau(d) { return d>=1 ? 2 : d>=0.5 ? 1 : 0; }
  function analyse(manager,rows) {
    var m=scores([manager]), e=scores(rows);
    return e.themes.map(function(value,i){
      var k=i*4, diff=Math.abs(value-m.themes[i]);
      var flags=signal(rows.map(function(row){return mean(row.slice(k,k+4));}),
        manager.slice(k,k+4).map(function(x,j){return Math.abs(x-mean(rows.map(function(row){return row[k+j];})));}));
      return {i:i,d:diff,niveau:niveau(diff),partage:flags.partage,detail:flags.detail};
    });
  }
  function bilan(p,min) {
    if (p.equipe.length<min) return {equipeScores:null};
    return {equipeScores:scores(p.equipe),axes:p.manager?analyse(p.manager,p.equipe):null,
      vigilance:p.equipe.some(function(row){return row.slice(28).some(function(v){return v<=2;});})};
  }
  function carte(o,p,min,avant) {
    var b=bilan(p,min);
    if(b.equipeScores){
      o.alerte=b.equipeScores.socle.some(function(v){return v<3;});
      o.ecarts=b.axes?b.axes.map(function(a){return a.d;}):null;
      if(b.axes && avant && avant.manager && avant.equipe.length>=min)
        o.precedents=analyse(avant.manager,avant.equipe).map(function(a){return a.d;});
      o.nuance=!!b.axes && b.axes.some(function(a){return a.partage||a.detail;});
    }
    return o;
  }
  function campagne(id,n){return n>1?id+'@'+n:id;}
  function suffixe(n){return n>1?'-'+n:'';}
  function verifier(c,n){
    if((c.campagne||1)!==n) throw new Error("Cette campagne est terminée. Demandez le nouveau lien.");
  }
  function prediction(role,valeur){
    if(valeur==null || valeur==="")return "";
    if(role!=="m" || typeof valeur!=="string" || !/^[1-5]{7}$/.test(valeur))
      throw new Error("Prévision invalide. Choisissez une valeur par thème ou passez cette étape.");
    return valeur;
  }
  function periode(p,avant,n,min){
    var b=bilan(p,min);
    b.campagne=n;
    if(b.axes && p.prevision){
      var prev=prediction("m",p.prevision);
      b.axes.forEach(function(a){
        a.prevu=Number(prev[a.i]);
        a.erreur=Math.abs(a.prevu-b.equipeScores.themes[a.i]);
      });
    }
    if(avant && avant.manager && avant.equipe.length>=min)
      b.avant={n:avant.equipe.length,manager:scores([avant.manager]),equipe:scores(avant.equipe)};
    return b;
  }
  return {prediction:prediction,scores:scores,signal:signal,niveau:niveau,analyse:analyse,carte:carte,
    campagne:campagne,suffixe:suffixe,verifier:verifier,periode:periode};
})();

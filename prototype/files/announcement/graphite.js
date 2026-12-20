function graphite(g,id){
 // Local strokes on page folds, cloth, shadow edges and the sides of the desk.
 const masks=[
 ['M0 0H710L205 310L0 365Z M0 706Q405 561 828 788Q1240 652 1672 570V941H0Z M874 441L1133 374L1012 657Z',-.49],
 ['M0 789L337 514L628 647L679 909H0Z M0 0H690V124L409 88L47 223Z M721 714L1560 583L1672 943H768Z',.71],
 ['M0 0H370L589 353L0 881Z M1420 0H1672V941L1280 745L1522 377Z',-.76],
 ['M0 0H437L396 334L118 548L0 591Z M1162 0H1672V941H915L1220 449Z M0 941V716L530 676L832 764L569 941Z',-.44],
 ['M0 0H305L236 220L0 319Z M133 528L230 272L380 207L506 365L322 454Z M986 362H1536V539H1160Z M0 550H330L177 1019H0Z',-.61],
 ['M0 0H278L211 512L383 839H0Z M623 0H887V887H571L709 569L776 201Z M887 0H1097L990 595L1177 887H887Z M1607 0H1774V887H1638L1545 476Z',.69]]
 const [outline,angle]=masks[id]
 let seed=1234,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 g.save();g.clip(new Path2D(outline));g.globalCompositeOperation='source-over'
 for(const [a,spacing] of [[angle,6],[angle+1.34,13]]){
  g.save();g.translate(840,470);g.rotate(a)
  for(let y=-1080;y<1080;y+=spacing+rand()*2){
   for(let x=-1100;x<1100;){
    let n=31+rand()*124
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+n*.58,y+rand()*5-2,x+n,y-2+rand()*4)
    g.strokeStyle=rand()<.23?'rgba(255,249,223,.18)':'rgba(16,13,11,.29)'
    g.lineWidth=.6+rand()*1.4;g.stroke();x+=n+rand()*11
   }
  }g.restore()
 }g.restore()
}
// Each row is one pixel high. Both friends face the centre of the notebook.
{
  const ink = {
    k:'#201d2a', h:'#382b35', l:'#59404a', s:'#c58160', f:'#edae7a',
    b:'#b65a54', w:'#fff2d7', d:'#364362', j:'#627ca0', y:'#f4bb45',
    g:'#38766c', m:'#62ad93', r:'#bf5e43'
  }
  const draw = (id,rows)=>{
    const sprite=document.getElementById(id)
    const paths={}
    rows.forEach((row,y)=>{
      for(const run of row.matchAll(/([a-z])\1*/g)){
        const c=run[1], n=run[0].length
        paths[c]=(paths[c]||'')+'M'+run.index+' '+y+'h'+n+'v1h-'+n+'z'
      }
    })
    for(const [key,d] of Object.entries(paths)){
      const path=document.createElementNS('http://www.w3.org/2000/svg','path')
      path.setAttribute('d',d)
      path.setAttribute('fill',ink[key])
      sprite.append(path)
    }
  }
  draw('faiz',[
    '.......kkk..kkk',
    '....kkkhhhkkhhhkk',
    '...khhlhhhhhhlhhhkk',
    '..khllhhkhhhhlhkhhhk',
    '..khhhhkhhkhhhhhhkhk',
    '.kkhkhhhhhhhkhhhhhhkk',
    '.khhhhhkhhkhhhhhkhhhk',
    '..khhkkhhkffkkhhffkk',
    '..kkkkkkkffffffkfffk',
    '...kkkkksffkkfffkkfk',
    '...ksskfkkkkkkfkkkkkk',
    '...ksffkkwfkfkkkwfkfk',
    '....kskfkwfkfkfkwfkfk',
    '.....kksfkkkkfffkkkk',
    '......ksffbbffffffbk',
    '.......ksfffffkkffk',
    '........kkssffffkk',
    '.......kgksskkkk',
    '......kmmgkkkgmmgk',
    '.....kmmmmmgggmmmk',
    '.....kmmmggmmmmmgkk',
    '.....kgggkgmmmmggfsk',
    '.....ksffkgmmmggkkk',
    '.....ksffkgmmmmgk',
    '......kkkgggggggk',
    '.......kddddddddk',
    '.......kjjjdkdjjk',
    '.......kjjdk.kjjk',
    '.......kdddk.kddk',
    '.......kdddk.kddkk',
    '.......kwwwkkkwwwkk',
    '.......kkkkkkkkkkkk'
  ])
  draw('kruti',[
    '.........kkkkkk',
    '.......kkhhhhhhkk',
    '......khhlhhhhhlhk',
    '.....khhlhhhhkhhlhk',
    '....khhlhhhhhkhhhhk',
    '....khhhhhhhkfkhhhhk',
    '....khhhhhhksffkkhhk',
    '...khhhhhhksfffffkkk',
    '...khhhhhksffffffffk',
    '...khhhhksfkkkfffkkk',
    '...khhkskffffffffffk',
    '...khhkskfkkkfffkkkk',
    '...khhhskfwkkfffwkkk',
    '...khhkykffkkffffkkk',
    '...khkyykfbbffffffbk',
    '...khhkyksffffkkffk',
    '...khhhhhkssffffkk',
    '...khhhhkkysskkkhk',
    '...khhhkwyykkkywwk',
    '...khhkwyyydydyyywk',
    '...khhkyyykydyyykkyk',
    '...khhkrwwkydyyykfsk',
    '...khhksffkywwyykkk',
    '...khhksffkywwyyyk',
    '....khhkkkyyyyyyyk',
    '.....kkkyyyyyyyyyyk',
    '......krrwwrrwwrrrk',
    '.......kjjdk.kjjjk',
    '.......kdddk.kdddk',
    '.......kdddk.kdddkk',
    '.......kwwwkkkwwwkk',
    '.......kkkkkkkkkkkk'
  ])
  Object.assign(ink,{a:'#3470b3',v:'#20467e',c:'#6da1ce',t:'#f4c384',o:'#c67c43'})
  draw('sandwich',[
    '.........kkkkkkkkkkkk',
    '.......kkttttwttwttttkk',
    '.....kkttwttttttttwttttkk',
    '...kktttttwtttwttttttttttkk',
    '..kttwttttttttttttwtttttook',
    '..koooooooooooooooooooooook',
    '..kkkwwwwwwwwwwwwwwwwwwwkkk',
    '.kmmmggmmmgmmmggmmmmggmmmggk',
    '..kggkgkggrrrgggggrrrggggkk',
    '...krrrrrrrrrrrrrrrrrrrrrk',
    '..kyyyyyyyyyyyyyyyyyyyyyyyk',
    '...kksssyyyyssssssyyyysskk',
    '..kwwwwwkyykwkkkkwkyykwwwwk',
    '..kttttttkkttttttttkktttttk',
    '...koooooooooooooooooooook',
    '....kkkkkkkkkkkkkkkkkkkkk'
  ])
  draw('shirt',[
    '......kkkkkkk',
    '....kkmwkkkwmkk',
    '...kmmmwwwwwmmmk',
    '..kmmmmmmmmmmmmmk',
    '.kmmmmmmmmmmmmmmmk',
    'kmmmmmmmmmmmmmmmmmk',
    'kwwwwwwwwwwwwwwwwwk',
    '.kmmkmmmmmmmmykmmk',
    '..kkkmmmmmmmyykkk',
    '....kmmmmmmmmmk',
    '....kwwwwwwwwwk',
    '....kmmmmmmmmmk',
    '....kmmmmmmmmmk',
    '....kmmmmmmmmmk',
    '....kwwwwwwwwwk',
    '....kmmmmmmmmmk',
    '....kgggggggggk',
    '....kkkkkkkkkkk'
  ])
  draw('toy',[
    '...........vvvvvvvv',
    '.........vvcccaacaavv',
    '.......vvcaaaaaaaaaaavv',
    '.....vvacaawwaaaawwaaavvv',
    '....vaaaaawkkwaawkkwaaaavv',
    '...vaarvaawkkwaawkkwaavraaav',
    '..vaarvvaaawwaaaawwaaavvrraav',
    '.vaarrvaaaaaaawwaaaaaaavvrraav',
    '.vaarrvaaawwwwwwwwwwaaavvrraav',
    '.vaarrvaawwwwkkkkwwwwaavvrraav',
    '.vaarrvaawwwwwkkwwwwwaavvrraav',
    '..varrvaawwwwwkkwwwwwaavvrrav',
    '...vvvvaaawwwwwwwwwwaaavvvvv',
    '.......vvvaawwwwwwaavvv',
    '.........vvaaaaaaaavv',
    '........vccavvvvvvacav',
    '.......vcaavwwwwwwvaacv',
    '.......vaaavwwwwwwvaaav',
    '........vvvwwwwwwwwvvv'
  ])
  const snack=document.querySelector('.pixelSnack')
  if(snack) snack.onclick=()=>{
    const bitten=snack.getAttribute('aria-pressed')!=='true'
    snack.setAttribute('aria-pressed',String(bitten))
    snack.setAttribute('aria-label',bitten?'Restore the sandwich':'Take a bite of the sandwich')
  }
  const study=document.getElementById('study')
  if(study) study.onclick=()=>{
    const passed=study.classList.toggle('passed')
    study.classList.toggle('returned',!passed)
    study.setAttribute('aria-label',passed?'Pass the notebook from Kruti to Faiz':'Pass the notebook from Faiz to Kruti')
    study.querySelector('span').textContent=passed?'Pass it back ↔':'Pass the notebook ↔'
  }
}

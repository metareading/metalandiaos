(() => {
  'use strict';
  const registry = window.EidolonAvatars = window.EidolonAvatars || {};
  const parts = ['rim','fold','dust','book','trail','star','light'];
  // Coordinates in hundredths of an Eidolon unit. The same ranges of grains
  // form the legs, jacket, head, book and light in both poses.
  function pose(open, draw) {
    return function (home, cls, data, N, rand) {
      if (!home || !cls || !data || !Number.isInteger(N) || N<1 || typeof rand!=='function') return;
      let i=0, lines=[], length=0;
      function put(x,y,z,id,t) {
        if (i>=N) return;
        home[3*i]=x/100; home[3*i+1]=y/100; home[3*i+2]=z/100;
        cls[i]=id; data[i++]=t;
      }
      // Sample by arc length. Add volume inside a contour by drawing a
      // fraction of its grains towards a point on the front of the fabric.
      function pen(points, id=0, weight=1, fill) {
        for (let j=3;j<points.length;j+=3) {
          const x=points[j-3],y=points[j-2],z=points[j-1];
          const dx=points[j]-x,dy=points[j+1]-y,dz=points[j+2]-z;
          length+=Math.hypot(dx,dy,dz*.38)*weight;
          lines.push({x,y,z,dx,dy,dz,id,fill,end:length});
        }
      }
      function finish(fraction) {
        const first=i, end=Math.round(fraction*N);
        let j=0, start=0;
        for (;i<end;) {
          const t=(i-first+.25+rand()*.5)/(end-first), s=t*length;
          while (lines[j].end<s) start=lines[j++].end;
          const {x,y,z,dx,dy,dz,id,fill,end:limit}=lines[j];
          const u=(s-start)/(limit-start);
          const f=fill && i%3===0 ? 1-Math.sqrt(rand()) : 0;
          const sample=(a,b,k)=> (a+u*b)*(1-f)+(f ? f*fill[k] : 0)+(rand()-.5)*1.12;
          put(sample(x,dx,0),sample(y,dy,1),sample(z,dz,2)+f*5,f ? 2 : id,t);
        }
        length=0; lines=[];
      }
      if (draw) return portrait(draw,open,pen,finish,put,N);
      const seam=p=>pen(p,1,.62);
      const shell=(p,...center)=>pen(p,0,1.3,center);

      // Loose trousers, one knee forward, turned-out trainers.
      for (const side of [-1,1]) {
        const near=side<0;
        const x=open ? (near ? -28 : 18) : (near ? -32 : 7);
        const z=near ? 5 : -8, k=open ? (near ? -23 : 12) : (near ? -18 : 6);
        const hip=open ? -6 : -12;
        shell([hip+side*22,-14,z,hip+side*23,-34,z,k+side*9,-53,z+4,
          k+side*10,-60,z+4,x+side*6,-83,z,x+side*8,-90,z+2,x+side*6,-94,z,
          x-side*6,-94,z,x-side*8,-89,z+3,x-side*6,-85,z,k-side*8,-59,z+5,
          hip+side,-32,z+4,hip,-26,z+6],k,-54,z+13);
        seam([k+side*8,-54,z+6,k-side*5,-58,z+12,k+side*4,-60,z+7]);
        seam([x-side*6,-87,z+4,x+side*6,-90,z+6]);
        const toe=near && open ? -1 : 1;
        pen([x-6*toe,-94,z,x-8*toe,-102,z,x-6*toe,-105,z,x+15*toe,-105,z+10,
          x+17*toe,-102,z+9,x+14*toe,-99,z+9,x+6*toe,-96,z+5,x+5*toe,-93,z]);
        seam([x-7*toe,-101,z+2,x+13*toe,-102,z+12]);
      }
      finish(.235);

      if (open) {
        shell([-18,61,0,-18,53,0,-29,49,-6,-37,43,-5,-43,26,0,-46,6,6,
          -42,-2,14,-33,-4,18,-28,1,16,-30,-12,7,-27,-18,6,-7,-20,11,
          15,-18,6,18,-12,6,17,1,15,25,-4,18,33,-2,15,37,5,8,32,31,0,
          26,43,-4,17,49,-6,0,53,0,0,63,0],-5,23,14);
        // Bunched hood, drawstrings, ribbing and hands under the covers.
        pen([-27,47,-6,-32,56,-8,-28,60,-8,-18,58,-4,-11,52,10,-4,42,16,
          7,51,9,10,57,-4,18,55,-8,20,47,-6]);
        seam([-30,53,0,-18,47,10,-4,42,16,15,50,5]);
        seam([-12,46,16,-14,31,17,-13,28,17]);
        seam([2,46,16,4,32,17]);
        seam([-29,-12,9,-7,-15,14,17,-12,8]);
        for (const s of [-1,1]) {
          const x=-5+s*34;
          pen([x+s*6,7,23,x+s*4,2,30,x,0,34,x-s*7,1,34,x-s*10,5,35,x-s*5,7,36]);
        }
      } else {
        shell([-36,-15,0,-40,1,0,-44,23,-2,-42,39,-4,-35,50,-6,-21,56,-5,
          -6,54,4,5,43,9,6,27,6,10,2,5,10,-12,7,7,-18,5,-12,-20,8,-36,-15,0],-17,14,15);
        pen([-44,31,-5,-52,36,-9,-49,48,-10,-39,56,-10,-24,57,-5,-14,50,7,0,40,12,1,28,15]);
        seam([-47,48,-4,-35,48,1,-17,54,4]);
        seam([-40,-9,4,-12,-15,9,9,-12,7]);
        shell([-8,42,0,8,34,2,18,16,6,34,24,10,39,14,15,19,3,14,13,2,13,
          6,5,13,-8,25,11],11,13,15);
        seam([30,21,10,35,12,16]);
        pen([34,24,10,39,27,12,44,29,18,40,23,21,46,20,20,40,14,17,37,14,15]);
        shell([-21,43,9,-30,37,12,-36,15,18,-33,1,23,-18,-9,27,-10,0,27,
          -21,10,25,-14,27,20],-24,18,26);
      }
      finish(.45);

      // Profile turns from the phone up to the sky. Rotate around the ear.
      const angle=open ? .14 : -.86, a=Math.cos(angle), b=Math.sin(angle);
      function head(p,id,weight,fill) {
        const q=[];
        for (let j=0;j<p.length;j+=3) {
          const x=p[j], y=p[j+1];
          q.push((open ? -10 : 6)+x*a-y*b,(open ? 77 : 61)+y*a+x*b,p[j+2]+(open ? 0 : 7));
        }
        pen(q,id,weight,fill);
      }
      head([-10,-12,-3,-5,-17,5,5,-21,9,11,-20,8,13,-14,8,15,-11,8,
        15,-8,8,19,-7,7,15,0,8,16,4,7,13,11,6,3,16,7,-14,8,1,-15,-6,0],
        0,1.55,open ? [-7,74,20] : [7,60,25]);
      head([-15,-11,0,-20,-2,0,-19,8,1,-22,9,0,-15,15,0,-17,18,0,-8,19,2,
        -3,23,1,-2,20,2,9,21,1,16,17,5,20,11,6,14,13,7,17,7,9,7,11,14,
        0,4,17,0,8,18,-6,-1,17,-9,1,15,-10,-7,9,-15,-11,0],
        0,1.55,open ? [-12,88,16] : [10,73,25]);
      head([-7,-1,15,-10,1,12,-12,-1,12,-9,-7,13,-6,-6,14],1,.85);
      head([-18,4,9,-9,12,16,4,16,15],1,.75);
      head([6,1,16,12,2,12,10,0,13],1,1.3);
      finish(.63);

      if (open) {
        for (const s of [-1,1]) {
          const page=(y,z,id)=>pen([-5,y,z,-5+s*11,y+7,z-2,-5+s*23,y+10,z-4,
            -5+s*41,y+11,z-8],id,1.5);
          page(20,29,3); page(-6,39,3); page(-2,38,1);
          const x=-5+s*41;
          pen([x,31,21,x,5,31,x+s*3,5,32,x+s*2,26,23],3,1.35);
          pen([-5,20,29,-5+s*8,29,29,-5+s*22,34,24,x,31,21],1);
          seam([-5+s*10,10,37,-5+s*23,15,32,-5+s*34,16,30]);
        }
        pen([-5,20,29,-5,-6,39],3,1.5);
        pen([2,-2,39,2,-14,38,5,-11,38,8,-13,38,8,1,38],1);
      } else {
        pen([-35,19,17,-11,14,19,-5,-21,21,-30,-17,19,-35,19,17,
          -40,17,12,-35,-19,15,-30,-17,19],3,1.6);
        pen([-35,-19,15,-10,-24,16,-5,-21,21],3,1.25);
        seam([-31,16,19,-26,-17,20]);
        pen([-15,-20,19,-14,-30,21,-11,-27,21,-8,-29,21,-10,-21,18],1);
        pen([-17,-9,26,-11,-14,26,-6,-13,26,-3,-7,25,-6,-3,26,-11,0,28],0);
      }
      finish(open ? .815 : .77);
      function scatter(end) {
        for (;i<Math.round(end*N);) {
          const j=Math.floor(rand()*.63*N)*3;
          put(home[j]*100+rand()*5-2,home[j+1]*100+rand()*5-2,home[j+2]*100+6,2,rand());
        }
      }
      if (!open) scatter(.815);
      if (i<N) put(open ? -5 : 47,open ? 20 : 32,open ? 30 : 15,6,0);
      if (open) {
        // A quill grows from the gutter. Its tip traces the eight scenes.
        pen([-5,20,30,17,36,26,39,56,20,53,76,15,59,91,12],4,1.15);
        pen([21,40,25,25,55,22,32,65,21,32,58,21,40,74,19,59,91,12,
          57,70,16,53,62,18,46,59,19,52,58,20,41,48,22,21,40,25],4);
        const sky=[59,91,12,47,112,4,24,126,-4,-3,132,-10,-32,131,-13,-60,122,-9,-80,104,0,-88,79,10];
        pen(sky,4,.65);
        finish(.945);
        const first=i;
        for (;i<N;) {
          const n=i-first, k=n%8, j=k*3;
          const r=n<8 ? 0 : rand()**2*5, axis=n%3;
          put(sky[j]+(axis ? 0 : r*rand()*(n%2 ? 1 : -1)),sky[j+1]+(axis ? r*(axis-1.5)*2 : 0),
            sky[j+2],n<8 ? 5 : 4,k/7);
        }
      } else {
        // Scattered light from the hoodie and the phone joins the trail.
        scatter(.918);
        for (;i<Math.round(.95*N);) {
          const u=rand();
          const x=47+rand()*10-5, y=33+u*18-9;
          put(x+(y-33)*.46,y-(x-47)*.22,15+(47-x),2,u);
        }
        pen([37,24,20,46,44,20,57,41,11,48,21,11,37,24,20],3);
        seam([49,41,17,53,40,14]);
        finish(1);
      }
    };
  }
  registry.teen = {
    before:pose(false), now:pose(true), parts,
    label:'МетаТийн — от приведен над телефона тийнейджър до герой с отворена книга и осем звезди',
    cards:[
      {title:'Преди', line:'„Кой пише?“',
        path:'M10 3h12q2 0 2 2v22q0 2-2 2H10q-2 0-2-2V5q0-2 2-2ZM14 6h4M15 26h2'},
      {title:'Сега', line:'Всеки тийн пише своята история като герой.',
        path:'M16 12Q10 7 3 8v16q7-1 13 4 6-5 13-4V8q-7-1-13 4v16M7 13l5 2m-5 2 5 2m13-6-5 2m5 2-5 2'},
      {title:'Осемте сцени', line:'От „Кой пише“ до „Героят се връща променен“.',
        path:'M5 28 21 9M9 23Q8 8 27 3l-2 11-6 2 3 1q-3 5-13 6ZM6 3q0 4-4 4 4 0 4 4 0-4 4-4-4 0-4-4ZM25 20v8m-4-4h8'}
    ]
  };

  // Draw in local xy planes, from the back of a coat to the hands and the
  // object in front. Keep the brightest points at the same end of the morph.
  function portrait(draw,now,pen,finish,put,N) {
    const lights=[];
    function line(p,z=0,id=0,w=1,fill) {
      const q=[];
      for(let j=0;j<p.length;j+=2) q.push(p[j],p[j+1],z);
      pen(q,id,w,fill);
    }
    const cloth=(p,x,y,z=0)=>line(p,z,0,1.3,[x,y,z+11]);
    const fold=(p,z=9)=>line(p,z,1,.65);
    const prop=(p,z=20,w=1.35)=>line(p,z,3,w);
    const ray=(p,z=16,w=1)=>line(p,z,4,w);
    const light=(x,y,z=20,soft=false)=>lights.push([x,y,z,soft?7:6,0]);
    const star=(x,y,z,t=0)=>lights.push([x,y,z,5,t]);
    function oval(x,y,a,b=a) {
      const p=[];
      for(let i=0;i<=36;i++) p.push(x+a*Math.cos(i*Math.PI/18),y+b*Math.sin(i*Math.PI/18));
      return p;
    }
    // Pivot about the ear. Hair, headwear and gaze follow the same turn.
    function face(x,y,angle,size,hair,locks,dir=1) {
      const a=Math.cos(angle)*size,b=Math.sin(angle)*size;
      function turn(p) {
        const q=[];
        for(let i=0;i<p.length;i+=2) q.push(x+dir*(p[i]*a-p[i+1]*b),y+p[i]*b+p[i+1]*a);
        return q;
      }
      cloth(turn([-10,-12,-4,-15,6,-20,11,-19,12,-14,14,-12,13,-9,17,-8,
        14,-2,15,2,13,9,10,13,-3,15,-14,6,-13,-6]),x,y,3);
      cloth(turn(hair),x-dir*5,y+7,6);
      if(locks) fold(turn(locks),14);
      line(turn([5,1,11,2,9,0]),14,1,1.3);
      fold(turn([-4,-2,-7,0,-9,-3,-5,-8,-3,-6]),13);
    }
    function boot(x,y,s=1,z=1) {
      line([x-7*s,y+10,x-8*s,y+2,x-6*s,y,x+16*s,y,x+17*s,y+3,x+14*s,y+6,x+6*s,y+9,x+5*s,y+13],z);
      fold([x-7*s,y+4,x+13*s,y+3],z+3);
    }
    draw({now,line,cloth,fold,prop,ray,light,star,oval,face,boot,finish});
    const n=Math.min(N,lights.length);
    finish(1-n/N);
    for(let i=0;i<n;i++) put(...lights[i]);
  }
  const symbols=['rim','fold','dust','prop','symbol','star','light','focus'];
  function add(role,label,title,lines,paths,draw) {
    const cards=['Преди','Сега',title].map((title,i)=>({title,line:lines[i],path:paths[i]}));
    registry[role]={before:pose(false,draw),now:pose(true,draw),parts:symbols,label,cards};
  }

  add('man','МеттаМъж — от тежкия товар до върха със слънчев компас','Компасът',[
    'Какво Ви тежи по пътя?',
    'Вече виждате хоризонта.',
    'Кой от осемте лъча Ви води?'
  ],[
    'M5 26V12q0-5 5-5h12q5 0 5 5v14H5ZM12 7V4h8v3M5 14q11 6 22 0M16 15v6',
    'M2 25 12 9l8 13 3-6 7 9ZM8 15l4 2 3-3M12 9V3l8 2-8 2',
    'M16 5a11 11 0 1 0 .1 0ZM10 22l4-8 8-4-4 8ZM16 2v5m0 18v5M2 16h5m18 0h5'
  ],({now,line,cloth,fold,prop,ray,light,star,oval,face,boot,finish})=>{
    if(now) {
      // The forward foot rests on the ridge, the coat blows to the left.
      cloth([-46,-26,-55,-43,-52,-68,-39,-68,-36,-50,-15,-35],-43,-46,-6);
      boot(-46,-79,-1,-5);
      cloth([-24,-33,-17,-53,-11,-85,2,-85,3,-58,7,-34],-7,-62,3);
      fold([-17,-55,-5,-58,1,-57]);
      boot(-5,-96);
      line([-88,-105,-71,-94,-62,-81,-36,-79,-28,-87,-17,-89,-11,-97,16,-96,33,-88,54,-91,76,-105],-4);
      fold([-71,-94,-51,-89,-41,-92,-29,-87,-35,-101],-3);
      fold([16,-96,37,-100,54,-91],-3);
      finish(.2);
      cloth([-30,64,-46,55,-55,44,-68,18,-64,10,-49,-4,-41,3,-53,18,-44,32,
        -40,9,-45,-9,-59,-28,-38,-36,-20,-34,-15,-27,-12,-38,14,-35,7,5,
        10,34,21,21,38,28,34,40,25,38,11,55,-7,64],-16,14);
      fold([-45,36,-39,8,-17,4,7,7,9,37]);
      fold([-28,57,-19,37,-18,8,-16,-25]);
      fold([-33,-3,-44,-26]); fold([-7,4,3,-31]);
      line([-30,63,-33,72,-5,71,-5,62,-17,56,-30,63],5);
      cloth([-29,71,-35,79,-34,86,-39,93,-32,92,-34,101,-26,98,-22,105,-19,101,
        -9,104,-4,100,2,98,-2,94,-1,88,2,83,-2,81,-6,72],-17,87,1);
      fold([-31,88,-22,94,-13,92,-8,96]);fold([-29,80,-24,83,-17,78,-10,84]);
      finish(.59);
      prop([54,-91,39,47,37,51,39,55,43,54,44,50,42,46,54,-91],14,1);
      line([35,39,40,43,45,41,46,34,43,31,37,30],19);
      light(40,52,15);
      const x=51,y=96;
      ray(oval(x,y,23),-17,1.15);
      ray(oval(x,y,10),-16,.84);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4, c=Math.cos(a),s=Math.sin(a), r=i%2 ? 33 : 41;
        ray([x+11*c-4*s,y+11*s+4*c,x+r*c,y+r*s,x+11*c+4*s,y+11*s-4*c,x,y],-14,1.12);
      }
      star(x,y,-12);
    } else {
      cloth([-42,-27,-43,-57,-60,-93,-46,-95,-23,-58,-8,-33],-34,-56,-5);
      boot(-53,-105,1,-6);
      cloth([-22,-33,2,-57,0,-94,14,-95,20,-53,3,-22],5,-57,3);
      boot(7,-105);
      finish(.2);
      cloth([-53,-26,-41,-6,-37,16,-22,36,-7,43,13,39,26,23,14,9,3,-4,-1,-12,
        7,-30,-24,-39,-27,-31,-33,-37,-53,-26],-20,2);
      fold([-40,-3,-19,-12,0,-14]);fold([-33,-9,-42,-26]);
      cloth([-12,24,-14,4,9,-12,44,0,40,11,11,3,5,24],-1,12,15);
      line([40,11,45,15,51,13,51,6,44,0],20);
      face(29,35,-.84,.93,[-11,-11,-16,-9,-19,3,-16,10,-20,13,-12,14,-7,20,
        -2,18,8,20,16,13,13,7,9,10,1,6,-5,0,-11,-11],[-16,4,-6,12,3,14]);
      finish(.59);
      cloth([-44,2,-63,8,-70,27,-58,52,-34,67,-18,64,1,47,-24,31,-44,2],-40,36,-9);
      prop([-63,11,-53,35,-29,56,-22,54,-46,30,-56,8],0,1);
      prop([-37,8,-44,22,-33,39,-17,46,2,44,22,25,24,17,17,12,7,23],7,1);
      fold([-65,24,-47,23,-29,30,-14,42,-7,50],2);
      prop([-66,41,-31,73,-25,78,-27,86,-35,91,-44,90,-78,58],-6);
      prop(oval(-73,50,11,10),0);fold(oval(-73,50,5));
      prop([49,23,58,-105],15,1.7);
    }
  });

  add('reader','Метачетене — от натежалите страници до цяла страница в един поглед','Паметта',[
    'Губите ли нишката между редовете?',
    'Погледът Ви обхваща цяла страница.',
    'Каква история запомнихте?'
  ],[
    'M6 4h16l4 4v17H6zM22 4v5h4M10 13h12m-12 4h12m-12 4h7M3 8v20h20',
    registry.teen.cards[1].path,
    'M2 16q14-18 28 0-14 18-28 0ZM16 10a6 6 0 1 0 .1 0ZM16 15v2'
  ],({now,line,cloth,fold,prop,ray,light,star,oval,face,boot,finish})=>{
    // A long scholarly gown, sash and an oversize turned-back cuff.
    boot(-42,-105,-1,-4); boot(-9,-105);
    cloth([-45,-10,-52,-36,-57,-73,-65,-92,-48,-96,-39,-92,-29,-95,-16,-92,
      1,-95,7,-90,-2,-66,-3,-34,-10,-12],-28,-59);
    fold([-42,-22,-42,-58,-51,-84]); fold([-14,-24,-9,-64,-11,-92]);
    line([-27,-20,-31,-69,-38,-92],8);fold([-23,-20,-24,-74,-19,-92]);
    finish(.18);
    if(now) {
      cloth([-37,54,-54,44,-61,34,-66,12,-56,-4,-42,-10,-44,-17,-24,-21,
        -9,-16,-6,9,-10,40,-20,51,-19,60],-33,19);
      line([-40,47,-37,55,-18,53,-10,45,-15,39,-24,42,-21,23,-25,10],11);
      fold([-35,47,-28,28,-30,18]);fold([-43,-11,-27,-14,-9,-10]);
      cloth([-48,37,-50,20,-42,15,-18,17,-12,-6,-34,-10,-51,-9,-63,3,-61,22],-43,3,10);
      prop([-19,17,-10,19,-6,-4,-13,-7,-19,17],18,1);
      fold([-49,12,-26,10,-16,13]);fold([-52,7,-34,4,-21,7]);
    } else {
      cloth([-41,-15,-51,-2,-56,20,-49,36,-38,47,-18,50,5,43,13,34,10,23,
        -3,3,-10,-17,-24,-20,-41,-15],-23,13);
      line([-22,48,-5,39,9,24,2,16,-11,27,-16,11,-22,4],10);
      fold([-44,-10,-28,-14,-9,-11]);
      cloth([-26,34,-33,22,-34,7,-16,-8,2,-13,-5,-34,-24,-29,-45,-16,-53,-6,-48,20],-34,-4,11);
      prop([1,-12,10,-15,2,-37,-6,-34,1,-12],17,1);
      fold([-43,13,-41,1,-32,-9,-8,-21]);fold([-43,-7,-28,-20,-9,-26]);
    }
    face(now?-28:13,now?70:40,now?.24:-.81,1.04,
      [-11,-21,-17,-22,-15,-18,-21,-13,-18,-10,-20,-4,-18,7,-13,15,-4,19,6,18,
       13,14,16,6,10,10,2,6,-3,-3,-3,-12,-8,-20,-11,-21],
      [-15,-14,-12,-6,-14,2,-9,10,1,14]);
    finish(now?.51:.63);
    // Seen in perspective, the fore edge sags until the reader looks up.
    const book=(x,y,sag)=>{
      for(const s of [-1,1]) {
        const a=x+s*43,b=y+12+s*sag;
        prop([x,y,x+s*10,y+8+s*sag*.35,x+s*22,y+12+s*sag*.6,a,b,
          a+6,b+22,x+s*20+5,y+35+s*sag*.6,x+6,y+23,x,y],24);
        prop([x,y+4,x+s*16,y+14+s*sag*.5,a+1,b+3],26,.88);
        fold([x+4,y+19,x+s*20+4,y+29+s*sag*.6,a+4,b+15],25);
        if(!now) {
          prop([x,y-6,x+s*16,y+3+s*sag*.48,a-2,b-6,a,b],24);
          fold([x+3,y+13,x+s*21,y+24+s*sag*.6,a+2,b+10],24);
        }
        line([a+4,b+6,a+6,b,a,b-5,a-7,b-4,a-9,b,a-3,b+3],29);
      }
    };
    if(!now) {
      book(28,-44,-14);
      line([5,-36,12,-41,20,-43,26,-41,25,-36,17,-34,9,-20],29);
      fold([23,-47,27,-61,30,-58,34,-64,31,-48],26);
      return;
    }
    book(20,-8,3);
    line([-7,-1,2,-6,11,-7,16,-4,12,0,4,0,-9,11],25);
    finish(.72);
    light(26,16,26);
    for(let i=-1;i<=1;i++) {
      const k=i*9;
      ray([26+1.6*k,18,42+k,31,55+k,42,59+k,53,56+k,63,46+.5*k,79],20-i*6,1.19);
    }
    const x=45,y=100;
    for(const s of [-1,1]) ray([0,y,14,y+s*12,29,y+s*19,x,y+s*22,61,y+s*19,76,y+s*12,90,y],4,1.35);
    ray(oval(x,y,20),6,1.32);
    ray(oval(x,y,10,20),8,.8);
    ray(oval(x,y,20,6),10,.7);
    star(x,y,12);
  });

  add('writer','Метаписане — от празния лист до перо, което изписва ключ','Ключът',[
    'Откъде да започнете?',
    'Първото Ви изречение вече е на листа.',
    'Какво отключват думите Ви?'
  ],[
    'M6 3h13l7 7v19H6zM19 3v7h7',
    'M4 28 20 12M9 23Q8 7 28 4l-3 10-6 2 3 2q-4 5-13 5ZM14 28h13',
    'M11 5a7 7 0 1 0 .1 0ZM16 17l11 11m-5-5-4 4m7-1-2 2M9 10l2 2'
  ],({now,line,cloth,fold,prop,ray,light,star,oval,face,boot,finish})=>{
    // Vermeer's beret, slashed doublet, gathered breeches and stockings.
    for(const s of [-1,1]) {
      const k=-24+s*20, x=k+(now?s*9:4);
      cloth([k-8,-47,k-9,-61,x-5,-96,x+5,-96,k+7,-67,k+7,-47],k,-61,s*4);
      boot(x,-105,now?s:1,s*4);
      fold([k-8,-55,k,-57,k+7,-55]);
      cloth([-24+s*20,0,k+s*11,-14,k+s*16,-31,k+s*12,-45,k+s*6,-51,k-s*7,-50,
        k-s*14,-42,-24,-23],k,-29);
      fold([k,-7,k+s*6,-28,k+s*2,-43]);
    }
    finish(.225);
    const x=now?-26:-9,y=now?76:65;
    cloth([-45,-3,-43,16,-53,35,-51,47,x-9,y-17,x+5,y-15,4,43,-3,14,-3,-5,-26,-10,-45,-3],-24,24);
    line([-44,4,-21,-1,-4,2],10);
    for(let i=0;i<4;i++) fold([-46+12*i,43,-41+i*10,28,-34+i*7,8]);
    line([x-14,y-19,x-7,y-12,x+11,y-20,x+7,y-29,x-14,y-19],16);
    face(x,y,now?.08:-.6,1,[-10,-19,-22,-22,-18,-12,-19,4,-12,14,9,16,14,9,4,9,-3,1,-1,-7,-5,-19],
      [-18,-16,-13,-5,-13,4,-8,9]);
    cloth([x-20,y+4,x-26,y+11,x-23,y+17,x-15,y+20,x-8,y+24,x+6,y+22,x+20,y+16,
      x+21,y+12,x+13,y+8,x-9,y+6,x-20,y+4],x,y+15,13);
    finish(.47);
    cloth([-49,47,-61,38,-62,21,-67,6,-60,-5,-44,0,-43,18],-53,21,-4);
    if(now) {
      prop([-69,13,-39,19,-34,-19,-61,-26,-69,13],14);
      fold([-61,8,-44,12,-60,5,-45,8],16); fold([-59,0,-46,3],16);
      line([-64,-5,-55,-2,-51,-7,-55,-13,-62,-13,-65,-9],19);
      cloth([-4,47,5,39,7,21,15,28,24,19,13,4,5,3,-7,7,-14,22],1,17,14);
      fold([-10,18,-6,10,3,7,9,13,5,23]);
      line([14,27,17,36,22,37,29,30,27,23,23,20],21);
      finish(.66);
      // The nib describes a loop, then the teeth and bow of the key.
      prop([36,19,15,47,9,68,6,88],24,1.1);
      prop([17,41,24,55,23,63,19,60,21,70,15,79,6,88,3,72,5,61,11,56,
        7,57,11,46,17,41],23);
      light(36,19,24);
      const ink=[36,19,45,14,59,13,73,18,80,27,79,36,72,43,61,45,52,43,45,37,46,30,
        54,27,66,33,78,44,84,54,82,63,76,71];
      ray(ink,19,1.15);
      ray([76,71,68,61,62,66,66,71,61,75,57,70,51,75,58,83,36,101,
        41,107,81,75,76,71],15,1.4);
      ray(oval(25,115,19),15,1.45);
      ray(oval(25,115,10),15,1.2);
      star(16,123,15);
    } else {
      prop([-56,28,-16,34,-8,-16,-47,-23,-56,28],21,1.65);
      prop([-56,28,-60,24,-51,-26,-12,-19,-8,-16],18,.86);
      line([-59,5,-52,10,-44,8,-48,4,-43,2,-44,-4,-54,-6,-58,0],26);
      cloth([3,40,16,25,18,4,32,-7,24,-18,8,-11,0,-6,-5,18],9,8,12);
      fold([16,1,8,-7,5,-5]);
      line([30,-6,35,-5,41,-10,38,-19,32,-22,24,-16],19);
      finish(.81);
      prop([24,-48,37,-12,50,14,64,32],22);
      prop([41,-2,40,11,45,22,48,20,49,28,65,41,65,25,62,16,55,13,61,13,55,5,41,-2],22);
      fold([46,8,55,10,57,14]); fold([53,19,60,21]);
    }
  });

  add('storyteller','ТРИП — от угасналия фенер до път с три светлини','Три светлини',[
    'Помните ли началото на Вашата история?',
    'В ръцете Ви светва фенер.',
    'Къде ще Ви отведе третата светлина?'
  ],[
    'M6 11h20L16 4 6 11Zm2 1 2 14h12l2-14M7 28h18M3 4l26 24',
    'M5 11h22L16 4 5 11Zm3 1 2 14h12l2-14M7 28h18M16 14v8m-4-4h8',
    'M5 27c27-3 26-9 12-10S6 8 23 5M6 24v6m-3-3h6m4-10h8m-4-4v8m6-19v6m-3-3h6'
  ],({now,line,cloth,fold,prop,ray,light,star,oval,boot,finish})=>{
    const x=now?-26:-11;
    boot(x-14,-105,-1);boot(x+16,-105);
    // A broad travelling cloak. One hand gathers the two lapels.
    cloth([x-13,56,x-31,44,x-39,27,x-44,-19,x-46,-66,x-61,-92,x-46,-97,
      x-34,-93,x-18,-97,x-7,-89,x+17,-94,x+31,-90,x+40,-93,x+31,-56,
      x+27,-21,x+25,12,x+29,39,x+15,54],x,-17,-5);
    line([x-19,50,x-10,23,x+1,-1,x+20,50],9);
    fold([x-26,32,x-20,14,x-6,-3,x-19,-50,x-33,-92]);
    fold([x+21,28,x+5,-6,x+7,-57,x+14,-93]);
    fold([x-33,-18,x-37,-70,x-44,-86]);fold([x-6,-12,x-7,-89,x+3,-49]);
    cloth([x-31,33,x-39,10,x-38,-7,x-32,-12,x-18,-11,x-4,2,x-12,13,x-25,8,x-22,21],x-23,1,13);
    line([x-11,13,x-5,20,x+4,25,x+7,23,x+1,17,x+7,19,x+6,10,x-4,2],19);
    finish(.34);
    // Frontal portrait. Separate the two curtains of curls from the beard.
    const y=now?73:63;
    for(const s of [-1,1]) {
      function side(p,z=6,id=0,w=1){
        line(p.map((v,i)=>i%2?y+v:x+s*v),z,id,w);
      }
      side([0,17,7,13,13,7,14,-4,12,-13,9,-20,0,-25],6,0,1.3);
      side([0,17,4,22,12,20,17,14,20,4,19,-2,23,-9,21,-13,27,-22,27,-29,32,-35,
        27,-36,23,-34,19,-38,15,-32,15,-26,11,-22,13,-13],8,0,1.14);
      side([5,17,13,12,16,2,15,-6,19,-14,17,-20,23,-29,22,-34],13,1,.82);
      side([3,1,9,2,6,0],14,1);
      side([0,-9,4,-10,7,-12],13,1,.87);
      side([0,-13,4,-13,6,-12],12);
      side([12,-12,6,-19,0,-21],9,1,.7);
    }
    fold([x,y,x-2,y-6,x+2,y-6,x,y-4],12);
    finish(.57);
    const a=now?44:42,b=now?12:-48;
    if(now) {
      cloth([0,43,9,36,13,25,27,51,38,46,25,13,15,7,7,9,-2,21],15,21,5);
      line([27,51,31,55,36,54,38,48,31,46],10);
    } else {
      cloth([14,38,25,28,30,7,36,-4,23,-9,12,5,7,23],21,14,5);
    }
    line([a-13,b+40,a-7,b+47,a+2,b+47,a+5,b+43,a+3,b+37,a-3,b+37,a-7,b+34],17);
    const lamp=(p,w=1)=>prop(p.map((v,i)=>v+(i%2?b:a)),16,w);
    lamp([-10,24,-10,32,-6,40,0,42,7,39,11,31,10,24],.85);
    lamp([-19,16,0,29,19,16,-19,16,-14,12,14,12,19,16],1.28);
    lamp([-16,15,-12,-15,12,-15,16,15,-16,15],1.25);
    lamp([-11,-15,-16,-20,16,-20,11,-15],1.36);
    lamp([-10,12,-7,-15,7,-15,10,12],.86);
    if(now) {
      finish(.77);
      light(a,b,21);
      prop([44,4,39,9,40,14,45,21,45,15,49,11,48,7,44,4],19,1);
      // The outside edges converge at the distant beacon.
      const track=[[48,12,6],[71,19,8],[85,32,9],[87,46,9],[81,58,8],[64,69,7],
        [45,76,6],[36,85,5],[36,94,5],[43,102,4],[62,109,3],[74,118,2],[77,126,1],[72,135,0]];
      for(const s of [-1,0,1]) {
        const p=[];
        track.forEach(([x,y,r],i)=>{
          const [u,v]=track[Math.max(0,i-1)], [a,b]=track[Math.min(track.length-1,i+1)];
          const k=s*r/Math.hypot(a-u,b-v);
          p.push(x+k*(b-v),y-k*(a-u));
        });
        ray(p,12+s*5,s?1:.68);
      }
      star(87,46,12,0); star(35,91,12,.5); star(72,135,12,1);
    }
  });

  add('mother','МетаРодител — майка и дете се хващат за ръце и двете сърца светват','Двете сърца',[
    'Кога за последно се чухте истински?',
    'Детето Ви поема ръката Ви.',
    'От Вашето сърце светва и детското.'
  ],[
    'M10 6a4 4 0 1 0 .1 0ZM3 26q0-10 7-10t7 10M24 13a3 3 0 1 0 .1 0ZM19 26q0-6 5-6t5 6',
    'M2 14l6 1 5-5 5 1 5 4 7-2M3 19l7 1 7 5 6-7-7-5-4 3-2-2 4-4M23 18l6 1',
    'M15 22Q0 14 4 8q4-5 10 1 5-5 9-1 2 2 0 6M22 27q-11-8-6-12 3-2 6 2 3-4 6-2 5 4-6 12Z'
  ],({now,line,cloth,fold,prop,ray,light,star,oval,face,finish})=>{
    const x=now?-34:-49, c=now?50:63;
    // The full skirt and the child's short trousers share a ground line.
    const dress=[x-20,14,x-22,-12,x-29,-61,x-40,-99,x-26,-104,x-20,-101,x-7,-105,
      x+7,-102,x+21,-104,x+33,-99,x+24,-58,x+17,13];
    cloth(dress,x,-51,-2);
    fold([x-9,7,x-16,-55,x-26,-97]);fold([x-3,11,x-6,-60,x-9,-99]);
    fold([x+9,8,x+13,-53,x+21,-99]);
    line([x-19,18,x-4,14,x+17,17,x+17,11,x,9,x-20,12,x-19,18],6);
    cloth([x-19,15,x-22,39,x-25,50,x-10,58,x-10,70,x+7,68,x+8,58,x+23,50,x+17,15],x,38);
    fold([x-18,54,x-10,49,x,47,x+16,53]);
    cloth([x-18,54,x-29,52,x-33,42,x-29,31,x-33,7,x-32,-12,x-24,-11,
      x-21,6,x-16,29,x-17,39],x-24,28,2);
    fold([x-29,30,x-17,28]);
    line([x-32,-12,x-31,-20,x-28,-25,x-24,-23,x-23,-17,x-25,-11],5);
    if(now) {
      cloth([-18,54,-8,51,-4,45,-5,35,-1,18,11,2,4,-4,-12,14,-17,31,-21,41],-10,31,2);
      fold([-16,30,-5,34]);
      line([4,-4,8,-10,13,-13,18,-8,16,-3,11,2],8);
    } else {
      cloth([-33,55,-24,51,-21,42,-25,30,-20,8,-22,-12,-30,-12,-32,7,-36,27,-37,38],-28,32,1);
      fold([-36,28,-25,30]);
      line([-30,-12,-31,-21,-28,-25,-24,-23,-22,-12],4);
    }
    const dir=now?1:-1;
    face(x+dir*6,82,now?-.49:-.08,.97,[-9,-13,-16,-7,-19,1,-17,10,-10,17,-2,19,
      7,16,14,9,4,8,-3,4,-3,-5,-9,-13],[-15,-4,-11,4,0,13,7,13],dir);
    cloth(oval(x-dir*15,now?101:94,10,9),x-dir*16,99,3);
    fold([x-dir*22,100,x-dir*15,104,x-dir*9,99]);
    finish(.52);
    for(const s of [-1,1]) {
      const k=c+s*11,a=c+s*(now?16:10);
      cloth([k-5,-70,k-6,-80,a-4,-98,a+5,-98,k+6,-79,k+5,-70],k,-83,s*4);
      line([a-s*5,-97,a-s*5,-105,a+s*12,-105,a+s*11,-101,a+s*4,-97],s*4);
      line([c,-62,k-s*6,-75,k+s*7,-74,c+s*15,-53],s*4);
    }
    cloth([c-15,-54,c-13,-29,c-17,-18,c-6,-12,c-6,-6,c+5,-6,c+6,-13,
      c+16,-18,c+13,-35,c+16,-54,c,-56,c-15,-54],c,-34);
    fold([c-8,-14,c,-18,c+7,-14]);
    cloth([c+15,-18,c+23,-28,c+24,-48,c+18,-48,c+13,-33],c+19,-30);
    line([c+18,-48,c+19,-55,c+24,-57,c+26,-54,c+24,-48],6);
    if(now) {
      cloth([38,-15,28,-13,19,-6,14,-12,24,-21,35,-27],30,-18);
      line([19,-6,15,-3,10,-5,10,-9,14,-12],11);
      fold([26,-20,31,-13]);
    } else {
      cloth([47,-18,41,-26,39,-47,45,-48,50,-31],45,-32);
      line([39,-47,39,-53,43,-56,46,-53,45,-48],4);
    }
    face(c-dir*2,5,now?.44:-.18,.79,[-12,-11,-19,-6,-17,0,-21,4,-17,8,-18,14,-10,15,-7,21,
      1,18,7,21,12,16,19,13,14,6,9,10,8,6,3,7,-2,-2,-6,0,-9,-8,-12,-11],null,-dir);
    if(now) finish(.83);
    function heart(a,b,r,outline) {
      const p=[0,.53,-.36,.91,-.73,.87,-1,.54,-.99,.15,-.82,-.22,0,-1,.82,-.22,
        .99,.15,1,.54,.73,.87,.36,.91,0,.53];
      outline(p.map((v,i)=>v*r+(i%2?b:a)),16,now?1.64:.72);
    }
    heart(x,32,13,now?prop:fold);
    if(now) {
      light(x,32,18);
      finish(.897);
      ray([-24,26,-18,18,-8,5,12,-7,21,-18,31,-25,42,-29],15,1.15);
      star(c,-32,18,1);
    }
    heart(c,-32,9,now?ray:fold);
  });

  add('director','И4 · FrAIday — режисьорка вдига празен кадър и в него се събират осем герои','Осемте герои',[
    'Кого искате да видите в кадъра?',
    'Вие избирате гледната точка.',
    'Виждате ли и осемте герои?'
  ],[
    'M3 9V5h6m14 0h6v4M3 23v4h6m14 0h6v-4',
    'M3 6h26v20H3ZM3 10h26M3 22h26M8 6v4m5 0V6m6 0v4m5 0V6M8 22v4m5 0v-4m6 0v4m5 0v-4',
    'M3 6h26v20H3ZM7 13v1m6-1v1m6-1v1m6-1v1M7 18v1m6-1v1m6-1v1m6-1v1'
  ],({now,line,cloth,fold,prop,ray,light,star,oval,face,finish})=>{
    // Narrow crossed trousers, heeled shoes and a tailored jacket.
    const x=now?-38:-29;
    cloth([x-20,-13,x-17,-41,x-9,-62,x+11,-94,x+19,-92,x+8,-58,x+3,-21],x,-50,-6);
    cloth([x-4,-23,x-3,-47,x-16,-92,x-6,-95,x+10,-64,x+16,-37,x+16,-20],x+4,-50,7);
    fold([x-2,-57,x+5,-53,x+12,-54]);
    for(const s of [-1,1]) {
      const k=x+s*13;
      line([k-4,-90,k-6,-97,k-6,-105,k-4,-105,k-1,-99,k+8,-105,k+17,-105,
        k+15,-102,k+5,-94,k+5,-91],-s*7);
    }
    finish(.155);
    cloth([x-12,65,x-12,56,x-28,46,x-31,39,x-19,9,x-26,-25,x-11,-27,x+2,-17,
      x+8,-24,x+18,-21,x+13,11,x+21,44,x+6,54,x+6,65],x,7);
    line([x-17,51,x-18,38,x+10,38,x+14,49],6);
    fold([x-20,48,x-12,31,x-17,29,x+3,1,x+13,36]);
    fold([x-18,5,x,0,x+12,4]);
    const y=now?80:75;
    face(x,y,now?.22:-.44,1,
      [-11,-12,-17,-5,-19,6,-16,15,-9,20,1,21,10,17,14,9,3,11,-4,8,-9,-3,-2,-14,-11,-12],
      [-16,4,-9,15,0,20]);
    line([x-19,y+6,x+2,y+7,x+14,y+6],16);
    for(let i=0;i<8;i++) {
      const a=i/7;
      prop([x-13+a*20,59-5*Math.sin(Math.PI*a),x-12+a*20,59-5*Math.sin(Math.PI*a)],13,1.8);
    }
    line([x-15,74,x-23,65,x-22,56,x-34,40,x-33,31,x-37,25,x-38,17,x-42,9,
      x-39,2,x-42,-8,x-35,-3,x-33,12,x-30,18,x-30,28,x-25,35,x-18,57,x-12,66],-5);
    finish(.41);
    if(now) {
      cloth([-19,46,-7,44,15,31,43,48,50,37,19,15,8,14,-20,23],7,27,3);
      fold([-6,27,15,20,21,27,35,36]);
      line([43,48,48,54,49,60,54,60,55,55,65,56,66,51,60,47,50,37],14);
      cloth([-66,45,-71,34,-53,7,-43,3,-33,6,-6,42,-17,50,-40,26,-53,45],-44,20,14);
      fold([-62,31,-43,13,-38,17]); fold([-21,44,-10,34],17);
      line([-17,50,-14,57,-4,67,0,66,-2,58,4,58,6,54,-7,42],23);
    } else {
      cloth([-10,45,4,43,16,34,15,28,2,27,-11,33],0,36,-3);
      line([15,34,21,34,27,30,26,25,22,24,16,27],23);
      cloth([-56,44,-63,28,-52,3,-43,-2,-25,0,-13,14,-20,23,-36,16,-44,37],-41,15,14);
      fold([-55,30,-44,11,-36,8,-28,13]);
      line([-19,22,-13,31,-5,32,1,30,-1,22,-6,23,-13,14],24);
    }
    finish(.58);
    // Film gate in its own plane. The empty opening remains clear.
    const frame=(u,v)=>now?[u,55+v]:[u-8+.15*v,v-38-.15*u];
    function strip(p,w=1) {
      const q=[];
      for(let j=0;j<p.length;j+=2) q.push(...frame(p[j],p[j+1]));
      (now?ray:prop)(q,19,w);
    }
    strip([0,0,90,0,90,70,0,70,0,0],1.4);
    for(const v of [10,60]) strip([0,v,90,v],1.12);
    for(const v of [0,60]) for(let u=10;u<90;u+=10) strip([u,v,u,v+10],.94);
    if(now) {
      light(0,55,20,true);
      for(let i=0;i<8;i++) {
        const k=i%4, u=12+22*k, v=35+(i<4?1:-1)*(k===0||k===3?10:16);
        ray(oval(u,55+v,2.4),20,.94);
        star(u,55+v,20,i/7);
      }
    }
  });

  // The host may install the lift first, with the role already selected.
  if (typeof Event==='function') window.dispatchEvent?.(new Event('eidolonready'));
})();

;
(() => {
  'use strict';
  const stage = document.getElementById('fig-hero');
  if (!stage || stage.querySelector('.cup-light')) return;
  const original = stage.querySelector('canvas[data-фигура="hero"]');
  const controls = [0, 1].map(i => stage.querySelector('#hero-toggle [data-s="' + i + '"]'));
  if (!original || !controls.every(Boolean)) return;

  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)') || {};
  const reduced = () => motion.matches || /[?&]reduced=1/.test(window.location?.search);
  const figure = window.__мфиг?.намери?.('hero');
  const rand = Math.random, sin = Math.sin, cos = Math.cos, tau = 2 * Math.PI;
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  function add(tag, name, parent) {
    const node = document.createElement(tag);
    node.className = name;
    if (tag === 'button') node.type = 'button';
    parent.append(node);
    return node;
  }

  // Read the same model coordinates as Eidolon, without driving its timeline.
  const layer = add('canvas', 'cup-light', stage);
  layer.setAttribute('aria-hidden', 'true');
  const ctx = layer.getContext('2d');
  let model;
  const count = 1360, stars = [], symbol = [];
  function generate(fn) {
    let seed = 20261221;
    const home = new Float32Array(count*3), cls = new Uint8Array(count), data = new Float32Array(count);
    fn(home,cls,data,count,() => (seed = seed*16807%2147483647)/2147483647);
    return {home,cls,data};
  }
  let w, h, unit, camera, cy, sy, played = false, dock = 0;
  let reading, requested, timer, extra = 0, space = 0;
  const nowOn = () => figure ? figure.цел > .5 : controls[1].classList.contains('on');
  const progress = () => model && reduced() ? +nowOn() : figure?.ръст ?? +nowOn();
  function fitText() {
    // An expanded caption needs more space below the disc in portrait.
    const height = reading?.button.offsetHeight || 0;
    extra = Math.max(0,height-(h<461 ? 54 : 74));
    if (!frame) space = extra;
    measure(progress());
    if (model && !frame) run();
  }
  function resize() {
    w = stage.clientWidth || 1;
    h = stage.clientHeight || 1;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    layer.width = Math.round(w * dpr);
    layer.height = Math.round(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    fitText();
  }
  // Fit the near lip of the hourglass as well as the head. In the wide
  // embed the host navigation covers 53px and the tray fits on one row.
  function measure(p) {
    const oldCamera = camera;
    camera = figure?.камZ || Math.max(3.2, 3 * h / w);
    const wide = w>=720, short = h<461;
    const top = short ? 52 : wide ? 118 : 74;
    const bottom = wide ? 110 : mix(86,short ? 152 : 188,dock)+space;
    const room = Math.max(64,h-top-bottom);
    const crown = model ? 1.53 : mix(1.06*camera/(camera-.76),1.08,clamp((p-.45)*2));
    const size = Math.min(.41*w,room/(crown+1.52));
    const center = top+(room+(crown-1.52)*size)/2;
    if (original.hidden) {
      stage.style.setProperty('--cup-top',top+'px');
      stage.style.setProperty('--cup-room',room+'px');
    }
    if (size!==unit || center!==cy || oldCamera!==camera) {
      unit = size;
      cy = center;
      const scale = unit*.932615*camera/h;
      stage.style.setProperty('--cup-fit','translateY('+(cy-h/2)+'px) scale('+scale+')');
      stage.style.setProperty('--cup-foot',cy+unit*1.12+'px');
      stage.style.setProperty('--cup-unit',unit+'px');
    }
    sy = cy-unit*(model ? .2 : .30)*camera/(camera-.30);
  }

  // Soft circles of confusion with a tiny, sharply focused core.
  function sprite(soft, halo = false) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const brush = c.getContext('2d');
    if (!brush) return c;
    const g = brush.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0, soft ? '#f9f2c9b0' : '#fffef3');
    if (halo) {
      g.addColorStop(.042, '#f9f2c9');
      g.addColorStop(.083, '#f9f2c95a');
      g.addColorStop(.15, '#f9f2c925');
      g.addColorStop(.33, '#f9f2c90a');
      g.addColorStop(.6, '#f9f2c903');
    } else {
      g.addColorStop(.17, soft ? '#f9f2c975' : '#f9f2c9');
      g.addColorStop(.33, soft ? '#f9f2c94a' : '#f9f2c949');
      g.addColorStop(.6, '#f9f2c915');
    }
    g.addColorStop(1, '#f9f2c900');
    brush.fillStyle = g;
    brush.fillRect(0, 0, 64, 64);
    return c;
  }
  const sharp = sprite(false), mist = sprite(true), halo = sprite(false,true);
  function light(x, y, radius, alpha, blur = false, ry = radius, texture = blur ? mist : sharp) {
    ctx.globalAlpha = clamp(alpha);
    ctx.drawImage(texture, x-radius, y-ry, radius*2, ry*2);
  }

  // Field, rims/wings, stream/spark, moving strand and ground disc.
  const rims = 240, stream = 740, strand = 930, floor = 1110;
  function grain(i) {
    const u = rand(), v = rand(), phase = rand()*tau;
    const side = i % 2 ? 1 : -1;
    const p = {u, v, phase, size: 2 + 3.5 * rand()**3, z: rand()*2-1};
    if (i < rims) {
      p.x = (rand()-.5)*4.6;
      p.y = (rand()-.5)*4.6;
    } else if (i < stream) {
      // The glass rims unfold into the six lobes of each wing.
      const k = v*v, edge = .86 + .14*sin(6*Math.PI*u + k*1.4);
      p.x = .69*cos(phase);
      p.y = (i%4 < 2 ? 1 : -1) * (1.03 + (v-.5)*.05);
      p.z = .69*sin(phase);
      p.wx = side*(.08+1.05*u)*.88;
      p.wy = .492-.1936*u-.6864*k*sin(u*2.89)*edge;
      p.wz = -.14 + (k-.42)*.1*(1-.6*u);
    } else if (i < strand) {
      // Sand rises towards the spark.
      p.x = .034*cos(phase)*v;
      p.z = .034*sin(phase);
      p.wx = cos(phase)*u*u*.29;
      p.wy = .30+sin(phase)*u*u*.29;
      p.wz = .30+(v-.5)*.31;
    }
    return p;
  }
  const grains = Array.from({length:1520}, (_,i)=>grain(i));
  const sparks = [];
  let visible = false, frame = 0, last = 0, time = 0;
  let aimX = 0, aimY = 0, yaw = 0, pitch = 0;
  let wasNow = figure?.цел > .5;
  function burst(x, y, power = 1) {
    if (!frame || motion.matches) return;
    for (let i=0; i<Math.round(46*power*power); i++) {
      const angle = rand()*tau, speed = power*(.12+rand()*.65)*unit;
      sparks.push({x,y, vx:cos(angle)*speed, vy:sin(angle)*speed,
        born:time, life:.45+rand()*.52, size:3+rand()*5*power});
    }
    const max = model ? 120 : 260;
    if (sparks.length > max) sparks.splice(0, sparks.length-max);
  }
  // The light disc and its loose grains share one pinhole projection.
  // Positive z faces the viewer. Leave the far arc behind the silhouette.
  function disc(cx, fade, mask, slope, tilt) {
    const fog = unit*1.24;
    light(cx,cy+unit*1.16,fog,.32*fade,true,unit*.39);
    ctx.strokeStyle = '#f9f2c9';
    for (const radius of [1,.93]) {
      for (const side of [-1,1]) {
        ctx.beginPath();
        let move = true;
        for (let j=0;j<=96;j++) {
          const a = Math.PI*j/96;
          const z = side*.8*radius*sin(a), k = camera/(camera-z);
          const x = radius*cos(a)*k;
          if (side<0 && Math.abs(x)<mask) {move=true; continue}
          const px = cx+x*unit, py = cy+unit*(1.09+z*k*slope-x*tilt);
          if (move) ctx.moveTo(px,py);
          else ctx.lineTo(px,py);
          move = false;
        }
        ctx.lineWidth = side<0 ? .8 : 1.15;
        ctx.globalAlpha = fade*(side<0 ? .20 : .59)*(radius===1 ? 1 : .46);
        ctx.stroke();
      }
    }
  }
  function hint(x,y,t,alpha) {
    const pulse = (t/1.85)%1, r = Math.max(17,unit*.105);
    const ring = r*(1+1.36*pulse);
    light(x,y,ring*2.15,alpha*(.54+.32*cos(pulse*tau)),true);
    ctx.beginPath();
    ctx.arc(x,y,ring,0,tau);
    ctx.lineWidth = 2-pulse;
    ctx.globalAlpha = alpha*(1-pulse**3);
    ctx.stroke();
  }
  function paint(now) {
    const still = now == null;
    if (!still) frame = requestAnimationFrame(paint);
    const dt = last && !still ? Math.min((now-last)/1000, .065) : 0;
    last = now;
    time += dt;
    const pNow = progress();
    if (played) dock = clamp(dock+dt*2.8);
    space = Math.abs(extra-space)<.5 ? extra : mix(space,extra,1-Math.exp(-dt*15));
    measure(pNow);
    const cx = w*.5;
    const t = still ? 2 : time, breathe = sin(t*1.56);
    const target = figure ? figure.цел > .5 : !!pNow;
    if (target && !wasNow) burst(cx, sy, 1.22);
    wasNow = target;
    yaw = mix(yaw, aimX*.17 + .045*sin(t*.55), 1-Math.exp(-dt*4));
    pitch = mix(pitch, aimY*.13 + .025*cos(t*.62), 1-Math.exp(-dt*4));
    const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'lighter';
    const assembly = clamp(t*1.1);
    const shine = assembly*pNow**2;
    const slope = .31+pitch*.35, tilt = .065+yaw*.29;
    const mask = model ? .36 : mix(.72,.49,pNow);
    disc(cx,assembly**3,mask,slope,tilt);
    if (!played && !model) {
      const focus = clamp((Math.abs(pNow-.5)-.16)*4);
      hint(cx,pNow>.5 ? sy : cy,t,focus*assembly**3);
    }
    if (!model) {
      light(cx,sy,unit*(.9+.08*breathe),.32*shine,true);
      light(cx,sy,unit*.31,.58*shine,false,1.8);
      light(cx,sy,1.3,.52*shine,false,unit*.25);
    }
    light(cx,cy+unit*1.09,unit*.94,.3*assembly,true,unit*.085);

    stars.length=symbol.length=0;
    if (model?.hasSymbol) model.x=model.y=undefined;
    const sky = model ? 80 : rims, base = model ? sky+count : floor;
    let prev, lx, ly;
    ctx.beginPath();
    for (let i=0; i<(model ? grains.length : 1520); i++) {
      const p = grains[i], {u,v,phase} = p;
      let {x,y,z} = p;
      const wind = t*(.43+.28*u)+phase;
      let opacity = .68, part, scene;
      if (i<sky) {
        x += .11*sin(wind);
        y += .19*cos(wind);
        opacity = .22+.28*v;
      } else if (model && i<base) {
        const {from,to,parts} = model, j=i-sky, k=3*j;
        const kind=parts[to.cls[j]];
        scene=to.data[j];
        const delay=kind==='star' || kind==='trail' || kind==='symbol' ? .19+.27*scene : .14*u;
        const f=clamp((pNow-delay)/.49), m=f*f*(3-2*f);
        const swirl=m*(1-m)*(.19+.37*clamp(to.home[k+1]+.94));
        part=parts[(m>.5 ? to : from).cls[j]];
        x=mix(from.home[k],to.home[k],m)+cos(wind)*swirl;
        y=mix(from.home[k+1],to.home[k+1],m)+sin(wind)*swirl;
        z=mix(from.home[k+2],to.home[k+2],m)+sin(phase)*swirl;
        y+=.016*breathe*clamp(y+.75)+.003*cos(wind);
        opacity=(part==='dust' ? .51 : part==='fold' ? .78 : part==='trail' ? .91 : 1.19)*(1-4*swirl);
      } else if (i<strand) {
        const f = clamp((pNow-u*.3)/.7);
        const m = f*f*(3-2*f), swirl = 2*m*(1-m);
        if (i<stream) {
          const wing = sin(t*1.15+u*2.4)*.07*u;
          y = mix(y,p.wy+wing*.5,m);
          z = mix(z,p.wz+wing*1.6,m);
        } else {
          y = mix(.06-((u+t*.22)%1)*.92,p.wy,m);
          z = mix(z,p.wz,m);
          opacity = .43;
        }
        x = mix(x,p.wx,m)+cos(wind)*swirl;
        y += sin(wind)*swirl + .012*cos(phase+t);
      } else if (i<floor) {
        const arc = phase+t*.34;
        const radius = .88+.14*v+.028*breathe;
        x = radius*cos(arc);
        z = radius*.62*sin(arc);
        y = -.51+.27*x-.21*z+.038*sin(arc*2+t)+.052*(u-.5);
        opacity = z<0 && Math.abs(x)<.51 ? .04 : .47;
      } else {
        const arc = phase+t*(.16+.04*u);
        const radius = 1-.07*(i%2)+(v-.5)*u*u*.24;
        x = radius*cos(arc);
        z = radius*.8*sin(arc);
        y = -1.09*(1-z/camera)-slope*z+tilt*x;
        if (z<0 && Math.abs(x)*camera/(camera-z)<mask) continue;
        opacity = .68+.32*z;
      }
      const dust = (1-clamp((t-.36*v)*1.12))**2;
      x += dust*1.5*cos(phase+t*2);
      y += dust*1.65*sin(phase+t*2);
      const onDisc = i>=base;
      const rx = onDisc ? x : x*a+z*b, rz = z*a-x*b;
      const ry = onDisc ? y : y*c-rz*d, depth = onDisc ? z : y*d+rz*c;
      const zoom = camera/(camera-depth);
      const px = cx+rx*unit*zoom, py = cy-ry*unit*zoom;
      if (px<-14 || px>w+14 || py<-14 || py>h+14) continue;
      const blur = i<sky && depth>.72;
      const pulse = .76+.24*sin(t*(1.3+v)+phase*4);
      const alpha = opacity*pulse*(.95+.54*depth)*(1-.68*dust);
      const r = part ? (2.9+v*1.8)*unit/170*zoom : p.size*zoom*Math.max(.45,1+.63*depth)*(blur ? 2.2 : 1);
      if (part && part!=='dust') {
        if (part===prev && (px-lx)**2+(py-ly)**2 < (.054*unit)**2) {
          ctx.moveTo(lx,ly);
          ctx.lineTo(px,py);
        }
        prev=part; lx=px; ly=py;
      }
      if (part==='dust') light(px,py,r*4,alpha,false,r*4,halo);
      else light(px,py,r,alpha,blur);
      // Sample projected contours for touch, including their parallax.
      if (part==='symbol' && i%4===0) symbol.push(px,py);
      if (part==='star' || part==='light' || part==='focus') {
        const star=part==='star';
        const reach=unit*(star ? .105+.032*cos(t*2-scene*7) : .24);
        const glow=assembly**3*(star ? shine : .48+.35*pNow);
        light(px,py,reach*2.7,.58*glow,true);
        if (part!=='focus') {
          light(px,py,reach*.49,glow);
          light(px,py,reach,.93*glow,false,1.7);
          light(px,py,1.7,.93*glow,false,reach*1.35);
        }
        if (star) stars.push([px,py]);
        else {
          model.x=px; model.y=py;
        }
      } else if (part!=='trail' && part!=='symbol' && i%83===0 && pulse>.91) {
        light(px,py,2.4*r,alpha*.8,false,.84);
        light(px,py,.84,alpha*.8,false,2.4*r);
      }
    }
    if (model) {
      ctx.globalAlpha=assembly*.38;
      ctx.lineWidth=.88;
      ctx.stroke();
      if (!played && !still && model.x!=null) hint(model.x,model.y,t,assembly**3*.4);
    }
    for (let i=sparks.length-1;i>=0;i--) {
      const p = sparks[i], u = (t-p.born)/p.life;
      if (u>=1) {sparks.splice(i,1); continue}
      const travel = 1-(1-u)**3;
      light(p.x+p.vx*travel,p.y+p.vy*travel+u*u*unit*.18,p.size,1-u*u);
    }
  }

  function run() {
    const active = visible && !document.hidden && !!ctx;
    const on = active && (model ? !reduced() : !motion.matches && !original.hidden);
    stage.classList.toggle('cup-awake', on);
    if (on && !frame) frame = requestAnimationFrame(paint);
    if (!on && frame) {
      cancelAnimationFrame(frame);
      frame = last = time = 0;
      sparks.length = 0;
    }
    if (active && model && !on) {
      dock=+played;
      space=extra;
      yaw=pitch=0;
      paint();
    }
  }
  function point(e) {
    const rect = stage.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  const atSpark = (x,y) => progress()>.5 && (!model?.hasSymbol || model.x!=null) &&
    Math.hypot(x-(model?.x ?? w/2),y-(model?.y ?? sy))<Math.max(32,unit*.24);
  function atSymbol(x,y) {
    for (let i=0;i<symbol.length;i+=2) {
      if ((x-symbol[i])**2+(y-symbol[i+1])**2<24**2) return true;
    }
    return false;
  }
  let lit = false;
  function aim(e) {
    if (!frame) return;
    const [x,y] = point(e);
    aimX = x/w*2-1;
    aimY = y/h*2-1;
    if (e.type==='pointerdown') {
      lit = atSpark(x,y) && !tray.contains(e.target);
      burst(x,y,lit ? 2 : 1);
    }
  }
  stage.addEventListener('pointermove', aim, {passive:true});
  stage.addEventListener('pointerdown', aim, {passive:true});
  stage.addEventListener('pointerleave', e => {
    if (e.pointerType!=='touch') aimX = aimY = 0;
  }, {passive:true});

  // Donor captions and excerpts from the hero, pain, marks and path sections.
  const woman = [
    {
      title:'Преди', line:'Тя не е спала. Пак.',
      more:'Дразни се от дребните неща. Побърква се от големите. Говори с всички — освен със себе си. Отлага себе си „за по-късно“, а по-късно е студено и на телефон.',
      path:'M7 4h18M7 28h18M9 4c0 8 6 9 6 12s-6 4-6 12M23 4c0 8-6 9-6 12s6 4 6 12M12 10h8M12 26l4-4 4 4M16 19v.5'
    },
    {
      title:'Сега', line:'Искате ли да се събудите?',
      more:'Как ще разберете? Тиха радост през повечето време. Спокойствие — през цялото.',
      path:'M16 2Q17 15 29 16Q17 17 16 30Q15 17 3 16Q15 15 16 2ZM7 7l3 3m12 12 3 3M7 25l3-3M22 10l3-3'
    },
    {
      title:'Криле', line:'„Хоризонтът се разширява.“',
      more:'Виждате повече за същото време — без умора. Планът се пише сам.',
      path:'M15 23C6 23 3 16 2 7Q15 9 15 23ZM17 23C26 23 29 16 30 7Q17 9 17 23ZM4 14q6 1 11 9M28 14q-6 1-11 9M16 7v5'
    }
  ];
  const tray = add('div','cup-tray',stage);
  tray.hidden = true;
  const strip = add('div','cup-strip',tray);
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Карти');
  // Reserve a card when found; score it once, on landing, even on rapid taps.
  const collections = new Map(), flights = new Set();
  let cards, found, earned;
  const slots = woman.map((_,i) => {
    const slot = add('button','cup-slot',strip);
    slot.setAttribute('aria-expanded','false');
    slot.onclick = () => {
      if (reading?.id===i) {
        reading.button.click();
      } else if (found.has(i)) {
        reveal(i,true);
      } else {
        // The engraved silhouettes are shortcuts to the original buttons.
        requested = i;
        controls[i ? 1 : 0].click();
        requested = null;
      }
    };
    return slot;
  });
  const points = add('div','cup-points',strip);
  points.setAttribute('role','status');
  function score() {
    const n = earned.size;
    points.innerHTML = '<span>✧ <b>'+n+'</b> Светлина</span><span>◆ <b>'+n+'</b> Злато</span>';
  }
  function role() {
    const key = window.__heroRole;
    const entry = ctx && key && key!=='woman' && window.EidolonAvatars?.[key];
    const next = typeof entry?.before==='function' && typeof entry.now==='function'
      && Array.isArray(entry.parts) ? entry : undefined;
    if (cards && next===model?.entry) return;
    let mesh;
    if (next) {
      try {
        mesh={entry:next,parts:next.parts,hasSymbol:next.parts.includes('symbol'),
          from:generate(next.before),to:generate(next.now)};
      } catch { mesh=undefined }
    }
    dismiss();
    for (const flight of flights) {
      flight.onfinish();
      flight.cancel();
    }
    model=mesh;
    // 80 field + 1360 figure + 240 disc. Leave 120 for taps.
    if (model) {
      while (grains.length<1680) grains.push(grain(grains.length));
    }
    const deck=model?.entry.cards || woman;
    if (!collections.has(deck)) collections.set(deck,new Set());
    earned=collections.get(deck);
    found=new Set(earned);
    played=!!earned.size;
    tray.hidden=!played;
    dock=+played;
    stage.classList.toggle('cup-played',played);
    stage.classList.toggle('cup-avatar',!!model);
    layer.setAttribute('aria-hidden',String(!model));
    if (model) {
      layer.setAttribute('role','img');
      layer.setAttribute('aria-label',model.entry.label || key);
    } else {
      layer.removeAttribute('role');
      layer.removeAttribute('aria-label');
    }
    cards=deck.map(({title,path,...card},i)=>{
      const slot=slots[i], sky=['#302741','#253e5a','#194744'][i];
      const icon='<svg aria-hidden="true" style="--sky:'+sky+'" viewBox="0 0 32 32"><path d="'+path+'"/></svg>';
      slot.setAttribute('aria-label',title);
      slot.classList.toggle('cup-earned',earned.has(i));
      slot.innerHTML=icon+title;
      return {...card,title,icon};
    });
    score();
    lit=false;
    time=last=space=0;
    symbol.length=stars.length=sparks.length=0;
    resize();
    run();
  }
  function collect(id) {
    if (earned.has(id)) return;
    earned.add(id);
    slots[id].classList.add('cup-earned');
    score();
    const bonus = add('i','',points);
    bonus.textContent = '+1 Светлина\n+1 Злато';
    setTimeout(() => bonus.remove(),1100);
  }
  function fly(id, x, y) {
    if (found.has(id)) return;
    found.add(id);
    const slot = slots[id];
    if (!frame || motion.matches || !slot.animate) {collect(id); return}
    const coin = add('div','cup-slot cup-earned cup-fly',tray);
    if (model && id===2) coin.classList.add('cup-scenes');
    coin.setAttribute('aria-hidden','true');
    coin.innerHTML = slot.innerHTML;
    coin.style.left = slot.offsetLeft+'px';
    coin.style.top = slot.offsetTop+'px';
    const box = stage.getBoundingClientRect(), to = slot.getBoundingClientRect();
    const endX = to.left-box.left+to.width/2, endY = to.top-box.top+to.height/2;
    const dx = x-endX, dy = y-endY;
    const pose = (u,lift,spin,size) => ({
      transform:'perspective(460px) translate('+dx*u+'px,'+(dy*u-lift)+'px) rotateY('+spin+'deg) scale('+size+')'
    });
    const flight = coin.animate([
      {...pose(1,0,66,.28),opacity:0},
      {...pose(.88,35,-14,1.34),offset:.26,opacity:1},
      {...pose(.62,42,6,1.32),offset:.56},
      pose(0,0,0,1)
    ],{duration:860,easing:'cubic-bezier(.27,.58,.45,1)'});
    flights.add(flight);
    function land() {
      if (!flights.delete(flight)) return;
      coin.remove();
      collect(id);
      burst(endX,endY,.65);
    }
    flight.onfinish = flight.oncancel = land;
  }
  function dismiss() {
    clearTimeout(timer);
    if (!reading) return;
    const {button, id} = reading, slot = slots[id];
    reading = null;
    slot.setAttribute('aria-expanded','false');
    if (button === document.activeElement) slot.focus({preventScroll:true});
    button.remove();
    fitText();
  }
  function reveal(id, full = false) {
    dismiss();
    played = true;
    if (!frame) dock=1;
    stage.classList.add('cup-played');
    tray.hidden = false;
    const card = cards[id], slot = slots[id];
    const button = add('button','cup-card',tray);
    button.innerHTML = card.icon;
    const text = add('span','',button);
    add('strong','',text).textContent = card.title;
    text.append(card.line);
    reading = {button, id, full:false};
    slot.setAttribute('aria-expanded','true');
    button.setAttribute('aria-expanded','false');
    function expand() {
      clearTimeout(timer);
      reading.full = true;
      button.setAttribute('aria-expanded','true');
      if (card.more) add('small','',text).textContent = card.more;
      fitText();
    }
    button.onclick = () => reading?.full ? dismiss() : expand();
    button.onfocus = () => clearTimeout(timer);
    if (!card.more) {
      expand();
      if (!full) timer=setTimeout(dismiss,3400);
    } else if (full) expand();
    else {
      fitText();
      timer = setTimeout(dismiss,3400);
    }
  }
  // Capture before the donor's toggle buttons stop bubbling. A part wins
  // over the destination when it was tapped on the still visible model.
  stage.addEventListener('click', e => {
    if (tray.contains(e.target)) return;
    const toggle = controls.findIndex(b => b.contains(e.target));
    const now = nowOn();
    let [x,y] = e.detail || e.clientX || e.clientY ? point(e) : [w/2,cy];
    const dx = Math.abs(x-w/2)/unit, dy = (cy-y)/unit;
    let id = now ? 0 : 1;
    if (toggle<0) {
      if (atSpark(x,y)) {
        id = 1;
        if (!lit) burst(x,y,2);
      } else if (model && progress()>.5) {
        if (stars.some(([a,b])=>Math.hypot(x-a,y-b)<Math.max(28,.18*unit)) ||
            (model.hasSymbol ? atSymbol(x,y) : x>w/2 && dx<.72 && dy>.3 && dy<.95)) id=2;
      } else if (!model && progress()>.5 && dx>=.24 && dx<1.12 && dy>-.29 && dy<.59) id = 2;
      else {
        if (progress()<=.5 && dx<.8 && Math.abs(dy)<1.4) id = 0;
        if (dx<.24 && dy>-.32 && dy<.1 && found.has(id)) {
          const missing = cards.findIndex((_,i) => !found.has(i));
          if (missing>=0) id = missing;
        }
      }
    } else {
      id = requested ?? toggle;
      x = w/2+(id===2 ? .72*unit : 0);
      y = id===1 ? sy : cy;
      if (!e.detail) burst(x,y);
    }
    lit = false;
    // In poster mode the donor has no progress object. Use its buttons
    // for both directions, including a tap on the static scene.
    if (model && !figure && toggle<0) {
      e.stopPropagation();
      requested=id;
      controls[+!now].click();
      requested=null;
      return;
    }
    reveal(id);
    fly(id,x,y);
    if (model && !frame) queueMicrotask(run);
  }, true);
  tray.addEventListener('click',e => e.stopPropagation());
  document.addEventListener('keydown',e => {
    if (e.key==='Escape') dismiss();
  });
  window.addEventListener('herorole',role);
  window.addEventListener('eidolonready',role);
  role();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',run);
  motion.addEventListener?.('change',run);
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      run();
    }).observe(stage);
  } else {visible = true; run()}
})();

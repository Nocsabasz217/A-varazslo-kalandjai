const LEVELS = [
  { platforms: [{x:400,y:520,w:800}], enemies: 2, decor: 4 },
  { platforms: [{x:200,y:420,w:300},{x:600,y:360,w:300},{x:400,y:520,w:800}], enemies: 3, decor:6 },
  { platforms: [{x:100,y:480,w:200},{x:350,y:380,w:220},{x:650,y:300,w:200},{x:400,y:520,w:800}], enemies: 5, decor:8 },
  { platforms: [{x:120,y:420,w:180},{x:320,y:340,w:200},{x:520,y:260,w:180},{x:720,y:340,w:200},{x:400,y:520,w:800}], enemies: 7, decor:10 },
  { platforms: [{x:60,y:420,w:130},{x:220,y:360,w:160},{x:380,y:300,w:160},{x:540,y:240,w:160},{x:700,y:300,w:160},{x:400,y:520,w:800}], enemies: 10, decor:12 }
];

class MainScene extends Phaser.Scene{
  constructor(){super('main');}
  preload(){ }
  create(){
    this.levelIndex = 0;
    this.createBackground();
    this.createLevel(this.levelIndex);
    this.createControls();
    this.createUI();
    this.setupAudio();
  }

  createBackground(){
    this.bg = this.add.layer();
    for(let i=0;i<5;i++){
      let g = this.add.graphics();
      g.fillStyle(0x1b1a2f,1);
      g.fillRect(0,i*40,800,200);
      g.setAlpha(0.3 - i*0.04);
      this.bg.add(g);
    }
    this.add.rectangle(400,300,800,600,0x0b0b13,0.6).setDepth(0);
  }

  createLevel(idx){
    if(this.platforms) this.platforms.clear(true,true);
    if(this.enemies) this.enemies.clear(true,true);
    if(this.decor) this.decor.clear(true,true);

    this.level = LEVELS[idx];
    this.physics.world.setBounds(0,0,800,600);

    this.platforms = this.physics.add.staticGroup();
    for(const p of this.level.platforms){
      let plat = this.addPlatform(p.x,p.y,p.w);
      this.platforms.add(plat);
    }

    this.createPlayer();

    this.enemies = this.physics.add.group();
    for(let i=0;i<this.level.enemies;i++) this.spawnEnemy(i);

    this.decor = this.add.group();
    for(let i=0;i<this.level.decor;i++) this.spawnDecor(i);

    this.physics.add.collider(this.player,this.platforms);
    this.physics.add.collider(this.enemies,this.platforms);
    this.physics.add.overlap(this.player,this.enemies,this.playerHit,null,this);

    this.cameras.main.setBounds(0,0,800,600);
    this.cameras.main.startFollow(this.player,true,0.08,0.08);
  }

  createPlayer(){
    if(!this.textures.exists('wizard')){
      let g = this.make.graphics({x:0,y:0,add:false});
      g.fillStyle(0x5b3a29,1); g.fillRect(10,10,30,40);
      g.fillStyle(0x111111,1); g.fillRect(22,0,10,10);
      g.fillStyle(0x8b5e3c,1); g.fillRect(10,5,30,6);
      g.generateTexture('wizard',50,60);
    }
    if(this.player) this.player.destroy();
    this.player = this.physics.add.sprite(100,450,'wizard');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(30,40).setOffset(10,10);
    this.player.speed = 180; this.player.jumpSpeed = -330;
  }

  addPlatform(x,y,w){
    const key = 'plat_'+w;
    if(!this.textures.exists(key)){
      const g = this.make.graphics({add:false});
      g.fillStyle(0x6b5026,1); g.fillRect(0,0,w,24);
      g.generateTexture(key,w,24);
    }
    const plat = this.add.image(x,y,key).setOrigin(0.5,0.5);
    this.physics.add.existing(plat,true);
    return plat;
  }

  spawnEnemy(i){
    const isWitch = (i%2===0);
    const key = isWitch ? 'witch' : 'dragon';
    if(!this.textures.exists(key)){
      const g = this.make.graphics({add:false});
      if(isWitch){ g.fillStyle(0x3b1b3b,1); g.fillCircle(12,12,12); g.fillRect(0,20,24,6); g.generateTexture('witch',24,28); }
      else { g.fillStyle(0x2b5b3b,1); g.fillEllipse(12,12,22,14); g.fillRect(18,10,8,6); g.generateTexture('dragon',28,24); }
    }
    const x = Phaser.Math.Between(100,700);
    const y = Phaser.Math.Between(80,300);
    const enemy = this.physics.add.sprite(x,y,key);
    enemy.setVelocityX(Phaser.Math.Between(-80,80));
    enemy.setCollideWorldBounds(true); enemy.setBounce(1,1);
    enemy.isWitch = isWitch;
    enemy.setData('range',Phaser.Math.Between(40,140));
    enemy.setData('originY',y);
    this.enemies.add(enemy);
  }

  spawnDecor(i){
    const key = 'bat'+(i%3);
    if(!this.textures.exists(key)){
      const g = this.make.graphics({add:false});
      g.fillStyle(0x4b4b4b,1); g.fillEllipse(14,8,28,16); g.fillTriangle(2,8,10,2,10,14);
      g.generateTexture(key,28,16);
    }
    const x = Phaser.Math.Between(50,750);
    const y = Phaser.Math.Between(40,200);
    const s = this.add.sprite(x,y,key);
    s.startX = x; s.startY = y; s.speed = Phaser.Math.Between(30,80); s.amp = Phaser.Math.Between(20,80);
    this.decor.add(s);
  }

  createControls(){ this.cursors = this.input.keyboard.createCursorKeys(); }
  playerHit(player,enemy){ player.setTint(0xff0000); this.time.delayedCall(200,()=>player.clearTint()); player.x -= 30; player.y -= 10; }
  createUI(){
    this.levelText = this.add.text(16,16,'',{fontSize:'18px'}).setScrollFactor(0).setDepth(20);
    this.updateLevelText();
    document.getElementById('restartBtn').addEventListener('click', ()=>{ this.scene.restart(); });
  }
  updateLevelText(){ this.levelText.setText(`Pálya ${this.levelIndex+1} / ${LEVELS.length}`); }
  setupAudio(){ const AudioCtx = window.AudioContext || window.webkitAudioContext; this.audioCtx = new AudioCtx(); }

  playEvilLaugh(){
    const ctx = this.audioCtx; if(!ctx) return;
    const now = ctx.currentTime; const base = 500;
    for(let i=0;i<4;i++){
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = base - i*60 + (i%2?80:0);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.5/(i+1), now+0.02 + i*0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now+0.3 + i*0.06);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + i*0.12); o.stop(now + 0.4 + i*0.06);
    }
  }

  spawnUglyWitch(){
    if(this.ugly) this.ugly.destroy();
    const g = this.add.graphics();
    g.fillStyle(0x1b0b1b,1); g.fillRect(this.cameras.main.worldView.x, this.cameras.main.worldView.y, 800,600);
    g.setAlpha(0.0); this.ugly = g.setScrollFactor(0).setDepth(50);

    const face = this.add.graphics();
    face.fillStyle(0x3b2b2b,1); face.fillCircle(400,240,120);
    face.fillStyle(0x000000,1); face.fillRect(340,300,120,20);
    face.fillStyle(0xffffff,1); face.fillCircle(360,220,14); face.fillCircle(440,220,14);
    face.fillStyle(0x000000,1); face.fillCircle(360,220,6); face.fillCircle(440,220,6);
    face.setDepth(52).setScrollFactor(0);

    const txt = this.add.text(400,420,'CSÚF B O S Z O R K A',{fontSize:'36px',fontStyle:'bold',color:'#ffcc00'}).setOrigin(0.5).setDepth(53).setScrollFactor(0);

    this.tweens.add({targets:[g],alpha:0.9,duration:220,ease:'Sine.easeIn',onComplete:()=>{
      this.playEvilLaugh();
      this.time.delayedCall(1400,()=>{ g.destroy(); face.destroy(); txt.destroy(); this.ugly = null; this.respawnOrLose(); });
    }});
  }

  respawnOrLose(){ this.player.x = 100; this.player.y = 100; this.player.setVelocity(0,0); }

  update(time,delta){
    this.decor.getChildren().forEach((d,idx)=>{ d.x += Math.cos((time/1000 + idx)*0.6)*0.4*d.speed*delta/16; d.y = d.startY + Math.sin((time/600 + idx)*0.8)*d.amp/2; if(d.x > this.cameras.main.worldView.x + 840) d.x = this.cameras.main.worldView.x - 40; if(d.x < this.cameras.main.worldView.x - 40) d.x = this.cameras.main.worldView.x + 840; });
    this.enemies.getChildren().forEach(e=>{ const origin = e.getData('originY'); const r = e.getData('range'); e.y = origin + Math.sin(time/800 + e.x)*r/2; });

    const p = this.player;
    if(this.cursors.left.isDown){ p.setVelocityX(-p.speed);} else if(this.cursors.right.isDown){ p.setVelocityX(p.speed);} else { p.setVelocityX(0); }
    if(this.cursors.up.isDown && p.body.onFloor()){ p.setVelocityY(p.jumpSpeed);} 

    if(p.y > 650 && !this.ugly){ this.spawnUglyWitch(); }
    if(p.x > 760){ this.nextLevel(); }
  }

  nextLevel(){
    this.levelIndex++;
    if(this.levelIndex >= LEVELS.length){ this.showWin(); return; }
    this.cameras.main.fadeOut(300,0,0,0);
    this.cameras.main.once('camerafadeoutcomplete', ()=>{
      this.cameras.main.fadeIn(300);
      this.createLevel(this.levelIndex);
      this.updateLevelText();
    });
  }

  showWin(){
    this.add.rectangle(400,300,800,600,0x000000,0.6).setDepth(100);
    this.add.text(400,280,'Gratulálok! Nyertél',{fontSize:'36px',color:'#fff'}).setOrigin(0.5).setDepth(101);
    this.add.text(400,330,'A város titkai rád várnak...',{fontSize:'18px',color:'#ddd'}).setOrigin(0.5).setDepth(101);
  }
}

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'gameContainer',
  physics: { default: 'arcade', arcade: { gravity: { y: 700 }, debug: false } },
  scene: [MainScene]
};
const game = new Phaser.Game(config);

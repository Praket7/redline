'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),vm=require('node:vm');
function verify(root){
 root=path.resolve(root);const read=n=>fs.readFileSync(path.join(root,n)),manifest=JSON.parse(read('FROST_VEIN_MANIFEST.json'));
 assert(['v265-release-candidate','v266-mobile-hotfix','v268-mobile-polish','v269-race-balance','v270-circuit-lines','v271-ui-transformation','v272-reference-ui','v273-unified-menu','v274-cinematic-entry','v275-impact-portal','v276-combat-cinematic','v277-first-race','v278-mastery','v279-mastery-performance','v280-flight-deck','v281-glass-flight','v282-native-flight','v283-flight-deck','v284-menu-balance','v285-menu-reference','v286-open-flight-deck','v287-screen-continuity','v288-minimal-menus','v289-race-performance','v290-flight-entry','v291-live-grid','v292-wall-reveal','v293-game-entry','v294-flight-motion','v295-frost-frame-budget','v296-race-entrance'].includes(manifest.release));
 const actual=[];function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){assert(!e.isSymbolicLink(),'unexpected symlink: '+e.name);const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name!=='FROST_VEIN_MANIFEST.json')actual.push(path.relative(root,p).split(path.sep).join('/'));}}walk(root);
 assert.deepEqual(actual.sort(),Object.keys(manifest.files).sort(),'manifest coverage mismatch');
 let bytes=0;for(const n of actual){assert(!/(^|\/)(\.env(?:\.|$)|\.git(?:\/|$)|node_modules(?:\/|$)|.*\.(?:pem|key|p12|b64)$)/i.test(n),'unexpected private or temporary file: '+n);const b=read(n),f=manifest.files[n];assert.equal(b.length,f.bytes,n+' size');assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256,n+' hash');bytes+=b.length;}
 const html=read('game.html').toString(),match=html.match(/assets\/engine163\/([a-f0-9]{24})\.js/);assert(match,'engine reference');const engine=read(match[0]);assert.equal(crypto.createHash('sha256').update(engine).digest('hex').slice(0,24),match[1]);new vm.Script(engine.toString());for(const k of ['REDLINE_COMPAT264','REDLINE_COMBAT262.guide','REDLINE_PILOT260.finish(','REDLINE_RECOVERY_STATUS263'])assert(engine.includes(k),k);
 assert.equal(actual.filter(n=>/^assets\/engine163\/[a-f0-9]{24}\.js$/.test(n)).length,1,'stale engine');
 assert(bytes<380000000,'release storage budget exceeded');
 return {release:265,files:actual.length,bytes,engine:match[0],manifestSha:crypto.createHash('sha256').update(read('FROST_VEIN_MANIFEST.json')).digest('hex')};
}
module.exports=verify;if(require.main===module)console.log('V265_INTEGRITY_PASS',JSON.stringify(verify(process.argv[2]||'dist159')));

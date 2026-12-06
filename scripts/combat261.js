(function(root){'use strict';
const RULES=Object.freeze({hull:2,assist:.35,cone:.115,commit:.38,botCommit:.28,playerRadius:6.5,botRadius:6,ironRadius:4.5});
function strike(hull,blocked=false){const before=Number.isInteger(hull)?Math.max(0,Math.min(RULES.hull,hull)):RULES.hull;return blocked||before===0?{hull:before,accepted:false,destroyed:false}:{hull:before-1,accepted:true,destroyed:before===1};}
const api={RULES,strike};if(typeof module==='object'&&module.exports)module.exports=api;root.REDLINE_COMBAT261=api;
})(globalThis);

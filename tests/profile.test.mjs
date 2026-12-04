import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseProfile} from '../bridge/osu-profile.mjs';
const html = ids => '<div data-initial-data="'+JSON.stringify({user:{id:123,user_achievements:ids.map(id=>({achievement_id:id}))}}).replaceAll('"','&quot;')+'"></div>';
test('public osu! profile supplies Eclipse even when Osekai is stale',()=>{
 assert.deepEqual(parseProfile(html([139,139,10]),123),[139,10]);
});
test('wrong account and invalid profiles fail closed',()=>{
 assert.throws(()=>parseProfile(html([139]),456));
 assert.throws(()=>parseProfile('<html>Challenge</html>',123));
 assert.throws(()=>parseProfile(html(['invalid']),123));
});

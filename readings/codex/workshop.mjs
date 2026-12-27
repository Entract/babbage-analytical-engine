import assert from 'node:assert/strict'
import {addition} from '../../machines/web/transfer.mjs'
import {members} from '../../machines/web/members.mjs'
import {audit,connected} from './all-pairs.mjs'
for(const [a,b,damage] of [[99999,1,''],[99999,99999,''],[99999,1,'slug']]){
  const j=addition(a,b,{damage})
  connected(members(j))
  const r=audit(j,members(j),{verbose:true})
  console.log(a,b,damage,r)
  assert.equal(r.overlaps,0)
  assert.equal(+r.reading,damage?99000:a+b)
}

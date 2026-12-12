import {it,expect} from 'vitest'
import {Run,route,span} from './run'
const idle={axis:0,hold:false,sprint:false,slide:false}
it('streams repeatable routes with room and time to dodge',()=>{
for(let i=0;i<500;i++){
const a=route(i,23,false)
expect(a).toEqual(route(i,23,false))
for(const o of a.filter(o=>o.kind!=='light')){
expect(Math.abs(o.x)+2.05).toBeLessThan(7.5)
expect([12,36]).toContain(o.d-i*span)
}}})
it('keeps memory bounded beyond 100 km',()=>{
const r=new Run(123,true)
for(let i=0;i<110000;i++)r.step(.1,idle)
expect(r.chunks.size).toBe(8);expect(r.hits).toBe(0);expect(r.d).toBeGreaterThan(100000)
})
it('limits jumps then glides and lands',()=>{
const r=new Run()
for(let i=0;i<3;i++){r.jump();r.step(.01,idle)}
expect(r.jumps).toBe(2)
for(let i=0;i<60;i++)r.step(.01,{...idle,hold:true})
expect(r.glide).toBe(true)
for(let i=0;i<100;i++)r.step(.01,idle)
expect(r.y).toBe(0)
})
it('slides, vaults and recovers from a hit',()=>{
for(const kind of ['arch','barrier','pillar'] as const){
const r=new Run();r.chunks.set(0,[{kind,d:1,x:0,done:false}])
r.step(.06,{...idle,slide:kind==='arch',sprint:true})
expect(r.hits).toBe(kind==='pillar'?1:0)
for(let i=0;i<90;i++)r.step(.01,idle)
expect(r.stun).toBe(0)
}})

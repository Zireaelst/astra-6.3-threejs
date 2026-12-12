import {View} from './view'
import {Run} from './run'
const v=new View(),r=new Run()
v.resize(1)
r.d=Number(location.hash.slice(1));r.stream()
function tick(){v.draw(r,.016,!location.hash,{quality:1,cloak:'#ff3728',motion:1,fov:57},true);requestAnimationFrame(tick)}
tick()

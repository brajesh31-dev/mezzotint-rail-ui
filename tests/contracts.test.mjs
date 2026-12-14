import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=f=>readFile(new URL(f,root),"utf8");
test("gallery and isolated route share the same dependency-free source",async()=>{
  const [gallery,demo]=await Promise.all(["index.html","crop-chase/index.html"].map(read));
  assert.match(gallery,/src="\.\/crop-chase\/crop-chase\.js"/);
  assert.match(demo,/src="\.\/crop-chase\.js"/);
  for(const html of [gallery,demo]){
    assert.match(html,/<mezzotint-crop-chase\b/);
    assert.doesNotMatch(html,/<(?:script|link)[^>]+(?:src|href)="https?:/i);
  }
});
test("umbrella and focused manifests ship local runnable entries and license",async()=>{
  const mit=await read("LICENSE");
  for(const dir of ["","crop-chase/"]){
    const pkg=JSON.parse(await read(dir+"package.json"));
    assert.equal(pkg.dependencies,undefined);
    for(const source of Object.values(pkg.exports)){
      assert.ok(pkg.files.includes(source.slice(2)));
      assert.match(await read(dir+source),/export class CropChase/);
    }
    assert.equal(await read(dir+"LICENSE"),mit);
  }
});

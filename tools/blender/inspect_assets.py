import bpy, os, json
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),"../.."))
files=["public/stylized_anime_japanese_high_school_boy_10.glb","public/teacher_joe.glb","public/classroom.glb"]
report=[]
for rel in files:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path=os.path.join(ROOT,rel)
    bpy.ops.import_scene.gltf(filepath=path)
    scene=bpy.context.scene
    meshes=[o for o in scene.objects if o.type=="MESH"]
    rigs=[o for o in scene.objects if o.type=="ARMATURE"]
    report.append({
      "asset":rel,
      "objects":len(scene.objects),
      "meshes":[{"name":o.name,"vertices":len(o.data.vertices),"materials":[m.name for m in o.data.materials if m]} for o in meshes],
      "armatures":[{"name":a.name,"bones":[b.name for b in a.data.bones]} for a in rigs],
      "actions":[{"name":a.name,"frames":[a.frame_range[0],a.frame_range[1]]} for a in bpy.data.actions],
      "camera_count":sum(1 for o in scene.objects if o.type=="CAMERA")
    })
out=os.path.join(ROOT,"asset-inspection.json")
with open(out,"w") as f: json.dump(report,f,ensure_ascii=False,indent=2)
print(json.dumps(report,ensure_ascii=False,indent=2))

# Re-run inspection after workflow push-conflict fix.

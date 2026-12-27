import bpy, math, os
from mathutils import Vector

# Render a short, ready-to-play morning routine using the T3leem boy GLB.
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODEL = os.path.join(ROOT, "public/models/taleem-boy.glb")
OUT = os.path.join(ROOT, "public/videos/morning-routine.mp4")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
if not os.path.exists(MODEL):
    raise RuntimeError("Missing public/models/taleem-boy.glb")

bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=MODEL)
rig = next((o for o in bpy.context.scene.objects if o.type == "ARMATURE"), None)
if rig is None: raise RuntimeError("The GLB does not contain an armature")

def mat(name, color, rough=0.8, metallic=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF"); p.inputs["Base Color"].default_value=(*color,1); p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metallic
    return m
wall=mat("Warm ivory",(0.91,.86,.75)); floor=mat("Oak",(0.34,.19,.09)); blue=mat("Ceramic blue",(.20,.48,.68)); white=mat("Porcelain",(.92,.94,.91)); wood=mat("Honey wood",(.55,.31,.13)); green=mat("Leaf green",(.12,.38,.16)); red=mat("Apple red",(.75,.06,.035))
def cube(name, loc, scale, material, bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(material)
    if bevel: mod=o.modifiers.new("Soft edges","BEVEL"); mod.width=bevel; mod.segments=3
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL"); return o
def sphere(name, loc, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc); o=bpy.context.object; o.name=name; o.scale=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(material)
    for p in o.data.polygons:p.use_smooth=True
    return o
# Three simple, colorful story stations along the same camera axis.
cube("Room floor",(0,0,-.12),(13,8,.2),floor)
cube("Room backdrop",(0,2.7,2.4),(13,.18,5),wall)
# Bedroom props
bed=cube("Bed frame",(-3.6,.1,.28),(2.7,1.7,.45),wood)
cube("Mattress",(-3.6,-.02,.58),(2.55,1.55,.22),white)
cube("Pillow",(-4.45,-.03,.78),(.72,.9,.18),blue)
cube("Bed headboard",(-4.8,.1,1.05),(.16,1.75,1.25),wood)
# Bathroom props
cube("Bathroom vanity",(0,.1,.65),(1.8,.8,1.25),white)
cube("Sink basin",(0,-.12,1.32),(1.15,.62,.18),blue)
cube("Mirror",(0,.55,2.15),(1.25,.08,1.2),blue)
cube("Mirror shine",(0,.49,2.15),(1.05,.025,1.0),white)
# Kitchen props
cube("Kitchen counter",(3.6,.1,.7),(2.4,.85,1.3),wood)
cube("Breakfast table",(3.6,-.7,.85),(1.65,.85,.12),wood)
sphere("Apple",(3.25,-.7,1.08),(.16,.16,.18),red)
cube("Toast",(3.85,-.7,1.1),(.35,.28,.08),wood)
# Decorative windows and plant
for x in [-5.4,0,5.4]:
    cube("Window frame",(x,2.55,2.7),(1.15,.12,1.25),blue)
    cube("Window light",(x,2.47,2.7),(.98,.04,1.08),white)
for z in [.7,1.0,1.3]:
    sphere("Plant leaf",(5.4,-.1,z),(.18,.12,.28),green)
# Character scale and placement
rig.location=(-3.6,-.55,0)
rig.rotation_euler[2]=0
rig.scale=(1.0,)*3
bpy.context.view_layer.update()
# Camera frames the full three-station stage; the character moves between stations.
bpy.ops.object.camera_add(location=(0,-12,3.2)); cam=bpy.context.object
def point(obj, target): obj.rotation_euler=(Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()
point(cam,(0,0,1.45)); bpy.context.scene.camera=cam; cam.data.lens=48
# Soft studio lighting
bpy.ops.object.light_add(type="AREA", location=(-3,-5,7)); key=bpy.context.object; key.data.energy=1600; key.data.shape="DISK"; key.data.size=7
bpy.ops.object.light_add(type="AREA", location=(4,1,5)); fill=bpy.context.object; fill.data.energy=900; fill.data.size=5
scene=bpy.context.scene
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples=32
scene.render.resolution_x=1280; scene.render.resolution_y=720; scene.render.resolution_percentage=100
scene.render.fps=24; scene.frame_start=1; scene.frame_end=24*24
scene.world.color=(.22,.22,.22)
scene.view_settings.view_transform="Standard"
scene.render.image_settings.file_format="FFMPEG"
scene.render.ffmpeg.format="MPEG4"; scene.render.ffmpeg.codec="H264"; scene.render.ffmpeg.constant_rate_factor="MEDIUM"; scene.render.ffmpeg.ffmpeg_preset="GOOD"
scene.render.filepath=OUT
# Animate root travel, head, torso and arms. Each beat is deliberately readable for young learners.
def pose(frame, root_x, head_y=0, left_x=0, right_x=0, chest_x=0):
    rig.location.x=root_x; rig.keyframe_insert(data_path="location",frame=frame)
    for name,axis,val in [("head",1,head_y),("chest",0,chest_x),("upper_arm.L",0,left_x),("upper_arm.R",0,right_x)]:
        pb=rig.pose.bones.get(name)
        if pb:
            pb.rotation_mode="XYZ"; pb.rotation_euler[axis]=val
            pb.keyframe_insert(data_path="rotation_euler",frame=frame,group=name)
# Wake/stretch beside bed, move to sink, brush, move to breakfast and wave.
pose(1,-3.6); pose(36,-3.6,head_y=-.08,left_x=-.9,right_x=.9); pose(60,-3.6,head_y=.04,left_x=0,right_x=0)
pose(84,-1.8); pose(108,0); pose(132,0,head_y=.08,left_x=-.55,right_x=-.55); pose(168,0,head_y=0,left_x=-.55,right_x=-.55)
pose(192,1.8); pose(216,3.6); pose(240,3.6,head_y=-.08,left_x=-.25,right_x=-.25); pose(288,3.6,head_y=.06,left_x=-.7,right_x=.7)
# Camera/title-free clean video, teacher can narrate live.
scene.frame_set(1)
bpy.ops.render.render(animation=True)
print("Rendered ready-to-play video:", OUT)

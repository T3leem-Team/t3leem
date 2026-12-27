import bpy, math, os
from mathutils import Vector

# T3leem reusable stylized school-age boy. Generated in Blender and exported as GLB.
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.armatures, bpy.data.actions):
    pass

def mat(name, color, rough=0.72):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1); bs.inputs['Roughness'].default_value=rough
    return m
skin=mat('Warm skin',(0.72,0.39,0.23)); hair=mat('Deep brown hair',(0.075,0.035,0.022))
hoodie=mat('Sky blue hoodie',(0.035,0.30,0.72)); trim=mat('Hoodie details',(0.18,0.62,0.95))
pants=mat('Navy trousers',(0.035,0.075,0.19)); shoes=mat('Sneakers',(0.92,0.93,0.88)); sole=mat('Shoe soles',(0.12,0.14,0.18))
white=mat('Eye whites',(0.98,0.98,0.95)); iris=mat('Brown irises',(0.12,0.055,0.025)); black=mat('Pupils',(0.012,0.009,0.008)); blush=mat('Cheeks',(0.82,0.24,0.20)); mouthmat=mat('Mouth',(0.12,0.018,0.018))
def uv(name, loc, scale, material, parent=None, bone=None, seg=24, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth=True
    if parent:
        o.parent=parent
        if bone: o.parent_type='BONE'; o.parent_bone=bone
    return o
def cyl_between(name,a,b,r,material,parent=None,bone=None,vertices=16):
    d=Vector(b)-Vector(a); mid=(Vector(a)+Vector(b))/2
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=r, depth=d.length, location=mid)
    o=bpy.context.object; o.name=name; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); o.data.materials.append(material)
    bevel=o.modifiers.new('Soft rounded edges','BEVEL'); bevel.width=.055; bevel.segments=3
    o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    if parent: o.parent=parent; o.parent_type='BONE'; o.parent_bone=bone
    return o

# Armature with clear, reusable body controls
ad=bpy.data.armatures.new('Boy_Rig'); rig=bpy.data.objects.new('Boy_Rig',ad); bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig; rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
bones={}
def bone(name,head,tail,parent=None):
    b=ad.edit_bones.new(name); b.head=head; b.tail=tail
    if parent: b.parent=ad.edit_bones[parent]
    bones[name]=b
bone('root',(0,0,0),(0,0,.35))
bone('hips',(0,0,.85),(0,0,1.18),'root')
bone('spine',(0,0,1.18),(0,0,1.75),'hips')
bone('chest',(0,0,1.75),(0,0,2.08),'spine')
bone('neck',(0,0,2.08),(0,0,2.25),'chest')
bone('head',(0,0,2.25),(0,0,2.85),'neck')
for side,sgn in [('L',1),('R',-1)]:
    bone('upper_arm.'+side,(sgn*.34,0,1.98),(sgn*.63,0,1.65),'chest')
    bone('forearm.'+side,(sgn*.63,0,1.65),(sgn*.72,0,1.32),'upper_arm.'+side)
    bone('hand.'+side,(sgn*.72,0,1.32),(sgn*.74,0,1.18),'forearm.'+side)
    bone('thigh.'+side,(sgn*.16,0,.98),(sgn*.18,0,.57),'hips')
    bone('shin.'+side,(sgn*.18,0,.57),(sgn*.18,0,.17),'thigh.'+side)
    bone('foot.'+side,(sgn*.18,0,.17),(sgn*.18,-.25,.10),'shin.'+side)
bpy.ops.object.mode_set(mode='OBJECT'); rig.show_in_front=True

def part(name,loc,scale,material,b):
    return uv(name,loc,scale,material,rig,b)
# Torso, head and hair
part('Hoodie body',(0,0,1.67),(.43,.29,.53),hoodie,'spine')
part('Hoodie hem',(0,-.002,1.25),(.42,.30,.10),trim,'hips')
part('Hood',(0,.12,2.02),(.34,.25,.22),hoodie,'chest')
part('Neck',(0,0,2.17),(.14,.14,.19),skin,'neck')
part('Head',(0,-.015,2.53),(.34,.30,.42),skin,'head')
part('Hair cap',(0,.015,2.82),(.35,.31,.22),hair,'head')
part('Hair fringe',(0,-.265,2.76),(.29,.075,.13),hair,'head')
for x in [-.21,-.08,.08,.21]:
    part('Hair lock',(x,-.265,2.72+(.025 if abs(x)>.1 else 0)),(.075,.065,.12),hair,'head')
# ears
for s in [-1,1]: part('Ear',(s*.34,-.01,2.51),(.075,.07,.105),skin,'head')
# Eyes and facial details facing -Y
for x in [-.13,.13]:
    part('Eye white',(x,-.294,2.57),(.075,.035,.095),white,'head')
    part('Iris',(x+.008,-.326,2.565),(.037,.018,.052),iris,'head')
    part('Pupil',(x+.01,-.342,2.565),(.018,.012,.03),black,'head')
    part('Eye sparkle',(x+.02,-.352,2.59),(.009,.006,.012),white,'head')
    part('Eyebrow',(x,-.30,2.69),(.075,.025,.022),hair,'head')
for x in [-.22,.22]: part('Cheek',(x,-.277,2.43),(.055,.018,.035),blush,'head')
part('Nose',(0,-.33,2.48),(.045,.045,.05),skin,'head')
part('Smile',(0,-.307,2.37),(.075,.018,.025),mouthmat,'head')
# hoodie drawstrings
for x in [-.07,.07]:
    cyl_between('Drawstring',(x,-.294,1.96),(x,-.30,1.72),.012,white,rig,'chest',10)
# arms, hands
for s,sgn in [('L',1),('R',-1)]:
    cyl_between('Sleeve',(sgn*.34,0,1.98),(sgn*.63,0,1.65),.145,hoodie,rig,'upper_arm.'+s,20)
    part('Cuff',(sgn*.63,0,1.65),(.13,.14,.075),trim,'forearm.'+s)
    cyl_between('Forearm',(sgn*.63,0,1.65),(sgn*.72,0,1.32),.095,hoodie,rig,'forearm.'+s,16)
    part('Hand',(sgn*.74,-.01,1.25),(.105,.09,.12),skin,'hand.'+s)
    cyl_between('Trouser leg',(sgn*.16,0,.98),(sgn*.18,0,.57),.15,pants,rig,'thigh.'+s,20)
    cyl_between('Lower trouser',(sgn*.18,0,.57),(sgn*.18,0,.17),.105,pants,rig,'shin.'+s,16)
    part('Sneaker',(sgn*.18,-.11,.12),(.14,.25,.105),shoes,'foot.'+s)
    part('Sneaker sole',(sgn*.18,-.12,.055),(.145,.25,.035),sole,'foot.'+s)
# small hoodie pocket
part('Kangaroo pocket',(0,-.286,1.48),(.23,.025,.12),trim,'spine')

# Animation-ready idle action (body bones can be driven by the scene timeline)
bpy.context.view_layer.objects.active=rig; rig.select_set(True)
bpy.ops.object.mode_set(mode='POSE')
for p in rig.pose.bones: p.rotation_mode='XYZ'
head=rig.pose.bones['head']; chest=rig.pose.bones['chest']
for frame,angle in [(1,0),(20,.035),(40,0),(60,-.035),(80,0)]:
    head.rotation_euler[1]=angle; head.keyframe_insert(data_path='rotation_euler',frame=frame,group='Head')
    chest.rotation_euler[1]=-angle*.25; chest.keyframe_insert(data_path='rotation_euler',frame=frame,group='Body')
bpy.ops.object.mode_set(mode='OBJECT')
scene=bpy.context.scene; scene.frame_start=1; scene.frame_end=80; scene.render.fps=24
# NLA action is exported with the rig
for a in bpy.data.actions:
    pass
# Select only asset
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True)
for o in bpy.context.scene.objects:
    if o!=rig: o.select_set(True)
bpy.context.view_layer.objects.active=rig
out=os.environ.get('GLB_OUT','public/models/taleem-boy.glb')
os.makedirs(os.path.dirname(out),exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=True, export_skins=True, export_morph=True, export_materials='EXPORT', export_yup=True)
print('Exported',out)

# Build revision: ensure generated binary is force-added by the workflow.

# CI trigger: regenerate the checked-in GLB from the main branch workflow.

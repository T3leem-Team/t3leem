import bpy
import math
import os
from mathutils import Vector

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../public/models/lesson-companion"))
os.makedirs(OUT, exist_ok=True)

def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    # Keep pre-created shared materials/actions alive; Blender removes unused
    # material datablocks here otherwise and later object creation gets stale refs.

def mat(name, color, metallic=0.0, roughness=0.55):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_fake_user = True  # Preserve shared materials when room objects are cleared.
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Metallic"].default_value = metallic
    bs.inputs["Roughness"].default_value = roughness
    return m

WALL = mat("Warm ivory plaster", (0.78, 0.73, 0.63))
FLOOR = mat("Oak floor", (0.34, 0.19, 0.10))
WOOD = mat("Honey oak furniture", (0.48, 0.28, 0.14))
DARK = mat("Graphite trim", (0.055, 0.075, 0.09), 0.35)
BOARD = mat("Deep green smart board", (0.025, 0.12, 0.13), 0.08, 0.3)
GLASS = mat("Blue window glass", (0.24, 0.55, 0.68), 0.15, 0.18)
WHITE = mat("Warm white", (0.93, 0.91, 0.83))
SKIN = mat("Skin warm", (0.68, 0.40, 0.25))
HAIR = mat("Dark hair", (0.055, 0.035, 0.025))
SHIRT = [mat("Uniform teal", (0.06,0.34,0.38)), mat("Uniform coral",(0.72,0.22,0.16)), mat("Uniform blue",(0.12,0.25,0.52)), mat("Uniform mustard",(0.75,0.48,0.10)), mat("Uniform plum",(0.38,0.18,0.38)), mat("Uniform sage",(0.27,0.42,0.27)), mat("Teacher navy",(0.045,0.12,0.22))]
PANTS = mat("Uniform trousers", (0.10,0.14,0.19))
SHOE = mat("Shoes", (0.035,0.045,0.055))
EYE = mat("Eyes", (0.012,0.009,0.008))
MOUTH = mat("Mouth", (0.22,0.045,0.035))

def cube(name, loc, scale, material, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material: o.data.materials.append(material)
    if bevel:
        mod=o.modifiers.new("Soft furniture edges","BEVEL"); mod.width=bevel; mod.segments=3
        o.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return o

def uv(name, loc, scale, material, segments=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=16, radius=1, location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth=True
    return o

def cylinder_between(name, a, b, radius, material):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=d.length, location=(a+b)/2)
    o=bpy.context.object; o.name=name; o.rotation_mode="QUATERNION"; o.rotation_quaternion=d.to_track_quat("Z","Y")
    o.data.materials.append(material)
    bevel=o.modifiers.new("Rounded ends","BEVEL"); bevel.width=radius*0.22; bevel.segments=3
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o

def build_room():
    cube("Classroom floor", (0,-0.12,0), (13,0.24,12), FLOOR, 0.03)
    cube("Back wall", (0,3.0,-6), (13,6,0.22), WALL)
    cube("Left wall", (-6.5,3,0), (0.22,6,12), WALL)
    cube("Right wall", (6.5,3,0), (0.22,6,12), WALL)
    cube("Ceiling", (0,6.1,0), (13,0.18,12), WHITE, 0.02)
    # Front presentation wall and large smartboard
    cube("Smart board frame", (0,3.25,-5.82), (6.6,2.5,0.18), DARK, 0.12)
    cube("Smart board surface", (0,3.25,-5.70), (6.28,2.18,0.035), BOARD, 0.025)
    cube("Board tray", (0,1.92,-5.58), (3.0,0.09,0.18), WOOD, 0.025)
    # Window bays on left wall with mullions
    for z in (-3.8,-0.2,3.4):
        cube("Window glass", (-6.36,3.65,z), (0.035,2.15,2.65), GLASS, 0.015)
        for y in (2.55,4.75): cube("Window frame",(-6.31,y,z),(0.09,0.08,2.8),WHITE,0.02)
        for zz in (z-1.38,z+1.38): cube("Window sill",(-6.31,3.65,zz),(0.09,2.3,0.08),WHITE,0.02)
        cube("Window mullion",(-6.30,3.65,z),(0.09,2.15,0.07),WHITE,0.015)
    # desks and chairs: two rows, three columns
    for row,z in enumerate((1.2,3.9)):
        for col,x in enumerate((-2.7,0,2.7)):
            cube("Student desk top",(x,1.25,z),(1.75,0.13,0.95),WOOD,0.10)
            for dx in (-0.68,0.68):
                for dz in (-0.32,0.32):
                    cylinder_between("Desk leg",(x+dx,0.12,z+dz),(x+dx,1.20,z+dz),0.045,DARK)
            cube("Student chair seat",(x,0.78,z+0.95),(1.0,0.12,0.78),SHIRT[2],0.06)
            cube("Student chair back",(x,1.22,z+1.30),(1.0,0.9,0.12),SHIRT[2],0.06)
    # teacher lectern, storage, plants and lights
    cube("Teacher lectern",(0,0.85,-3.65),(1.45,1.7,0.9),WOOD,0.12)
    cube("Storage cabinet", (5.65,1.1,-4.4),(1.0,2.2,1.2),WOOD,0.08)
    for y in (0.55,1.15,1.75):
        cube("Cabinet shelf",(5.0,y,-4.4),(0.08,0.05,1.1),DARK,0.01)
    for x in (-3.7,3.8):
        cylinder_between("Plant pot",(x,0.05,-4.8),(x,0.55,-4.8),0.28,WOOD)
        for dx,dz in ((0.0,0.0),(0.2,0.05),(-0.18,-0.08)):
            uv("Plant leaves",(x+dx,0.95,dz-4.8),(0.20,0.55,0.18),SHIRT[5])
    for x in (-3.5,0,3.5):
        cube("Ceiling light",(x,5.94,0),(1.8,0.06,0.42),WHITE,0.12)
    # teacher floor marker
    cube("Presentation rug",(0,0.015,-2.6),(4.2,0.035,1.6),SHIRT[0],0.18)

def create_rig(name, outfit, hair, skin, variant):
    arm_data=bpy.data.armatures.new(name+" Armature")
    arm=bpy.data.objects.new(name+" Rig",arm_data); bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm; arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bones={}
    specs={
      "root":((0,0,0),(0,0.95,0),None),
      "spine":((0,0.95,0),(0,1.65,0),"root"),
      "head":((0,1.65,0),(0,2.25,0),"spine"),
      "upper_arm.L":((-.28,1.55,0),(-.62,1.12,0),"spine"),
      "forearm.L":((-.62,1.12,0),(-.72,.78,0),"upper_arm.L"),
      "hand.L":((-.72,.78,0),(-.72,.62,0),"forearm.L"),
      "upper_arm.R":((.28,1.55,0),(.62,1.12,0),"spine"),
      "forearm.R":((.62,1.12,0),(.72,.78,0),"upper_arm.R"),
      "hand.R":((.72,.78,0),(.72,.62,0),"forearm.R"),
      "thigh.L":((-.16,.9,0),(-.18,.48,0),"root"),
      "shin.L":((-.18,.48,0),(-.18,.12,0),"thigh.L"),
      "foot.L":((-.18,.12,0),(-.18,.08,.28),"shin.L"),
      "thigh.R":((.16,.9,0),(.18,.48,0),"root"),
      "shin.R":((.18,.48,0),(.18,.12,0),"thigh.R"),
      "foot.R":((.18,.12,0),(.18,.08,.28),"shin.R"),
    }
    for bn,(head,tail,parent) in specs.items():
        b=arm_data.edit_bones.new(bn); b.head=head; b.tail=tail
        if parent: b.parent=arm_data.edit_bones[parent]
        bones[bn]=b
    bpy.ops.object.mode_set(mode="OBJECT")
    arm.select_set(False)
    def part(label, loc, scale, material, bone, shape="sphere"):
        if shape=="cylinder":
            o=cylinder_between(name+" "+label,(loc[0],loc[1]-scale[1]/2,loc[2]),(loc[0],loc[1]+scale[1]/2,loc[2]),scale[0],material)
        else: o=uv(name+" "+label,loc,scale,material)
        vg=o.vertex_groups.new(name=bone); vg.add(list(range(len(o.data.vertices))),1.0,"REPLACE")
        mod=o.modifiers.new("Armature deformation","ARMATURE"); mod.object=arm
        return o
    # torso and neck/head
    part("torso",(0,1.30,0),(.43,.58,.25),outfit,"spine")
    part("neck",(0,1.67,0),(.14,.20,.14),skin,"head")
    part("head",(0,1.98,0),(.39,.46,.34),skin,"head")
    part("hair cap",(0,2.27,-.015),(.40,.23,.35),hair,"head")
    # ears, eyes, nose and smile
    for side in (-1,1):
        part("ear",(side*.39,2.0,0),(.09,.13,.08),skin,"head")
        part("eye",(side*.145,2.05,.302),(.052,.067,.025),EYE,"head")
        part("brow",(side*.145,2.17,.30),(.085,.025,.025),hair,"head")
    part("nose",(0,1.98,.34),(.065,.10,.07),skin,"head")
    part("mouth",(0,1.84,.325),(.105,.026,.025),MOUTH,"head")
    # arms, forearms and hands
    for side,suffix in ((-1,"L"),(1,"R")):
        part("upper arm "+suffix,(side*.47,1.37,0),(.15,.34,.15),outfit,"upper_arm."+suffix)
        part("forearm "+suffix,(side*.67,.95,0),(.12,.29,.12),skin,"forearm."+suffix)
        part("hand "+suffix,(side*.72,.69,.02),(.13,.14,.12),skin,"hand."+suffix)
        part("trouser "+suffix,(side*.17,.68,0),(.17,.38,.19),PANTS,"thigh."+suffix)
        part("shin "+suffix,(side*.18,.29,0),(.13,.28,.14),PANTS,"shin."+suffix)
        part("shoe "+suffix,(side*.18,.10,.10),(.17,.11,.28),SHOE,"foot."+suffix)
    # small outfit detail
    part("collar",(0,1.58,.22),(.22,.10,.04),WHITE,"spine")
    part("badge",(0.22,1.42,.24),(.07,.10,.025),WHITE,"spine")
    # Create each clip as its own NLA track so glTF exports every action.
    clips = []
    def action(action_name, keys):
        act=bpy.data.actions.new(name=action_name)
        arm.animation_data_create(); arm.animation_data.action=act
        for frame, bone_name, rotation in keys:
            pb=arm.pose.bones[bone_name]
            pb.rotation_mode="XYZ"; pb.rotation_euler=rotation
            pb.keyframe_insert(data_path="rotation_euler",frame=frame,group=bone_name)
        for fcurve in act.fcurves:
            for kp in fcurve.keyframe_points: kp.interpolation="BEZIER"
        clips.append(act)
        return act
    action("Idle",[(1,"head",(0,0,0)),(30,"head",(0,0.025,0)),(60,"head",(0,0,0))])
    action("Walk",[(1,"upper_arm.L",(0,0,-.35)),(1,"upper_arm.R",(0,0,.35)),(16,"upper_arm.L",(0,0,.35)),(16,"upper_arm.R",(0,0,-.35)),(31,"upper_arm.L",(0,0,-.35)),(31,"upper_arm.R",(0,0,.35))])
    action("Sit",[(1,"thigh.L",(-.95,0,0)),(1,"thigh.R",(-.95,0,0)),(1,"shin.L",(1.0,0,0)),(1,"shin.R",(1.0,0,0))])
    action("Stand",[(1,"thigh.L",(0,0,0)),(1,"thigh.R",(0,0,0)),(1,"shin.L",(0,0,0)),(1,"shin.R",(0,0,0))])
    action("Talk",[(1,"head",(0,0,0)),(12,"head",(.025,0,.02)),(24,"head",(0,0,0))])
    action("Write",[(1,"upper_arm.R",(-.8,0,-.45)),(18,"forearm.R",(-.55,0,0)),(36,"forearm.R",(-.35,0,0))])
    action("Point",[(1,"upper_arm.R",(-1.1,0,-.8)),(1,"forearm.R",(-.1,0,0))])
    action("Raise_Hand",[(1,"upper_arm.R",(-2.5,0,-.15)),(1,"forearm.R",(-.2,0,0))])
    action("Wave",[(1,"upper_arm.R",(-2.3,0,-.1)),(1,"forearm.R",(-.5,0,0)),(10,"forearm.R",(-.1,0,0)),(20,"forearm.R",(-.5,0,0))])
    # Put every action on a separate NLA track. The glTF exporter then
    # writes each track as a separately selectable animation clip.
    arm.animation_data.action = None
    for clip in clips:
        track = arm.animation_data.nla_tracks.new()
        track.name = clip.name
        track.strips.new(clip.name, 1, clip)

    # export selected character and its animation clips
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    for obj in bpy.context.scene.objects:
        if obj.type=="MESH" and obj.name.startswith(name+" "): obj.select_set(True)
    bpy.context.view_layer.objects.active=arm
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name.lower().replace(" ","-")+".glb"), export_format="GLB", use_selection=True, export_animations=True, export_nla_strips=True, export_force_sampling=True, export_yup=False)
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)

def export_room():
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,"classroom.glb"),export_format="GLB",use_selection=True,export_materials="EXPORT",export_apply=True,export_yup=False)
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)

def main():
    clear_scene()
    build_room()
    export_room()
    # Seven coherent stylized characters, differentiated by clothing/hair palettes.
    variants=[
      ("Teacher",SHIRT[6],HAIR,SKIN,0),
      ("Student-1",SHIRT[0],HAIR,SKIN,1),
      ("Student-2",SHIRT[1],mat("Chestnut hair",(0.18,0.07,0.025)),mat("Skin tan",(0.48,0.27,0.16)),2),
      ("Student-3",SHIRT[2],mat("Curly dark hair",(0.035,0.025,0.02)),mat("Skin medium",(0.58,0.34,0.22)),3),
      ("Student-4",SHIRT[3],mat("Warm brown hair",(0.24,0.11,0.045)),mat("Skin light",(0.78,0.55,0.39)),4),
      ("Student-5",SHIRT[4],mat("Black hair",(0.018,0.018,0.025)),mat("Skin olive",(0.62,0.43,0.29)),5),
      ("Student-6",SHIRT[5],mat("Auburn hair",(0.30,0.08,0.035)),mat("Skin warm light",(0.73,0.48,0.32)),6),
    ]
    for args in variants:
        create_rig(*args)
    print("Generated classroom.glb, teacher.glb, and student-1..6.glb in",OUT)

if __name__=="__main__":
    main()

"""Run from studio-de-anto with blender -b -P scripts/tutor.py"""
import bpy as b, math, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
def mat(name,c,glow=0):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.32
 if glow:
  p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=glow
 return m
white=mat('Porcelana',(.85,.9,1));ink=mat('Cristal',(.007,.014,.04));blue=mat('Indigo',(.16,.09,.65));mint=mat('Luz',(.04,.93,.81),2)
def box(name,loc,d,m,r):
 b.ops.mesh.primitive_cube_add(location=loc);o=b.context.object;o.name=name;o.dimensions=d;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 v=o.modifiers.new('Curva','BEVEL');v.width=r;v.segments=8
 o.modifiers.new('Normal','WEIGHTED_NORMAL');o.data.materials.append(m);return o
box('Casco',(0,0,.54),(2,1.42,1.5),white,.52)
box('Visor',(0,-.57,.54),(1.81,.55,1.13),ink,.27)
box('Cuerpo',(0,0,-.76),(1.36,1,1.03),blue,.43)
box('Cuello',(0,0,-.24),(.8,.7,.28),ink,.12)
box('Insignia',(0,-.51,-.75),(.36,.055,.12),mint,.025)
for i in [-1,1]:
 box('Ojo',(.37*i,-.85,.6),(.145,.065,.34),mint,.032)
 box('Auricular',(i,0,.49),(.28,.76,.75),blue,.135)
 box('Brazo',(i*.85,0,-.7),(.39,.55,.77),white,.19).rotation_euler.y=-i*.35
 box('Pie',(.38*i,-.08,-1.34),(.55,.76,.33),ink,.16)
for i in range(-5,6):
 box('Sonrisa',(i*.034,-.851,.27+.003*i*i),(.045,.04,.046),mint,.018)
box('Antena',(.51,0,1.36),(.06,.06,.4),blue,.025)
box('Señal',(.51,0,1.58),(.23,.23,.23),mint,.114)
path=os.path.abspath('frontend/public/assets/anto')
b.ops.export_scene.gltf(filepath=path+'.glb',export_apply=True)
def aim(o):o.rotation_euler=(Vector((0,0,.05))-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power in [((-4,-4,5),650),((4,-3,2),350),((1,3,4),900)]:
 b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;o.data.energy=power;o.data.size=4;aim(o)
b.ops.object.camera_add(location=(2,-8,1.6));s=b.context.scene;s.camera=b.context.object;aim(s.camera);s.camera.data.type='ORTHO';s.camera.data.ortho_scale=3.65
s.render.engine='CYCLES';s.cycles.use_denoising=False;s.cycles.samples=24;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=512;s.render.filepath=path+'.png'
b.ops.render.render(write_still=True)

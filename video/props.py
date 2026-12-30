"""Render three branded paper cups with Blender 4.3. Run from the repository root."""
import bpy, os
from mathutils import Vector
from math import pi, sin, cos

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=24
sc.cycles.use_denoising=True
sc.cycles.max_bounces=4
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.render.resolution_x=1100
sc.render.resolution_y=1400
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=bpy.data.worlds.new("Softbox")
sc.world.color=(0.38,0.34,0.30)
def material(name,col,rough=.52,grain=.05):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 n=m.node_tree.nodes
 b=n.get("Principled BSDF")
 b.inputs["Base Color"].default_value=(*col,1)
 b.inputs["Roughness"].default_value=rough
 noise=n.new("ShaderNodeTexNoise")
 noise.inputs['Scale'].default_value=220
 bump=n.new("ShaderNodeBump")
 bump.inputs['Strength'].default_value=grain
 bump.inputs['Distance'].default_value=.013
 m.node_tree.links.new(noise.outputs["Fac"],bump.inputs["Height"])
 m.node_tree.links.new(bump.outputs["Normal"],b.inputs["Normal"])
 return m

white=material('Porcelain paper',(.96,.865,.673))
black=material('Espresso',(.018,.014,.015),.34,.12)
mug=material('Sleeve',(1,.41,.003),.56,.18)
n=mug.node_tree.nodes
links=mug.node_tree.links
b=n.get('Principled BSDF')
im=n.new("ShaderNodeTexImage")
im.image=bpy.data.images.load(os.path.abspath('assets/merchant-tools.png'))
im.extension='EXTEND'
links.new(im.outputs['Color'],b.inputs['Base Color'])
def revolve(name,path,mat,uv=False):
 N=256
 verts=[];faces=[]
 for r,z in path:
  for i in range(N):
   a=2*pi*(i/N-.5)
   verts.append((r*sin(a),-r*cos(a),z))
 for j in range(len(path)-1):
  for i in range(N):
   a=j*N+i;b=j*N+(i+1)%N
   faces.append((a,b,b+N,a+N))
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 mesh.update()
 ob=bpy.data.objects.new(name,mesh)
 sc.collection.objects.link(ob)
 mesh.materials.append(mat)
 for p in mesh.polygons:p.use_smooth=True
 if uv:
  uvl=mesh.uv_layers.new()
  for p in mesh.polygons:
   for q in p.loop_indices:
    index=mesh.loops[q].vertex_index
    uvl.data[q].uv=(.5+(index%N/N-.5)*3.95,.5+(verts[index][2]-1.37)/1.50)
 bevel=ob.modifiers.new('Rolled edges','BEVEL');bevel.width=.009;bevel.segments=3;bevel.limit_method='ANGLE'
 return ob
body=revolve("Paper",[(.001,.059),(.69,.059),(.69,.006),(.731,.006),(.736,.037),(1,2.52),(.97,2.55),(.001,2.55)],white)
sleeve=revolve('Sleeve',[(.795,.626),(.824,.626),(.98,2.112),(.949,2.112)],mug,True)
lid=revolve("Lid",[(.98,2.444),(1.044,2.444),(1.062,2.46),(1.065,2.54),(1.053,2.55),(1.031,2.568),(1.008,2.655),(.98,2.68),(.935,2.693),(.9,2.815),(.875,2.83),(.733,2.83),(.715,2.805),(.685,2.7),(.64,2.68),(.42,2.68),(.4,2.697),(.001,2.697)],black)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=16,location=(.0,-.806,2.842))
hole=bpy.context.object;hole.scale=(.139,.053,.085)
mod=lid.modifiers.new("Sip","BOOLEAN");mod.object=hole;mod.operation='DIFFERENCE';hole.hide_render=True
bpy.ops.object.camera_add(location=(0,-10,5.1))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,0,1.43))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=97;sc.camera=cam
for x,y,z,p,size,c in [(-4,-4,7,700,4,(1,.91,.77)),(4,-2,3,155,4,(.85,.89,1)),(2,3,5,820,3,(1,.83,.56)),(-3,1,1,110,2,(1,.83,.69))]:
 bpy.ops.object.light_add(type='AREA',location=(x,y,z))
 l=bpy.context.object;l.data.energy=p;l.data.shape='DISK';l.data.size=size;l.data.color=c
 l.rotation_euler=(Vector((0,0,1.2))-l.location).to_track_quat('-Z','Y').to_euler()
for i,(cup,cap,angle) in enumerate([(white,black,-.23),(black,black,.19),(white,white,0)]):
 body.data.materials[0]=cup;lid.data.materials[0]=cap;sleeve.rotation_euler.z=angle
 sc.render.filepath=os.path.abspath('video/shots/cup'+str(i)+'.png')
 bpy.ops.render.render(write_still=True)

import bpy, math, pathlib, sys
from mathutils import Vector
root=pathlib.Path('/Users/pcg/Projects/redline-v173-test')
out=root/'assets/fleet165'
out.mkdir(exist_ok=True)
for id in ('podracer','apex','batmobile','skycar'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=str(root/'assets/vehicles/fleet192'/id/'vehicle_lod1.glb'))
    meshes=[o for o in scene.objects if o.type=='MESH' and not any(x in o.name.lower() for x in ('exhaust','plume','flame','heat_distort'))]
    points=[o.matrix_world@Vector(p) for o in meshes for p in o.bound_box]
    low=Vector(tuple(min(p[i] for p in points) for i in range(3)));high=Vector(tuple(max(p[i] for p in points) for i in range(3)));center=(low+high)/2;radius=max((p-center).length for p in points)
    for o in scene.objects:
        if o.type=='MESH' and o not in meshes:o.hide_render=True
    def aim(o,p):o.rotation_euler=(p-o.location).to_track_quat('-Z','Y').to_euler()
    def light(name,direction,energy,size):
        d=bpy.data.lights.new(name,'AREA');d.energy=energy*radius*radius;d.shape='DISK';d.size=size*radius
        o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=center+Vector(direction).normalized()*radius*2.4;aim(o,center)
    light('Key',(1,1,2),145,2.2);light('Fill',(-1,1,.7),95,2.0);light('Rim',(0,-1,1.4),165,1.5)
    scene.world=bpy.data.worlds.new('Neutral studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.15,.18,.22,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.6
    c=bpy.data.cameras.new('Card camera');cam=bpy.data.objects.new('Card camera',c);scene.collection.objects.link(cam);scene.camera=cam;cam.location=center+Vector((1,1,.65)).normalized()*radius*4;aim(cam,center);c.type='ORTHO';c.ortho_scale=radius*2.35
    scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
    scene.render.resolution_x=480;scene.render.resolution_y=320;scene.render.resolution_percentage=100;scene.render.film_transparent=True
    scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
    scene.view_settings.view_transform='AgX';scene.render.filepath=str(out/(id+'-v200.png'));bpy.ops.render.render(write_still=True)
    print('TRANSPARENT_RENDER_PASS',id,flush=True)

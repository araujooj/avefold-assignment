"""Build a thin, chamfered electronic-paper blank in Blender. Z=0 is the print surface."""
import bpy
import json
from pathlib import Path

# Round three corners. A larger diagonal identifies the upper right by touch.
outline = [(-420,-246),(420,-246),(420,210),(384,246),(-420,246)]
n = len(outline)
vertices = [(x,y,z) for z in (-5,0) for x,y in outline]
faces = [tuple(reversed(range(n))), tuple(range(n,n*2))]
faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
mesh = bpy.data.meshes.new("Paper")
mesh.from_pydata(vertices, [], faces)
mesh.update()
plate = bpy.data.objects.new("Memex", mesh)
bpy.context.collection.objects.link(plate)
# Treat small vertical edges as corners independently from the thin rim.
import bmesh
bm = bmesh.new()
bm.from_mesh(mesh)
corners = [e for e in bm.edges if abs(e.verts[1].co.z - e.verts[0].co.z)>4]
bmesh.ops.bevel(bm,geom=corners,offset=13,segments=8,profile=0.5,affect='EDGES',clamp_overlap=True)
bm.to_mesh(mesh)
bm.free()
bevel = plate.modifiers.new("Soft rim", "BEVEL")
bevel.width = 1.35
bevel.segments = 4
bevel.angle_limit = 0.6
evaluated = plate.evaluated_get(bpy.context.evaluated_depsgraph_get())
result = evaluated.to_mesh()
result.calc_loop_triangles()
data = dict(positions=[round(x,4) for v in result.vertices for x in v.co],
            indices=[i for tri in result.loop_triangles for i in tri.vertices])
Path(__file__).with_name("plate.json").write_text(json.dumps(data,separators=(',',':'))+'\n')
print("Exported", len(result.loop_triangles),"triangles")
evaluated.to_mesh_clear()

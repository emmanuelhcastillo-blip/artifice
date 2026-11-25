import tempfile, pathlib, gzip, unittest
from anatomy_preflight import shape, macro_targets, joint_indices, offset_obj, read_obj
class SourceTest(unittest.TestCase):
 def test_empty_neutral_valid_and_distinct(self):
  with tempfile.TemporaryDirectory() as d:
   root=pathlib.Path(d);v=[(0.,1.,2.)]*120
   for sex in ('male','female'):
    for name,w,empty in macro_targets(sex):
     with gzip.open(root/(name+'.target.gz'),'wt') as f:
      f.write('# neutral\n' if empty else ''.join(f'{i} {1 if sex=="male" else -1} 0 0\n' for i in range(len(v))))
   m,report=shape(v,root,'male');f,_=shape(v,root,'female')
   self.assertEqual(m[0],(1.,1.,2.));self.assertEqual(f[0],(-1.,1.,2.))
   self.assertEqual(list(report.values())[-1]['vertices'],0)
   name=macro_targets('male')[0][0]
   with gzip.open(root/(name+'.target.gz'),'wt') as stream:stream.write('# missing adult target')
   with self.assertRaises(ValueError):shape(v,root,'male')
 def test_joint_reference_and_preserved_topology(self):
  with tempfile.TemporaryDirectory() as d:
   a=pathlib.Path(d)/'a.obj';b=pathlib.Path(d)/'b.obj'
   a.write_text('v 0 0 0\nv 1 0 0\nv 0 1 0\ng joint-head\nf 1 2 3\n')
   v,g=read_obj(a);self.assertEqual(joint_indices({'strategy':'CUBE','cube_name':'joint-head'},g,3),[0,1,2])
   offset_obj(a,b,[(1,1,1),(2,1,1),(1,2,1)]);v2,g2=read_obj(b)
   self.assertEqual(g,g2);self.assertEqual(v2[0],(1.,1.,1.))
   with self.assertRaises(ValueError):joint_indices({'strategy':'MEAN','vertex_indices':[10]},g,3)
if __name__=='__main__':unittest.main()

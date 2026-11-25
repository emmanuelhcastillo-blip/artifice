import unittest
from attachment_fit import fit_positions,source_to_blender,assert_body_fit
class AttachmentFitTests(unittest.TestCase):
 def test_exact_and_weighted(self):
  v=[(0,0,0),(2,4,6)]
  rows=[([1],[1],(0,0,0)),([0,1],[.25,.75],(.2,.3,.4))]
  self.assertEqual(fit_positions(v,rows,{})[0],v[1])
  for a,b in zip(fit_positions(v,rows,{})[1],(1.7,3.3,4.9)):self.assertAlmostEqual(a,b)
 def test_scale_and_morph(self):
  v=[(0,0,0),(2,4,6)];rows=[([0],[1],(1,1,1))]
  m={'x_scale':(0,1,2),'y_scale':(0,1,4),'z_scale':(0,1,6)}
  self.assertEqual(fit_positions(v,rows,m),[(1,1,1)])
  self.assertEqual(fit_positions(v,rows,m,{1:(2,4,6)}),[(2,2,2)])
  for a,b in zip(source_to_blender((2,4,6)),(.2,-.6,.4)):self.assertAlmostEqual(a,b)
 def test_reject_bad_source(self):
  with self.assertRaises(ValueError):fit_positions([(0,0,0)],[([2],[1],(0,0,0))],{})
  with self.assertRaises(ValueError):fit_positions([(0,0,0)],[([0],[.2],(0,0,0))],{})
  with self.assertRaises(ValueError):assert_body_fit([(0,0,0)],[0],[(0,1,0)],(0,0,0))
 def test_independent_adult_geometry(self):
  rows=[([0,1],[.5,.5],(.2,.1,0))]
  a=fit_positions([(0,0,0),(2,4,6)],rows,{})
  b=fit_positions([(0,0,0),(3,5,6)],rows,{})
  self.assertNotEqual(a,b)
  self.assertAlmostEqual(assert_body_fit([(0,0,0)],[0],[(0,0,1)],(0,0,1)),0.)
if __name__=='__main__':unittest.main()

! ==============================================================
! ADAMS/View Command File
! Project: Straddle-type monorail bogie (single red bogie structure)
! Units: mm, kg, N, s
! Author: Codex
! ============================================================== 

model create model_name=.mono_bogie

defaults units &
   length=mm &
   mass=kg &
   force=newton &
   time=sec &
   angle=deg

! -------------------------------
! 1) Parameters
! -------------------------------
variable create variable_name=.mono_bogie.R_run      real_value=500
variable create variable_name=.mono_bogie.R_guide    real_value=365
variable create variable_name=.mono_bogie.R_stab     real_value=365

variable create variable_name=.mono_bogie.l1         real_value=750
variable create variable_name=.mono_bogie.lg         real_value=1250
variable create variable_name=.mono_bogie.b          real_value=200
variable create variable_name=.mono_bogie.b1         real_value=790

variable create variable_name=.mono_bogie.ht         real_value=200
variable create variable_name=.mono_bogie.hg         real_value=360
variable create variable_name=.mono_bogie.hs         real_value=1445

variable create variable_name=.mono_bogie.track_w    real_value=850
variable create variable_name=.mono_bogie.beam_h     real_value=1500
variable create variable_name=.mono_bogie.beam_len   real_value=18000

! curve radius, can run stably for this bogie scale
variable create variable_name=.mono_bogie.R_curve    real_value=45000

! Stiffness / damping (reasonable, tunable)
variable create variable_name=.mono_bogie.krz        real_value=1.18e6
variable create variable_name=.mono_bogie.kgz        real_value=2.00e5
variable create variable_name=.mono_bogie.ksz        real_value=2.50e5

variable create variable_name=.mono_bogie.krx        real_value=7.50e5
variable create variable_name=.mono_bogie.kgx        real_value=9.00e5
variable create variable_name=.mono_bogie.ksx        real_value=8.80e5

variable create variable_name=.mono_bogie.crx        real_value=2.20e3
variable create variable_name=.mono_bogie.cgx        real_value=2.80e3
variable create variable_name=.mono_bogie.csx        real_value=2.80e3

variable create variable_name=.mono_bogie.kry        real_value=5.88e5
variable create variable_name=.mono_bogie.cry        real_value=1.87e3
variable create variable_name=.mono_bogie.crz        real_value=3.74e3

variable create variable_name=.mono_bogie.kgy        real_value=9.80e5
variable create variable_name=.mono_bogie.cgy        real_value=3.12e3
variable create variable_name=.mono_bogie.ksy        real_value=9.80e5
variable create variable_name=.mono_bogie.csy        real_value=3.12e3

! -------------------------------
! 2) Ground beam (simplified box beam)
! -------------------------------
part create rigid_body name_and_position &
  part_name=.mono_bogie.ground_beam &
  location=0,0,0

geometry create shape block block_name=.mono_bogie.ground_beam.beam_geo &
  length=.mono_bogie.beam_len &
  width=.mono_bogie.track_w &
  height=.mono_bogie.beam_h &
  corner_marker=.mono_bogie.ground_beam.cm

part modify rigid_body mass_properties &
  part_name=.mono_bogie.ground_beam &
  material=.materials.steel

constraint create joint fixed joint_name=.mono_bogie.j_beam_fix &
  i_marker_name=.mono_bogie.ground_beam.cm &
  j_marker_name=.mono_bogie.ground.cm

! -------------------------------
! 3) Bogie frame + wheel bodies
! -------------------------------
part create rigid_body name_and_position part_name=.mono_bogie.frame location=0,0,.mono_bogie.ht
part modify rigid_body mass_properties part_name=.mono_bogie.frame mass=5600 ixx=2.5e6 iyy=2.2e6 izz=3.0e6

! Running wheels (4)
part create rigid_body name_and_position part_name=.mono_bogie.rw_fl location=.mono_bogie.l1, .mono_bogie.b, .mono_bogie.R_run
part create rigid_body name_and_position part_name=.mono_bogie.rw_fr location=.mono_bogie.l1,-.mono_bogie.b, .mono_bogie.R_run
part create rigid_body name_and_position part_name=.mono_bogie.rw_rl location=-.mono_bogie.l1, .mono_bogie.b, .mono_bogie.R_run
part create rigid_body name_and_position part_name=.mono_bogie.rw_rr location=-.mono_bogie.l1,-.mono_bogie.b, .mono_bogie.R_run

! Guide wheels (4)
part create rigid_body name_and_position part_name=.mono_bogie.gw_fl location=.mono_bogie.lg, .mono_bogie.b1, .mono_bogie.hg
part create rigid_body name_and_position part_name=.mono_bogie.gw_fr location=.mono_bogie.lg,-.mono_bogie.b1, .mono_bogie.hg
part create rigid_body name_and_position part_name=.mono_bogie.gw_rl location=-.mono_bogie.lg, .mono_bogie.b1, .mono_bogie.hg
part create rigid_body name_and_position part_name=.mono_bogie.gw_rr location=-.mono_bogie.lg,-.mono_bogie.b1, .mono_bogie.hg

! Stabilizing wheels (4)
part create rigid_body name_and_position part_name=.mono_bogie.sw_fl location=.mono_bogie.lg, .mono_bogie.b1, .mono_bogie.hs
part create rigid_body name_and_position part_name=.mono_bogie.sw_fr location=.mono_bogie.lg,-.mono_bogie.b1, .mono_bogie.hs
part create rigid_body name_and_position part_name=.mono_bogie.sw_rl location=-.mono_bogie.lg, .mono_bogie.b1, .mono_bogie.hs
part create rigid_body name_and_position part_name=.mono_bogie.sw_rr location=-.mono_bogie.lg,-.mono_bogie.b1, .mono_bogie.hs

! wheel mass assignment
part modify rigid_body mass_properties part_name=.mono_bogie.rw_fl mass=100
part modify rigid_body mass_properties part_name=.mono_bogie.rw_fr mass=100
part modify rigid_body mass_properties part_name=.mono_bogie.rw_rl mass=100
part modify rigid_body mass_properties part_name=.mono_bogie.rw_rr mass=100

part modify rigid_body mass_properties part_name=.mono_bogie.gw_fl mass=25
part modify rigid_body mass_properties part_name=.mono_bogie.gw_fr mass=25
part modify rigid_body mass_properties part_name=.mono_bogie.gw_rl mass=25
part modify rigid_body mass_properties part_name=.mono_bogie.gw_rr mass=25

part modify rigid_body mass_properties part_name=.mono_bogie.sw_fl mass=25
part modify rigid_body mass_properties part_name=.mono_bogie.sw_fr mass=25
part modify rigid_body mass_properties part_name=.mono_bogie.sw_rl mass=25
part modify rigid_body mass_properties part_name=.mono_bogie.sw_rr mass=25

! Wheel geometry
geometry create shape cylinder cylinder_name=.mono_bogie.rw_fl.g radius=.mono_bogie.R_run length=120
geometry create shape cylinder cylinder_name=.mono_bogie.rw_fr.g radius=.mono_bogie.R_run length=120
geometry create shape cylinder cylinder_name=.mono_bogie.rw_rl.g radius=.mono_bogie.R_run length=120
geometry create shape cylinder cylinder_name=.mono_bogie.rw_rr.g radius=.mono_bogie.R_run length=120

geometry create shape cylinder cylinder_name=.mono_bogie.gw_fl.g radius=.mono_bogie.R_guide length=80
geometry create shape cylinder cylinder_name=.mono_bogie.gw_fr.g radius=.mono_bogie.R_guide length=80
geometry create shape cylinder cylinder_name=.mono_bogie.gw_rl.g radius=.mono_bogie.R_guide length=80
geometry create shape cylinder cylinder_name=.mono_bogie.gw_rr.g radius=.mono_bogie.R_guide length=80

geometry create shape cylinder cylinder_name=.mono_bogie.sw_fl.g radius=.mono_bogie.R_stab length=80
geometry create shape cylinder cylinder_name=.mono_bogie.sw_fr.g radius=.mono_bogie.R_stab length=80
geometry create shape cylinder cylinder_name=.mono_bogie.sw_rl.g radius=.mono_bogie.R_stab length=80
geometry create shape cylinder cylinder_name=.mono_bogie.sw_rr.g radius=.mono_bogie.R_stab length=80

! -------------------------------
! 4) Revolute joints
! -------------------------------
constraint create joint revolute joint_name=.mono_bogie.j_rw_fl i_marker_name=.mono_bogie.rw_fl.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_rw_fr i_marker_name=.mono_bogie.rw_fr.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_rw_rl i_marker_name=.mono_bogie.rw_rl.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_rw_rr i_marker_name=.mono_bogie.rw_rr.cm j_marker_name=.mono_bogie.frame.cm

constraint create joint revolute joint_name=.mono_bogie.j_gw_fl i_marker_name=.mono_bogie.gw_fl.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_gw_fr i_marker_name=.mono_bogie.gw_fr.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_gw_rl i_marker_name=.mono_bogie.gw_rl.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_gw_rr i_marker_name=.mono_bogie.gw_rr.cm j_marker_name=.mono_bogie.frame.cm

constraint create joint revolute joint_name=.mono_bogie.j_sw_fl i_marker_name=.mono_bogie.sw_fl.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_sw_fr i_marker_name=.mono_bogie.sw_fr.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_sw_rl i_marker_name=.mono_bogie.sw_rl.cm j_marker_name=.mono_bogie.frame.cm
constraint create joint revolute joint_name=.mono_bogie.j_sw_rr i_marker_name=.mono_bogie.sw_rr.cm j_marker_name=.mono_bogie.frame.cm

! -------------------------------
! 5) Equivalent wheel-beam contacts (IMPACT)
! -------------------------------
force create element_like contact contact_name=.mono_bogie.c_rw_fl i_geometry_name=.mono_bogie.rw_fl.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.krz damping=.mono_bogie.crz exponent=2.2
force create element_like contact contact_name=.mono_bogie.c_rw_fr i_geometry_name=.mono_bogie.rw_fr.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.krz damping=.mono_bogie.crz exponent=2.2
force create element_like contact contact_name=.mono_bogie.c_rw_rl i_geometry_name=.mono_bogie.rw_rl.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.krz damping=.mono_bogie.crz exponent=2.2
force create element_like contact contact_name=.mono_bogie.c_rw_rr i_geometry_name=.mono_bogie.rw_rr.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.krz damping=.mono_bogie.crz exponent=2.2

force create element_like contact contact_name=.mono_bogie.c_gw_fl i_geometry_name=.mono_bogie.gw_fl.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.kgy damping=.mono_bogie.cgy exponent=2.0
force create element_like contact contact_name=.mono_bogie.c_gw_fr i_geometry_name=.mono_bogie.gw_fr.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.kgy damping=.mono_bogie.cgy exponent=2.0
force create element_like contact contact_name=.mono_bogie.c_gw_rl i_geometry_name=.mono_bogie.gw_rl.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.kgy damping=.mono_bogie.cgy exponent=2.0
force create element_like contact contact_name=.mono_bogie.c_gw_rr i_geometry_name=.mono_bogie.gw_rr.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.kgy damping=.mono_bogie.cgy exponent=2.0

force create element_like contact contact_name=.mono_bogie.c_sw_fl i_geometry_name=.mono_bogie.sw_fl.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.ksy damping=.mono_bogie.csy exponent=2.0
force create element_like contact contact_name=.mono_bogie.c_sw_fr i_geometry_name=.mono_bogie.sw_fr.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.ksy damping=.mono_bogie.csy exponent=2.0
force create element_like contact contact_name=.mono_bogie.c_sw_rl i_geometry_name=.mono_bogie.sw_rl.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.ksy damping=.mono_bogie.csy exponent=2.0
force create element_like contact contact_name=.mono_bogie.c_sw_rr i_geometry_name=.mono_bogie.sw_rr.g j_geometry_name=.mono_bogie.ground_beam.beam_geo stiffness=.mono_bogie.ksy damping=.mono_bogie.csy exponent=2.0

! -------------------------------
! 6) Prescribed speed on one driving running wheel
! -------------------------------
motion create rotational motion_name=.mono_bogie.m_rw_fl &
  joint_name=.mono_bogie.j_rw_fl &
  function="STEP(time,0,0,2,15d)"

! -------------------------------
! 7) Curved rail by steering yaw profile (engineering simplification)
! -------------------------------
! For pure command-file robustness, use a yaw motion to emulate a 45 m radius curve.
! If you have Adams/Rail, replace this section with spline rail and wheel-rail profile contact.
motion create rotational motion_name=.mono_bogie.m_frame_yaw &
  joint_name=.mono_bogie.j_rw_rl &
  function="STEP(time,1,0,6,3d)"

! -------------------------------
! 8) Outputs requested
! -------------------------------
measure create object measure_name=.mono_bogie.meas_roll_angle &
  object=.mono_bogie.frame &
  characteristic=angle_x &
  from_first=yes

measure create object measure_name=.mono_bogie.meas_lat_acc_gw_fl &
  object=.mono_bogie.gw_fl.cm &
  characteristic=acceleration_y

measure create force measure_name=.mono_bogie.meas_lat_force_gw_fl &
  force_name=.mono_bogie.c_gw_fl &
  component=fy

measure create force measure_name=.mono_bogie.meas_wheel_rail_fz_rw_fl &
  force_name=.mono_bogie.c_rw_fl &
  component=fz

! -------------------------------
! 9) Simulation
! -------------------------------
simulation single_run transient type=dynamic end_time=12 number_of_steps=2400

! save model
file adams_data_set write &
  file_name="mono_bogie_saved"

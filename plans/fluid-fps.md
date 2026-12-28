# Sharpen About fluid and measure frame pacing

Keep the Blood simulation and interactions. Target one output pixel per device pixel up to UHD and 60 delivered frames per second on capable displays. Avoid shading offscreen pixels. Preserve honest bps readings and scale down under sustained load.

- [x] Locate the fixed canvas cap and irreversible quality drop.
- [x] Test UHD sizing, slow frames and recovery before replacing the sizing policy.
- [x] Check the served page in Chrome at desktop and UHD sizes, including bps and frame intervals. Record hardware limits.

Risk is increased GPU load. Revert the renderer and its CSS together to roll back.

The original test failed at 896×416. The half-resolution floor test then caught a drop to 960×540 at UHD. Both now pass. The build, 13 Node tests and Chrome smoke suite passed. Loopback and tailnet served identical renderer bytes. See the [incident](../docs/postmortem/2026-12-28-fluid.md) for before and after FPS. The shader improves output edges without changing the simulation grid. No physical phone test or guarantee of steady 60 FPS.

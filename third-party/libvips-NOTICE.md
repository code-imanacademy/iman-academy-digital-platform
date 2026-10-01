<!-- Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T10:00Z | Version: 2 (2026-10-01T11:30Z: the Linux package has no LICENSE file; its README and the GNU texts instead) -->
# libvips in this application (D-087, DP-012, DPX-7)

The application image includes sharp 0.35.4 (Apache-2.0), which loads the prebuilt image library
libvips from the package `@img/sharp-libvips-linux-x64` 1.3.3. libvips is licensed under the
GNU Lesser General Public License, version 3 or later. It is used unmodified, as the prebuilt
shared library that package ships.

- The licence: `LGPL-3.0.txt` and `GPL-3.0.txt` in this folder are the GNU texts (from gnu.org,
  2026-10-01; the LGPL is a set of additional permissions on top of the GPL). `libvips-README.md`,
  copied from that package, states the licence of libvips and of each library built into it.
- `libvips-versions.json`, copied from the same package, names the exact libvips version and the
  versions of the libraries built into it.
- Source: the corresponding libvips source is published at https://github.com/libvips/libvips
  (the release tag matching the version in `libvips-versions.json`), and the build scripts of the
  prebuilt package at https://github.com/lovell/sharp-libvips. On request, Iman Academy provides a
  copy of that source for at least three years from the date of each release of this image.
- You may replace the shared library with a modified version of your own, as the LGPL allows.

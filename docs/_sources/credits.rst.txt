Credits
=======

Contributors
------------

- `grovylestand <https://github.com/grovylestand>`_: TI-Nspire CX support, with the Firebird
  emulator in the calculator panel and the Nspire extension.
- `Voblit <https://github.com/voblit>`_: rebuilt the 2011 tiDE, on the ``retro`` branch.
- `Asmodecode <https://github.com/Asmodecode>`_: the calculator images explanation and the targets
  table's TI-84 Evo and TI-Nspire CX rows.

Built into TIde
---------------

- `CEmu <https://github.com/CE-Programming/CEmu>`_ by the CE Programming team: the TI-84 Plus CE,
  TI-83 Premium CE and TI-82 Advanced Edition Python.
- `TilEm <https://sourceforge.net/projects/tilem/>`_ by Benjamin Moody and Thibault Duponchelle, after the
  original by Julien Solignac, with hardware emulation by Luc Bruant: the TI-73, 81, 82, 83, 83 Plus,
  84 Plus, 85 and 86.
- `Wabbitemu <https://github.com/sputt/wabbitemu>`_ by Spencer Putt, Chris Shappell, James Montelongo and
  others: how TIde tells a ROM's model and OS from its bytes comes from its code.
- `Firebird <https://github.com/nspire-emus/firebird>`_ by the nspire-emus team: the TI-Nspire CX.
- `TILP's libraries <https://github.com/debrouxl/tilibs>`_ by Romain Liévin, Lionel Debroux and
  others, built for the web as WebTILP by `Adrien Bertrand <https://github.com/adriweb/tilibs>`_:
  real calculators over USB.
- The `CE C/C++ toolchain <https://github.com/CE-Programming/toolchain>`_ by the CE Programming team,
  with `convbin <https://github.com/mateoconlechuga/convbin>`_ and
  `spasm-ng <https://github.com/alberthdev/spasm-ng>`_.
- `Monaco Editor <https://github.com/microsoft/monaco-editor>`_ by Microsoft and
  `xterm.js <https://github.com/xtermjs/xterm.js>`_: the editor and the terminal.
- `Tauri <https://tauri.app/>`_: the desktop app.
- The web version's timeOS terminal (the Web Tools extension): `Linux <https://kernel.org>`_ with timeOS's
  time machine, `BusyBox <https://busybox.net>`_, `v86 <https://github.com/copy/v86>`_ by copy and others,
  and `SeaBIOS <https://www.seabios.org>`_. Its 64-bit machine is `QEMU <https://www.qemu.org>`_, compiled
  to WebAssembly by `qemu-wasm <https://github.com/ktock/qemu-wasm>`_, with
  `xterm-pty <https://github.com/mame/xterm-pty>`_; tosh (GNU Bash with graphics) is its shell.

Also
----

- The extra toolchains TIde downloads (Settings menu → Toolchains): `fasmg <https://flatassembler.net/>`_ by
  Tomasz Grysztar with `fasmg-ez80 <https://github.com/jacobly0/fasmg-ez80>`_ (jacobly0), `SDCC <https://sdcc.sourceforge.net/>`_,
  `z88dk <https://github.com/z88dk/z88dk>`_, `py2ez80 <https://github.com/Voblit/py2ez80>`_ and
  `tivars <https://github.com/TI-Toolkit/tivars_lib_py>`_ by TI-Toolkit.
- The serial link follows the `TI Link Protocol Guide <https://merthsoft.com/linkguide/>`_.
- TIde works with `Ndless <https://github.com/ndless-nspire/Ndless>`_,
  `Luna <https://github.com/ndless-nspire/Luna>`_ and `py2ez80 <https://github.com/Voblit/py2ez80>`_,
  which you install yourself.

License
-------

TIde is free software under the GNU General Public License v3.0 or later. It includes CEmu (GPLv3),
TilEm (LGPLv2.1 or later, and GPLv3 or later), Firebird (GPLv3) and TILP's libraries (GPLv2 or later).

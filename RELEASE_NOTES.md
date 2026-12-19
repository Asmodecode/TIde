## TIde 2.9.0

- **More toolchains:** a new Toolchains window (in the menu, and in Settings) downloads fasmg with the ez80 includes, SDCC, z88dk and the Python tools py2ez80 and tivars. TIde offers them when a build needs one and puts them on the build's PATH, with the variables they use. (z88dk on Linux comes from your package manager.)
- **Builds use your shell:** ▶ Build runs in your own login shell, so the PATH and variables your shell's startup files set are there too, and TIde's toolchains still come first.

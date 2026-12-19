eZ80 assembly
=============

Instructions and directives. This page is generated from the editor's own help (``scripts/gen-reference.mjs``).

.. contents:: Sections
   :local:
   :depth: 1

Load and exchange
-----------------

ld
~~

.. code-block:: text

   ld r, r'
   ld r, n
   ld rr, nn
   ld r, (hl)
   ld (hl), r
   ld a, (nn)
   ld rr, (nn)
   ld (nn), rr
   ld rr, (ix+d)
   ld sp, hl

Copies a value. 8-bit registers are a b c d e h l; 16/24-bit pairs are bc de hl ix iy sp. In ADL mode pairs are 24-bit and (nn) addresses are 24-bit. Changes no flags (except ld a,i and ld a,r).
push
~~~~

.. code-block:: text

   push rr
   push af

Pushes a register pair onto the stack: 3 bytes in ADL mode, 2 otherwise.
pop
~~~

.. code-block:: text

   pop rr
   pop af

Pops a register pair from the stack: 3 bytes in ADL mode, 2 otherwise.
ex
~~

.. code-block:: text

   ex de, hl
   ex af, af'
   ex (sp), hl
   ex (sp), ix

Swaps two registers, or a register with the top of the stack.
exx
~~~

.. code-block:: text

   exx

Swaps bc, de and hl with their shadow registers bc', de', hl'. The OS uses the shadows, so interrupts must be off.
lea
~~~

.. code-block:: text

   lea rr, ix+d
   lea rr, iy+d

eZ80: loads ix or iy plus a signed offset (−128…127) into a register pair, without changing flags.
pea
~~~

.. code-block:: text

   pea ix+d
   pea iy+d

eZ80: pushes ix or iy plus a signed offset onto the stack.
Arithmetic
----------

add
~~~

.. code-block:: text

   add a, r
   add a, n
   add a, (hl)
   add hl, rr
   add ix, rr

Adds to a, or adds a pair to hl/ix/iy. The 16/24-bit form only sets the carry flag.
adc
~~~

.. code-block:: text

   adc a, r
   adc a, n
   adc hl, rr

Adds with the carry flag.
sub
~~~

.. code-block:: text

   sub a, r
   sub a, n
   sub a, (hl)

Subtracts from a. fasmg also accepts the short form sub r.
sbc
~~~

.. code-block:: text

   sbc a, r
   sbc a, n
   sbc hl, rr

Subtracts with the carry flag (borrow). or a then sbc hl,de is the usual 24-bit subtract.
inc
~~~

.. code-block:: text

   inc r
   inc rr
   inc (hl)
   inc (ix+d)

Adds 1. Pairs don't change flags; 8-bit forms set every flag except carry.
dec
~~~

.. code-block:: text

   dec r
   dec rr
   dec (hl)
   dec (ix+d)

Subtracts 1. Pairs don't change flags; 8-bit forms set every flag except carry.
cp
~~

.. code-block:: text

   cp r
   cp n
   cp (hl)

Compares with a by subtracting without storing. z: equal. c: a is lower (unsigned).
mlt
~~~

.. code-block:: text

   mlt bc
   mlt de
   mlt hl
   mlt sp

eZ80: multiplies the two 8-bit halves of a pair (b×c, d×e, h×l) into the low 16 bits of the pair.
neg
~~~

.. code-block:: text

   neg

Negates a (two's complement).
cpl
~~~

.. code-block:: text

   cpl

Inverts every bit of a.
daa
~~~

.. code-block:: text

   daa

Adjusts a for binary-coded decimal after an add or subtract.
scf
~~~

.. code-block:: text

   scf

Sets the carry flag.
ccf
~~~

.. code-block:: text

   ccf

Inverts the carry flag.
Logic
-----

and
~~~

.. code-block:: text

   and r
   and n
   and (hl)

Bitwise AND with a. Clears carry.
or
~~

.. code-block:: text

   or r
   or n
   or (hl)

Bitwise OR with a. Clears carry; or a is the usual way to clear carry and test a for zero.
xor
~~~

.. code-block:: text

   xor r
   xor n
   xor (hl)

Bitwise XOR with a. xor a sets a to 0 in one byte.
tst
~~~

.. code-block:: text

   tst a, r
   tst a, n
   tst a, (hl)

eZ80: ANDs with a to set the flags, without storing the result.
Rotate and shift
----------------

rlca
~~~~

.. code-block:: text

   rlca

Rotates a left; bit 7 goes to carry and bit 0.
rrca
~~~~

.. code-block:: text

   rrca

Rotates a right; bit 0 goes to carry and bit 7.
rla
~~~

.. code-block:: text

   rla

Rotates a left through carry.
rra
~~~

.. code-block:: text

   rra

Rotates a right through carry.
rlc
~~~

.. code-block:: text

   rlc r
   rlc (hl)

Rotates left; bit 7 goes to carry and bit 0.
rrc
~~~

.. code-block:: text

   rrc r
   rrc (hl)

Rotates right; bit 0 goes to carry and bit 7.
rl
~~

.. code-block:: text

   rl r
   rl (hl)

Rotates left through carry.
rr
~~

.. code-block:: text

   rr r
   rr (hl)

Rotates right through carry.
sla
~~~

.. code-block:: text

   sla r
   sla (hl)

Shifts left; bit 7 goes to carry, 0 comes in. Doubles an unsigned value.
sra
~~~

.. code-block:: text

   sra r
   sra (hl)

Shifts right keeping the sign bit. Halves a signed value.
srl
~~~

.. code-block:: text

   srl r
   srl (hl)

Shifts right; 0 comes in. Halves an unsigned value.
rld
~~~

.. code-block:: text

   rld

Rotates a BCD digit left between a and (hl).
rrd
~~~

.. code-block:: text

   rrd

Rotates a BCD digit right between a and (hl).
Bits
----

bit
~~~

.. code-block:: text

   bit n, r
   bit n, (hl)
   bit n, (iy+d)

Tests bit n (0–7): z is set when the bit is 0.
set
~~~

.. code-block:: text

   set n, r
   set n, (hl)
   set n, (iy+d)

Sets bit n to 1. The OS keeps its flags at (iy+offset).
res
~~~

.. code-block:: text

   res n, r
   res n, (hl)
   res n, (iy+d)

Resets bit n to 0.
Jumps and calls
---------------

jp
~~

.. code-block:: text

   jp nn
   jp cc, nn
   jp (hl)
   jp (ix)

Jumps to an address, or if the condition holds. Conditions: z nz c nc pe po p m.
jr
~~

.. code-block:: text

   jr label
   jr cc, label

Relative jump within −126…129 bytes. Conditions: z nz c nc only. One byte shorter than jp.
djnz
~~~~

.. code-block:: text

   djnz label

Decrements b and jumps if it isn't 0. The classic counted loop.
call
~~~~

.. code-block:: text

   call nn
   call cc, nn

Pushes the return address and jumps. TI-OS routines are called this way.
ret
~~~

.. code-block:: text

   ret
   ret cc

Returns to the caller, optionally only if a condition holds.
reti
~~~~

.. code-block:: text

   reti

Returns from an interrupt.
retn
~~~~

.. code-block:: text

   retn

Returns from a non-maskable interrupt.
rst
~~~

.. code-block:: text

   rst 00h … rst 38h

One-byte call to a fixed address (00h, 08h … 38h).
Block transfer and search
-------------------------

ldir
~~~~

.. code-block:: text

   ldir

Copies bc bytes from (hl) to (de), counting up. The usual memcpy.
lddr
~~~~

.. code-block:: text

   lddr

Copies bc bytes from (hl) to (de), counting down. For overlapping copies to a higher address.
ldi
~~~

.. code-block:: text

   ldi

Copies one byte from (hl) to (de), increments both and decrements bc.
ldd
~~~

.. code-block:: text

   ldd

Copies one byte from (hl) to (de), decrements all three.
cpir
~~~~

.. code-block:: text

   cpir

Searches bc bytes from (hl) upward for the value in a. z is set when found.
cpdr
~~~~

.. code-block:: text

   cpdr

Searches bc bytes from (hl) downward for the value in a.
cpi
~~~

.. code-block:: text

   cpi

Compares (hl) with a, increments hl, decrements bc.
cpd
~~~

.. code-block:: text

   cpd

Compares (hl) with a, decrements hl and bc.
Input and output
----------------

in
~~

.. code-block:: text

   in r, (bc)
   in a, (n)

Reads from an I/O port. On the CE the port address is the full bc.
out
~~~

.. code-block:: text

   out (bc), r
   out (n), a

Writes to an I/O port.
in0
~~~

.. code-block:: text

   in0 r, (n)

eZ80: reads from an internal port 00h–FFh.
out0
~~~~

.. code-block:: text

   out0 (n), r

eZ80: writes to an internal port 00h–FFh.
tstio
~~~~~

.. code-block:: text

   tstio n

eZ80: ANDs the port at c with n to set flags.
ini
~~~

.. code-block:: text

   ini
   inir
   ind
   indr

Block input: reads port bc into (hl), stepping hl and counting b down. The r forms repeat.
outi
~~~~

.. code-block:: text

   outi
   otir
   outd
   otdr

Block output: writes (hl) to port bc, stepping hl and counting b down. The r forms repeat.
otimr
~~~~~

.. code-block:: text

   otim
   otimr
   otdm
   otdmr

eZ80: block output to internal ports at c, stepping c with hl.
inimr
~~~~~

.. code-block:: text

   inim
   inimr
   indm
   indmr

eZ80: block input from internal ports at c, stepping c with hl.
CPU control
-----------

nop
~~~

.. code-block:: text

   nop

Does nothing for one cycle.
halt
~~~~

.. code-block:: text

   halt

Stops until the next interrupt. Hangs if interrupts are off.
di
~~

.. code-block:: text

   di

Disables interrupts. Needed before using the shadow registers or iy freely.
ei
~~

.. code-block:: text

   ei

Enables interrupts, after the next instruction.
im
~~

.. code-block:: text

   im 0
   im 1
   im 2

Sets the interrupt mode. The CE OS uses mode 1.
slp
~~~

.. code-block:: text

   slp

eZ80: enters sleep mode until an interrupt.
stmix
~~~~~

.. code-block:: text

   stmix

eZ80: turns on mixed-memory mode (calls between ADL and Z80 code save the mode).
rsmix
~~~~~

.. code-block:: text

   rsmix

eZ80: turns off mixed-memory mode.
ld mb
~~~~~

.. code-block:: text

   ld mb, a
   ld a, mb

eZ80: sets or reads MBASE, the upper byte of addresses in Z80 mode. ADL mode only.
Mode suffixes
-------------

.sis
~~~~

.. code-block:: text

   call.sis nn

eZ80: short data and immediate (16-bit). Runs one instruction in Z80 mode from ADL code.
.lil
~~~~

.. code-block:: text

   call.lil nn

eZ80: long data and immediate (24-bit). Runs one instruction in ADL mode from Z80 code.
.sil
~~~~

.. code-block:: text

   ld.sil hl, (nn)

eZ80: short data, long immediate.
.lis
~~~~

.. code-block:: text

   ld.lis hl, (nn)

eZ80: long data, short immediate.
.s
~~

.. code-block:: text

   ld.s hl, (ix)

eZ80: short (16-bit) data for this instruction.
.l
~~

.. code-block:: text

   ld.l hl, (ix)

eZ80: long (24-bit) data for this instruction.
Directives (fasmg)
------------------

assume
~~~~~~

.. code-block:: text

   assume adl=1

Tells the assembler the code runs in ADL (24-bit) mode, as all CE programs do.
section
~~~~~~~

.. code-block:: text

   section .text
   section .data
   section .rodata
   section .bss

Starts a section for the linker (CE C toolchain).
public
~~~~~~

.. code-block:: text

   public _name

Exports a label so C code can call it. C names get a leading underscore.
extern
~~~~~~

.. code-block:: text

   extern _name

Uses a label defined in another file, such as a C function.
private
~~~~~~~

.. code-block:: text

   private name

Keeps a label local to this file.
include
~~~~~~~

.. code-block:: text

   include 'file.inc'

Inserts another source file.
equ
~~~

.. code-block:: text

   name equ value
   name := value

Defines a constant. := is fasmg's constant form; = can be redefined.
db
~~

.. code-block:: text

   db 1, 2, 'text', 0

Defines bytes: numbers or quoted text.
dw
~~

.. code-block:: text

   dw 1234h

Defines 16-bit words.
dl
~~

.. code-block:: text

   dl label

Defines 24-bit values, the size of an ADL pointer.
dd
~~

.. code-block:: text

   dd 12345678h

Defines 32-bit values.
rb
~~

.. code-block:: text

   rb 10

Reserves bytes without setting them.
rl
~~

.. code-block:: text

   rl 4

Reserves 24-bit values.
org
~~~

.. code-block:: text

   org address

Sets the address the following code is assembled for.
align
~~~~~

.. code-block:: text

   align 256

Pads to a multiple of the given size.
if
~~

.. code-block:: text

   if condition … else … end if

Assembles a part only when a condition holds.
repeat
~~~~~~

.. code-block:: text

   repeat count … end repeat

Assembles a part several times. % is the 1-based index.
macro
~~~~~

.. code-block:: text

   macro name args … end macro

Defines a macro.
TI-OS routines (ti84pceg.inc)
-----------------------------

_ClrScrnFull
~~~~~~~~~~~~

.. code-block:: text

   call _ClrScrnFull

Clears the home screen and its text buffer.
_ClrLCDFull
~~~~~~~~~~~

.. code-block:: text

   call _ClrLCDFull

Clears the whole LCD, leaving the text buffer.
_HomeUp
~~~~~~~

.. code-block:: text

   call _HomeUp

Moves the text cursor to the top left (curRow and curCol to 0).
_PutS
~~~~~

.. code-block:: text

   ld hl, string
   call _PutS

Prints the zero-terminated string at hl at the cursor.
_PutC
~~~~~

.. code-block:: text

   ld a, char
   call _PutC

Prints the character in a and moves the cursor.
_PutMap
~~~~~~~

.. code-block:: text

   call _PutMap

Draws the character in a at the cursor without moving it.
_DispHL
~~~~~~~

.. code-block:: text

   call _DispHL

Prints hl as a decimal number.
_NewLine
~~~~~~~~

.. code-block:: text

   call _NewLine

Moves the cursor to the start of the next line, scrolling if needed.
_VPutS
~~~~~~

.. code-block:: text

   call _VPutS

Draws the zero-terminated string at hl in the small font at penRow, penCol.
_GetCSC
~~~~~~~

.. code-block:: text

   call _GetCSC

Scans the keypad: a is the scan code of a newly pressed key, or 0.
_GetKey
~~~~~~~

.. code-block:: text

   call _GetKey

Waits for a key and returns its key code in a. Handles 2nd, alpha and power-off.
_RunIndicOff
~~~~~~~~~~~~

.. code-block:: text

   call _RunIndicOff

Hides the busy indicator in the corner.
_RunIndicOn
~~~~~~~~~~~

.. code-block:: text

   call _RunIndicOn

Shows the busy indicator.
_DrawStatusBar
~~~~~~~~~~~~~~

.. code-block:: text

   call _DrawStatusBar

Redraws the status bar at the top of the screen.
_Mov9ToOP1
~~~~~~~~~~

.. code-block:: text

   ld hl, name
   call _Mov9ToOP1

Copies 9 bytes from hl to OP1, usually a variable name.
_ChkFindSym
~~~~~~~~~~~

.. code-block:: text

   call _ChkFindSym

Looks up the variable named in OP1. Carry is set if it doesn't exist; otherwise de points to its data.
_CreateProg
~~~~~~~~~~~

.. code-block:: text

   call _CreateProg

Creates a program named in OP1 with hl bytes. de points to its data.
_DelVarArc
~~~~~~~~~~

.. code-block:: text

   call _DelVarArc

Deletes the variable found by _ChkFindSym, archived or not.
_Arc_Unarc
~~~~~~~~~~

.. code-block:: text

   call _Arc_Unarc

Archives or unarchives the variable named in OP1.
_EnoughMem
~~~~~~~~~~

.. code-block:: text

   call _EnoughMem

Checks for hl bytes of free RAM. Carry is set if there isn't enough.
_SetxxOP1
~~~~~~~~~

.. code-block:: text

   call _SetxxOP1

Sets OP1 to the floating-point value of a.
_ConvOP1
~~~~~~~~

.. code-block:: text

   call _ConvOP1

Converts the floating-point number in OP1 to an integer in de (and a).
_DispOP1A
~~~~~~~~~

.. code-block:: text

   call _DispOP1A

Prints the floating-point number in OP1, using at most a characters.
_OP1ToOP2
~~~~~~~~~

.. code-block:: text

   call _OP1ToOP2

Copies OP1 to OP2.
TI-OS addresses (ti84pceg.inc)
------------------------------

vRam
~~~~

.. code-block:: text

   vRam = 0D40000h

Start of the screen memory: 320×240 pixels, 16 bits each by default.
lcdWidth
~~~~~~~~

.. code-block:: text

   lcdWidth = 320

Screen width in pixels.
lcdHeight
~~~~~~~~~

.. code-block:: text

   lcdHeight = 240

Screen height in pixels.
userMem
~~~~~~~

.. code-block:: text

   userMem

Where the running program is loaded.
curRow
~~~~~~

.. code-block:: text

   curRow

Home screen cursor row (byte).
curCol
~~~~~~

.. code-block:: text

   curCol

Home screen cursor column (byte).
penRow
~~~~~~

.. code-block:: text

   penRow

Small-font pen row, for _VPutS.
penCol
~~~~~~

.. code-block:: text

   penCol

Small-font pen column, for _VPutS.
OP1
~~~

.. code-block:: text

   OP1

The OS's first 11-byte floating-point register, also used for variable names.
OP2
~~~

.. code-block:: text

   OP2

The OS's second floating-point register.
pixelShadow
~~~~~~~~~~~

.. code-block:: text

   pixelShadow

A large RAM area that programs can use as scratch space when the OS doesn't need it.
flags
~~~~~

.. code-block:: text

   ld iy, flags

Base of the OS flags. iy must hold this when calling the OS.
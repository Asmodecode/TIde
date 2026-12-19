Python (py2ez80)
================

What py2ez80 programs can call. This page is generated from the editor's own help (``scripts/gen-reference.mjs``).

.. contents:: Sections
   :local:
   :depth: 1

Built-ins
---------

print
~~~~~

.. code-block:: text

   print(value, …)

Prints on the home screen. Several values go on one line, separated by spaces. Lines past 26 characters wrap.
**Parameters**

* ``value``: What to print or convert.

input
~~~~~

.. code-block:: python

   input()

Asks for text on the home screen (shows a ``:`` prompt) and returns it as a string.
len
~~~

.. code-block:: python

   len(x)

Length of a list, array or string. On a fixed array it only works for arrays defined at the top of the program, not ones passed into a function.
**Parameters**

* ``x``: Horizontal position in pixels.

int
~~~

.. code-block:: python

   int(x)

Converts to int. ``int("12")`` parses text. Ints are 24-bit (−8,388,608 to 8,388,607) and wrap.
**Parameters**

* ``x``: Horizontal position in pixels.

float
~~~~~

.. code-block:: python

   float(x)

Converts to float (single precision, about 7 digits). Printing always shows 6 decimals.
**Parameters**

* ``x``: Horizontal position in pixels.

str
~~~

.. code-block:: python

   str(x)

Converts to str. Strings built with ``+``, ``str()`` and ``input()`` are only freed when the program ends.
**Parameters**

* ``x``: Horizontal position in pixels.

range
~~~~~

.. code-block:: python

   range([start,] stop)

Counts for a ``for`` loop. Takes one or two arguments; there is no step.
**Parameters**

* ``start``: First value.
* ``stop``: Stop before this value.

math
----

math.sqrt
~~~~~~~~~

.. code-block:: python

   math.sqrt(x)

Square root. Needs ``import math``. Returns a float.
**Parameters**

* ``x``: Horizontal position in pixels.

random
------

random.seed
~~~~~~~~~~~

.. code-block:: python

   random.seed(n)

Seeds the generator. Without it you get the same numbers every run. Needs ``import random``.
**Parameters**

* ``n``: The number.

random.randint
~~~~~~~~~~~~~~

.. code-block:: python

   random.randint(a, b)

Random whole number from a to b, both ends included.
**Parameters**

* ``a``: First value.
* ``b``: Second value.

random.random
~~~~~~~~~~~~~

.. code-block:: python

   random.random()

Random float from 0 to 1.
graphics — screen and drawing
-----------------------------

graphics.init
~~~~~~~~~~~~~

.. code-block:: python

   graphics.init()

Starts palettized graphics (gfx_Begin + gfx_SetDrawBuffer).
graphics.end
~~~~~~~~~~~~

.. code-block:: python

   graphics.end()

Puts graphics back to normal. Call it before the program ends.
graphics.swap
~~~~~~~~~~~~~

.. code-block:: python

   graphics.swap()

Swaps the draw buffer with the onscreen display (gfx_SwapDraw).
graphics.fill
~~~~~~~~~~~~~

.. code-block:: python

   graphics.fill(color)

Fills the whole screen with a palette index (0–255).
**Parameters**

* ``color``: Palette index, 0 to 255.

graphics.color
~~~~~~~~~~~~~~

.. code-block:: python

   graphics.color(color)

Sets the drawing color index for shapes and lines.
**Parameters**

* ``color``: Palette index, 0 to 255.

graphics.set_rgb
~~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.set_rgb(idx, r, g, b)

Assigns a custom RGB color to a palette index.
**Parameters**

* ``idx``: Palette index to set.
* ``r``: Red, 0 to 255.
* ``g``: Green, 0 to 255.
* ``b``: Blue, 0 to 255.

graphics.rect
~~~~~~~~~~~~~

.. code-block:: python

   graphics.rect(x, y, w, h)

Draws an unfilled rectangle.
**Parameters**

* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.
* ``w``: Width in pixels.
* ``h``: Height in pixels.

graphics.circle
~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.circle(x, y, r)

Draws an unfilled circle.
**Parameters**

* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.
* ``r``: Red, 0 to 255.

graphics.line
~~~~~~~~~~~~~

.. code-block:: python

   graphics.line(x1, y1, x2, y2)

Draws a straight line.
**Parameters**

* ``x1``: X of the first point.
* ``y1``: Y of the first point.
* ``x2``: X of the second point.
* ``y2``: Y of the second point.

graphics.text
~~~~~~~~~~~~~

.. code-block:: python

   graphics.text(str, x, y)

Draws text at (x, y). Accepts expressions like ``"SCORE " + str(score)``.
**Parameters**

* ``str``: The text.
* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.

graphics.text_color
~~~~~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.text_color(color)

Sets the text color.
**Parameters**

* ``color``: Palette index, 0 to 255.

graphics — sprites
------------------

graphics.sprite
~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.sprite(w, h, data)

Makes a sprite from a list variable of w\*h palette indices (up to 255×255). The list must be a variable, not written inline. Make sprites once, not every frame.
**Parameters**

* ``w``: Width in pixels.
* ``h``: Height in pixels.
* ``data``: List variable holding the pixel colors, row by row.

graphics.draw
~~~~~~~~~~~~~

.. code-block:: python

   graphics.draw(s, x, y)

Draws a sprite. Clipped, so drawing partly off-screen is safe.
**Parameters**

* ``s``: The sprite.
* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.

graphics.draw_t
~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.draw_t(s, x, y)

Draws a sprite, skipping the transparent color.
**Parameters**

* ``s``: The sprite.
* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.

graphics.transparent
~~~~~~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.transparent(color)

Sets which palette index is see-through for ``draw_t`` and ``scale_t``.
**Parameters**

* ``color``: Palette index, 0 to 255.

graphics.scale
~~~~~~~~~~~~~~

.. code-block:: python

   graphics.scale(s, x, y, sw, sh)

Draws a sprite sw× wider and sh× taller. Not clipped: skipped if it won't fit.
**Parameters**

* ``s``: The sprite.
* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.
* ``sw``: Sprite width in pixels.
* ``sh``: Sprite height in pixels.

graphics.scale_t
~~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.scale_t(s, x, y, sw, sh)

Like ``scale``, with transparency.
**Parameters**

* ``s``: The sprite.
* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.
* ``sw``: Sprite width in pixels.
* ``sh``: Sprite height in pixels.

graphics.flip_x
~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.flip_x(s)

Returns a new sprite flipped left to right.
**Parameters**

* ``s``: The sprite.

graphics.flip_y
~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.flip_y(s)

Returns a new sprite flipped top to bottom.
**Parameters**

* ``s``: The sprite.

graphics.rotate
~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.rotate(s)

Returns a new sprite turned 90° clockwise.
**Parameters**

* ``s``: The sprite.

graphics.get_sprite
~~~~~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.get_sprite(x, y, w, h)

Copies a piece of the screen into a new sprite.
**Parameters**

* ``x``: Horizontal position in pixels.
* ``y``: Vertical position in pixels.
* ``w``: Width in pixels.
* ``h``: Height in pixels.

graphics.free
~~~~~~~~~~~~~

.. code-block:: python

   graphics.free(s)

Frees a sprite's memory. Never call it on a sprite from ``graphics.load``.
**Parameters**

* ``s``: The sprite.

graphics.load
~~~~~~~~~~~~~

.. code-block:: python

   graphics.load("name")

A sprite made by convimg, by its name in your ``gfx`` folder. Must be a plain string.
**Parameters**

* ``"name"``

graphics.palette
~~~~~~~~~~~~~~~~

.. code-block:: python

   graphics.palette("name")

Switches to a convimg palette. Call it right after ``graphics.init()``.
**Parameters**

* ``"name"``

TI functions
------------

os_ClrHome
~~~~~~~~~~

.. code-block:: python

   os_ClrHome()

Clears the text home screen.
os_GetCSC
~~~~~~~~~

.. code-block:: python

   os_GetCSC()

Polls the keypad. Returns a key code, or 0 when nothing is pressed. Does not block.
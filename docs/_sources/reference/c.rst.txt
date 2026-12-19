C functions
===========

The CE toolchain's library functions, as TIde's completion, hover and parameter help show them. The toolchain's own documentation is the authority. This page is generated from the editor's own help (``scripts/gen-reference.mjs``).

.. contents:: Sections
   :local:
   :depth: 1

graphx — graphics
-----------------

gfx_Begin
~~~~~~~~~

.. code-block:: c

   void gfx_Begin()

Initializes the ``graphx`` library context.

gfx_End
~~~~~~~

.. code-block:: c

   void gfx_End(void)

Ends the ``graphx`` library context.

gfx_AllocSprite
~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_AllocSprite(uint8_t width, uint8_t height, void *(*malloc_routine)(size_t) )

Dynamically allocates memory for a sprite.

**Parameters**

* ``uint8_t width``: Width in pixels.
* ``uint8_t height``: Height in pixels.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

gfx_Tilemap
~~~~~~~~~~~

.. code-block:: c

   void gfx_Tilemap(const gfx_tilemap_t *tilemap, uint24_t x_offset, uint24_t y_offset)

Draws a tilemap.

**Parameters**

* ``const gfx_tilemap_t *tilemap``: The tile map: its tiles, map data and drawing area.
* ``uint24_t x_offset``: How far into the map, in pixels, drawing starts horizontally.
* ``uint24_t y_offset``: How far into the map, in pixels, drawing starts vertically.

gfx_Tilemap_NoClip
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Tilemap_NoClip(const gfx_tilemap_t *tilemap, uint24_t x_offset, uint24_t y_offset)

Draws an unclipped tilemap.

**Parameters**

* ``const gfx_tilemap_t *tilemap``: The tile map: its tiles, map data and drawing area.
* ``uint24_t x_offset``: How far into the map, in pixels, drawing starts horizontally.
* ``uint24_t y_offset``: How far into the map, in pixels, drawing starts vertically.

gfx_TransparentTilemap
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_TransparentTilemap(const gfx_tilemap_t *tilemap, uint24_t x_offset, uint24_t y_offset)

Draws a transparent tilemap.

**Parameters**

* ``const gfx_tilemap_t *tilemap``: The tile map: its tiles, map data and drawing area.
* ``uint24_t x_offset``: How far into the map, in pixels, drawing starts horizontally.
* ``uint24_t y_offset``: How far into the map, in pixels, drawing starts vertically.

gfx_TransparentTilemap_NoClip
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_TransparentTilemap_NoClip(const gfx_tilemap_t *tilemap, uint24_t x_offset, uint24_t y_offset)

Draws an unclipped transparent tilemap.

**Parameters**

* ``const gfx_tilemap_t *tilemap``: The tile map: its tiles, map data and drawing area.
* ``uint24_t x_offset``: How far into the map, in pixels, drawing starts horizontally.
* ``uint24_t y_offset``: How far into the map, in pixels, drawing starts vertically.

gfx_TilePtr
~~~~~~~~~~~

.. code-block:: c

   uint8_t *gfx_TilePtr(const gfx_tilemap_t *tilemap, uint24_t x_offset, uint24_t y_offset )

Gets a pointer to a particular sprite tileset index.

**Parameters**

* ``const gfx_tilemap_t *tilemap``: The tile map: its tiles, map data and drawing area.
* ``uint24_t x_offset``: How far into the map, in pixels, drawing starts horizontally.
* ``uint24_t y_offset``: How far into the map, in pixels, drawing starts vertically.

gfx_TilePtrMapped
~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t *gfx_TilePtrMapped(const gfx_tilemap_t *tilemap, uint8_t col, uint8_t row )

Gets a pointer to a particular sprite tileset index.

**Parameters**

* ``const gfx_tilemap_t *tilemap``: The tile map: its tiles, map data and drawing area.
* ``uint8_t col``: Column in the tile map, counting from 0.
* ``uint8_t row``: Row in the tile map, counting from 0.

gfx_SetColor
~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_SetColor(uint8_t index)

Sets the color index that drawing routines will use.

**Parameters**

* ``uint8_t index``: Palette index, 0 to 255.

gfx_SetTransparentColor
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_SetTransparentColor(uint8_t index)

Sets the transparent index that drawing routines will use.

**Parameters**

* ``uint8_t index``: Palette index, 0 to 255.

gfx_SetDefaultPalette
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetDefaultPalette(gfx_mode_t mode)

Sets up the default palette for the given mode.

**Parameters**

* ``gfx_mode_t mode``: Which mode to use (see the library's constants).

gfx_SetPalette
~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetPalette(const void *palette, uint24_t size, uint8_t offset)

Sets entries in the palette.

**Parameters**

* ``const void *palette``: Pointer to the palette's 16-bit color entries.
* ``uint24_t size``: Size of the palette data in bytes.
* ``uint8_t offset``: First palette index to change.

gfx_FillScreen
~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillScreen(uint8_t index)

Fills the screen with a given palette index.

**Parameters**

* ``uint8_t index``: Palette index, 0 to 255.

gfx_ZeroScreen
~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_ZeroScreen(void)

Implements a faster version of gfx_FillScreen(0).

gfx_SetPixel
~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetPixel(uint24_t x, uint8_t y)

Sets a pixel to the global color index.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_GetPixel
~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_GetPixel(uint24_t x, uint8_t y)

Gets a pixel's color index.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_Line
~~~~~~~~

.. code-block:: c

   void gfx_Line(int x0, int y0, int x1, int y1)

Draws a line.

**Parameters**

* ``int x0``: X of the first point.
* ``int y0``: Y of the first point.
* ``int x1``: X of the next point.
* ``int y1``: Y of the next point.

gfx_Line_NoClip
~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Line_NoClip(uint24_t x0, uint8_t y0, uint24_t x1, uint8_t y1)

Draws an unclipped line.

**Parameters**

* ``uint24_t x0``: X of the first point.
* ``uint8_t y0``: Y of the first point.
* ``uint24_t x1``: X of the next point.
* ``uint8_t y1``: Y of the next point.

gfx_HorizLine
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_HorizLine(int x, int y, int length)

Draws a horizontal line.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``int length``: Length of the line in pixels.

gfx_HorizLine_NoClip
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_HorizLine_NoClip(uint24_t x, uint8_t y, uint24_t length)

Draws an unclipped horizontal line.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t length``: Length of the line in pixels.

gfx_VertLine
~~~~~~~~~~~~

.. code-block:: c

   void gfx_VertLine(int x, int y, int length)

Draws a vertical line.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``int length``: Length of the line in pixels.

gfx_VertLine_NoClip
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_VertLine_NoClip(uint24_t x, uint8_t y, uint24_t length)

Draws an unclipped vertical line.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t length``: Length of the line in pixels.

gfx_Rectangle
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Rectangle(int x, int y, int width, int height)

Draws a rectangle outline.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``int width``: Width in pixels.
* ``int height``: Height in pixels.

gfx_Rectangle_NoClip
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Rectangle_NoClip(uint24_t x, uint8_t y, uint24_t width, uint8_t height)

Draws an unclipped rectangle outline.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t width``: Width in pixels.
* ``uint8_t height``: Height in pixels.

gfx_FillRectangle
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillRectangle(int x, int y, int width, int height)

Draws a filled rectangle.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``int width``: Width in pixels.
* ``int height``: Height in pixels.

gfx_FillRectangle_NoClip
~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillRectangle_NoClip(uint24_t x, uint8_t y, uint24_t width, uint8_t height)

Draws an unclipped filled rectangle.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t width``: Width in pixels.
* ``uint8_t height``: Height in pixels.

gfx_Circle
~~~~~~~~~~

.. code-block:: c

   void gfx_Circle(int x, int y, uint24_t radius)

Draws a circle outline.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t radius``: Radius in pixels.

gfx_FillCircle
~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillCircle(int x, int y, uint24_t radius)

Draws a filled circle.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t radius``: Radius in pixels.

gfx_FillCircle_NoClip
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillCircle_NoClip(uint24_t x, uint8_t y, uint24_t radius)

Draws an unclipped filled circle.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t radius``: Radius in pixels.

gfx_FillEllipse_NoClip
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillEllipse_NoClip(uint24_t x, uint24_t y, uint8_t a, uint8_t b)

Draws an unclipped filled ellipse.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint24_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t a``: Horizontal radius of the ellipse, in pixels.
* ``uint8_t b``: Vertical radius of the ellipse, in pixels.

gfx_FillEllipse
~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillEllipse(int24_t x, int24_t y, uint24_t a, uint24_t b)

Draws a filled ellipse.

**Parameters**

* ``int24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int24_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t a``: Horizontal radius of the ellipse, in pixels.
* ``uint24_t b``: Vertical radius of the ellipse, in pixels.

gfx_Ellipse_NoClip
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Ellipse_NoClip(uint24_t x, uint24_t y, uint8_t a, uint8_t b)

Draws an unclipped ellipse.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint24_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t a``: Horizontal radius of the ellipse, in pixels.
* ``uint8_t b``: Vertical radius of the ellipse, in pixels.

gfx_Ellipse
~~~~~~~~~~~

.. code-block:: c

   void gfx_Ellipse(int24_t x, int24_t y, uint24_t a, uint24_t b)

Draws an ellipse.

**Parameters**

* ``int24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int24_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t a``: Horizontal radius of the ellipse, in pixels.
* ``uint24_t b``: Vertical radius of the ellipse, in pixels.

gfx_Polygon
~~~~~~~~~~~

.. code-block:: c

   void gfx_Polygon(const int *points, unsigned num_points)

Draws a clipped polygon outline.

**Parameters**

* ``const int *points``: Array of coordinates, alternating x and y.
* ``unsigned num_points``: Number of points (pairs) in the array.

gfx_Polygon_NoClip
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Polygon_NoClip(const int *points, unsigned num_points)

Draws an unclipped polygon outline.

**Parameters**

* ``const int *points``: Array of coordinates, alternating x and y.
* ``unsigned num_points``: Number of points (pairs) in the array.

gfx_FillTriangle
~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillTriangle(int x0, int y0, int x1, int y1, int x2, int y2)

Draws a clipped filled triangle.

**Parameters**

* ``int x0``: X of the first point.
* ``int y0``: Y of the first point.
* ``int x1``: X of the next point.
* ``int y1``: Y of the next point.
* ``int x2``: X of the third point.
* ``int y2``: Y of the third point.

gfx_FillTriangle_NoClip
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FillTriangle_NoClip(int x0, int y0, int x1, int y1, int x2, int y2)

Draws a unclipped filled triangle.

**Parameters**

* ``int x0``: X of the first point.
* ``int y0``: Y of the first point.
* ``int x1``: X of the next point.
* ``int y1``: Y of the next point.
* ``int x2``: X of the third point.
* ``int y2``: Y of the third point.

gfx_SetDraw
~~~~~~~~~~~

.. code-block:: c

   void gfx_SetDraw(uint8_t location)

Forces all graphics routines draw location.

**Parameters**

* ``uint8_t location``: Where to draw: ``gfx_screen`` or ``gfx_buffer``.

gfx_GetDraw
~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_GetDraw(void)

Gets the current drawing buffer.

gfx_SwapDraw
~~~~~~~~~~~~

.. code-block:: c

   void gfx_SwapDraw(void)

Swaps the roles of the screen and drawing buffers.

gfx_Wait
~~~~~~~~

.. code-block:: c

   void gfx_Wait(void)

Waits for the screen buffer to finish being displayed after gfx_SwapDraw().

gfx_Blit
~~~~~~~~

.. code-block:: c

   void gfx_Blit(gfx_location_t src)

Copies the input buffer to the opposite buffer.

**Parameters**

* ``gfx_location_t src``: Which buffer to copy from (``gfx_screen`` or ``gfx_buffer``).

gfx_BlitLines
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_BlitLines(gfx_location_t src, uint8_t y_loc, uint8_t num_lines)

Copies lines from the input buffer to the opposite buffer.

**Parameters**

* ``gfx_location_t src``: Which buffer to copy from (``gfx_screen`` or ``gfx_buffer``).
* ``uint8_t y_loc``: First row to copy.
* ``uint8_t num_lines``: Number of rows to copy.

gfx_BlitRectangle
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_BlitRectangle(gfx_location_t src, uint24_t x, uint8_t y, uint24_t width, uint24_t height)

Transfers a rectangle from the source graphics buffer to the opposite.

**Parameters**

* ``gfx_location_t src``: Which buffer to copy from (``gfx_screen`` or ``gfx_buffer``).
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint24_t width``: Width in pixels.
* ``uint24_t height``: Height in pixels.

gfx_CopyRectangle
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_CopyRectangle(gfx_location_t src, gfx_location_t dst, uint24_t src_x, uint8_t src_y, uint24_t dst_x, uint8_t dst_y, uint24_t width, uint8_t height)

Copies a rectangular region between graphics buffers or to the same graphics buffer.

**Parameters**

* ``gfx_location_t src``: Which buffer to copy from (``gfx_screen`` or ``gfx_buffer``).
* ``gfx_location_t dst``: Which buffer to copy to.
* ``uint24_t src_x``: Left edge of the area to copy.
* ``uint8_t src_y``: Top edge of the area to copy.
* ``uint24_t dst_x``: Left edge of where it goes.
* ``uint8_t dst_y``: Top edge of where it goes.
* ``uint24_t width``: Width in pixels.
* ``uint8_t height``: Height in pixels.

gfx_SetTextScale
~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetTextScale(uint8_t width_scale, uint8_t height_scale)

Sets the scaling for text.

**Parameters**

* ``uint8_t width_scale``: How many times wider to draw.
* ``uint8_t height_scale``: How many times taller to draw.

gfx_PrintChar
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_PrintChar(const char c)

Prints a single character.

**Parameters**

* ``const char c``: The character.

gfx_PrintInt
~~~~~~~~~~~~

.. code-block:: c

   void gfx_PrintInt(int n, uint8_t length)

Prints a signed integer.

**Parameters**

* ``int n``: The number to print.
* ``uint8_t length``: Length of the line in pixels.

gfx_PrintUInt
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_PrintUInt(unsigned int n, uint8_t length)

Prints an unsigned integer.

**Parameters**

* ``unsigned int n``: The number to print.
* ``uint8_t length``: Length of the line in pixels.

gfx_PrintString
~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_PrintString(const char *string)

Prints a string.

**Parameters**

* ``const char *string``: Text ending in a zero byte.

gfx_PrintStringXY
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_PrintStringXY(const char *string, int x, int y)

Prints a string at a specific location.

**Parameters**

* ``const char *string``: Text ending in a zero byte.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_GetTextX
~~~~~~~~~~~~

.. code-block:: c

   int gfx_GetTextX(void)

See the header documentation.
gfx_GetTextY
~~~~~~~~~~~~

.. code-block:: c

   int gfx_GetTextY(void)

See the header documentation.
gfx_SetTextXY
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetTextXY(int x, int y)

Sets the text cursor X and Y positions.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_SetTextConfig
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetTextConfig(uint8_t config)

Sets the configuration for the text routines.

**Parameters**

* ``uint8_t config``: Text configuration constant.

gfx_SetTextFGColor
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_SetTextFGColor(uint8_t color)

Sets the text foreground color.

**Parameters**

* ``uint8_t color``: Palette index, 0 to 255.

gfx_SetTextBGColor
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_SetTextBGColor(uint8_t color)

Sets the text background (highlight) color.

**Parameters**

* ``uint8_t color``: Palette index, 0 to 255.

gfx_SetTextTransparentColor
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_SetTextTransparentColor(uint8_t color)

Sets the text transparency color.

**Parameters**

* ``uint8_t color``: Palette index, 0 to 255.

gfx_Sprite
~~~~~~~~~~

.. code-block:: c

   void gfx_Sprite(const gfx_sprite_t *sprite, int x, int y)

Draws a sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_Sprite_NoClip
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_Sprite_NoClip(const gfx_sprite_t *sprite, uint24_t x, uint8_t y)

Draws an unclipped sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_TransparentSprite
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_TransparentSprite(const gfx_sprite_t *sprite, int x, int y)

Draws a transparent sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_TransparentSprite_NoClip
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_TransparentSprite_NoClip(const gfx_sprite_t *sprite, uint24_t x, uint8_t y)

Draws an unclipped transparent sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_GetSprite
~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_GetSprite(gfx_sprite_t *sprite_buffer, int x, int y)

Grabs the background behind a sprite.

**Parameters**

* ``gfx_sprite_t *sprite_buffer``: Where the screen pixels are copied; set its width and height first.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_ScaledSprite_NoClip
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_ScaledSprite_NoClip(const gfx_sprite_t *sprite, uint24_t x, uint8_t y, uint8_t width_scale, uint8_t height_scale)

Scales an unclipped sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t width_scale``: How many times wider to draw.
* ``uint8_t height_scale``: How many times taller to draw.

gfx_ScaledTransparentSprite_NoClip
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_ScaledTransparentSprite_NoClip(const gfx_sprite_t *sprite, uint24_t x, uint8_t y, uint8_t width_scale, uint8_t height_scale)

Scales an unclipped transparent sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t width_scale``: How many times wider to draw.
* ``uint8_t height_scale``: How many times taller to draw.

gfx_RotatedScaledTransparentSprite_NoClip
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_RotatedScaledTransparentSprite_NoClip(const gfx_sprite_t *sprite, uint24_t x, uint8_t y, uint8_t angle, uint8_t scale)

Fixed Rotation with scaling factor for an unclipped sprite.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t angle``: Rotation, where 256 is a full turn (64 is 90°).
* ``uint8_t scale``: Size in 64ths: 64 is original size, 128 is double.

gfx_RotatedScaledSprite_NoClip
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_RotatedScaledSprite_NoClip(const gfx_sprite_t *sprite, uint24_t x, uint8_t y, uint8_t angle, uint8_t scale)

Fixed Rotation with scaling factor for an unclipped sprite without transparency.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t angle``: Rotation, where 256 is a full turn (64 is 90°).
* ``uint8_t scale``: Size in 64ths: 64 is original size, 128 is double.

gfx_RotatedScaledTransparentSprite
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_RotatedScaledTransparentSprite(const gfx_sprite_t *sprite, int x, int y, uint8_t angle, uint8_t scale)

Fixed Rotation with scaling factor for sprites.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t angle``: Rotation, where 256 is a full turn (64 is 90°).
* ``uint8_t scale``: Size in 64ths: 64 is original size, 128 is double.

gfx_RotatedScaledSprite
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_RotatedScaledSprite(const gfx_sprite_t *sprite, int x, int y, uint8_t angle, uint8_t scale)

Fixed Rotation with scaling factor for sprites without transparency.

**Parameters**

* ``const gfx_sprite_t *sprite``: The sprite: its width, height and pixel data.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t angle``: Rotation, where 256 is a full turn (64 is 90°).
* ``uint8_t scale``: Size in 64ths: 64 is original size, 128 is double.

gfx_FlipSpriteX
~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_FlipSpriteX(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out)

Flips a sprite along the X axis.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.

gfx_FlipSpriteY
~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_FlipSpriteY(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out)

Flips a sprite along the Y axis.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.

gfx_RotateSpriteC
~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_RotateSpriteC(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out)

Rotates a sprite 90 degrees clockwise.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.

gfx_RotateSpriteCC
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_RotateSpriteCC(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out)

Rotates a sprite 90 degrees counterclockwise.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.

gfx_RotateSpriteHalf
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_RotateSpriteHalf(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out)

Rotates a sprite 180 degrees.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.

gfx_ScaleSprite
~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_ScaleSprite(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out)

Resizes a sprite to new dimensions.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.

gfx_RotateScaleSprite
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_RotateScaleSprite(const gfx_sprite_t *__restrict sprite_in, gfx_sprite_t *__restrict sprite_out, uint8_t angle, uint8_t scale)

Fixed Rotation with scaling factor for sprites.

**Parameters**

* ``const gfx_sprite_t *__restrict sprite_in``: The sprite to read.
* ``gfx_sprite_t *__restrict sprite_out``: Where the result goes; must be allocated and large enough.
* ``uint8_t angle``: Rotation, where 256 is a full turn (64 is 90°).
* ``uint8_t scale``: Size in 64ths: 64 is original size, 128 is double.

gfx_GetSpriteChar
~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_GetSpriteChar(char c)

Creates a temporary character sprite.

**Parameters**

* ``char c``: The character.

gfx_SetFontData
~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t *gfx_SetFontData(const uint8_t *data)

Sets the font's character data.

**Parameters**

* ``const uint8_t *data``: 8 bytes per character.

gfx_SetCharData
~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t *gfx_SetCharData(uint8_t index, const uint8_t *data)

Sets the font data for a specific character.

**Parameters**

* ``uint8_t index``: Which character.
* ``const uint8_t *data``: 8 bytes, one per row.

gfx_SetFontSpacing
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetFontSpacing(const uint8_t *spacing)

Sets the font spacing for each character.

**Parameters**

* ``const uint8_t *spacing``: Array with the width of each character.

gfx_SetFontHeight
~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t gfx_SetFontHeight(uint8_t height)

Sets the height in pixels of each character.

**Parameters**

* ``uint8_t height``: Height in pixels.

gfx_SetMonospaceFont
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetMonospaceFont(uint8_t spacing)

Sets a monospaced font width.

**Parameters**

* ``uint8_t spacing``: Array with the width of each character.

gfx_GetStringWidth
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int gfx_GetStringWidth(const char *string)

Gets the pixel width of the given string.

**Parameters**

* ``const char *string``: Text ending in a zero byte.

gfx_GetCharWidth
~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int gfx_GetCharWidth(const char c)

Gets the pixel width of the given character.

**Parameters**

* ``const char c``: The character.

gfx_SetClipRegion
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_SetClipRegion(int xmin, int ymin, int xmax, int ymax)

Sets the dimensions of the drawing window for all clipped routines.

**Parameters**

* ``int xmin``: Left edge of the region.
* ``int ymin``: Top edge of the region.
* ``int xmax``: Right edge of the region (not drawn).
* ``int ymax``: Bottom edge of the region (not drawn).

gfx_GetClipRegion
~~~~~~~~~~~~~~~~~

.. code-block:: c

   bool gfx_GetClipRegion(gfx_region_t *region)

Clips a region to fit within the drawing window using Cohen-Sutherland.

**Parameters**

* ``gfx_region_t *region``: The region to clip to the screen; it is changed in place.

gfx_ShiftDown
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_ShiftDown(uint8_t pixels)

Shifts/Slides the drawing window down.

**Parameters**

* ``uint8_t pixels``: How many pixels to shift by.

gfx_ShiftUp
~~~~~~~~~~~

.. code-block:: c

   void gfx_ShiftUp(uint8_t pixels)

Shifts/Slides the drawing window up.

**Parameters**

* ``uint8_t pixels``: How many pixels to shift by.

gfx_ShiftLeft
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_ShiftLeft(uint24_t pixels)

Shifts/Slides the drawing window left.

**Parameters**

* ``uint24_t pixels``: How many pixels to shift by.

gfx_ShiftRight
~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_ShiftRight(uint24_t pixels)

Shifts/Slides the drawing window right.

**Parameters**

* ``uint24_t pixels``: How many pixels to shift by.

gfx_Lighten
~~~~~~~~~~~

.. code-block:: c

   uint16_t gfx_Lighten(uint16_t color, uint8_t amount )

Lightens a given 1555 color; useful for palette color conversions.

**Parameters**

* ``uint16_t color``: Palette index, 0 to 255.
* ``uint8_t amount``: How much to change the color, 0 to 255.

gfx_Darken
~~~~~~~~~~

.. code-block:: c

   uint16_t gfx_Darken(uint16_t color, uint8_t amount )

Darkens a given 1555 color; useful for palette color conversions.

**Parameters**

* ``uint16_t color``: Palette index, 0 to 255.
* ``uint8_t amount``: How much to change the color, 0 to 255.

gfx_FloodFill
~~~~~~~~~~~~~

.. code-block:: c

   void gfx_FloodFill(uint24_t x, uint8_t y, uint8_t color)

Fills an area with a color.

**Parameters**

* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).
* ``uint8_t color``: Palette index, 0 to 255.

gfx_RLETSprite
~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_RLETSprite(const gfx_rletsprite_t *sprite, int x, int y)

Draws a sprite with RLE transparency.

**Parameters**

* ``const gfx_rletsprite_t *sprite``: The sprite: its width, height and pixel data.
* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_RLETSprite_NoClip
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void gfx_RLETSprite_NoClip(const gfx_rletsprite_t *sprite, uint24_t x, uint8_t y)

Draws an unclipped sprite with RLE transparency.

**Parameters**

* ``const gfx_rletsprite_t *sprite``: The sprite: its width, height and pixel data.
* ``uint24_t x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

gfx_ConvertFromRLETSprite
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_sprite_t *gfx_ConvertFromRLETSprite(const gfx_rletsprite_t *sprite_in, gfx_sprite_t *sprite_out)

Converts a sprite with RLE transparency to a sprite with normal transparency.

**Parameters**

* ``const gfx_rletsprite_t *sprite_in``: The sprite to read.
* ``gfx_sprite_t *sprite_out``: Where the result goes; must be allocated and large enough.

gfx_ConvertToRLETSprite
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_rletsprite_t *gfx_ConvertToRLETSprite(const gfx_sprite_t *sprite_in, gfx_rletsprite_t *sprite_out)

Converts a sprite with normal transparency to a sprite with RLE transparency.

**Parameters**

* ``const gfx_sprite_t *sprite_in``: The sprite to read.
* ``gfx_rletsprite_t *sprite_out``: Where the result goes; must be allocated and large enough.

gfx_ConvertToNewRLETSprite
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   gfx_rletsprite_t *gfx_ConvertToNewRLETSprite(const gfx_sprite_t *sprite_in, void *(*malloc_routine)(size_t) )

Converts a sprite with normal transparency to a sprite with RLE transparency,.

**Parameters**

* ``const gfx_sprite_t *sprite_in``: The sprite to read.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

fontlibc — custom fonts
-----------------------

fontlib_SetWindowFullScreen
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetWindowFullScreen(void)

Sets the bounds of the window all text will appear in to be the full screen.

fontlib_SetWindow
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetWindow(unsigned int x_min, uint8_t y_min, unsigned int width, uint8_t height)

Sets the bounds of the window all text will appear in.

**Parameters**

* ``unsigned int x_min``: Left edge of the text window, in pixels.
* ``uint8_t y_min``: Top edge of the text window, in pixels.
* ``unsigned int width``: Width in pixels.
* ``uint8_t height``: Height in pixels.

fontlib_GetWindowXMin
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int fontlib_GetWindowXMin(void)

Returns the starting column of the current text window.

fontlib_GetWindowYMin
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetWindowYMin(void)

Returns the starting row of the current text window.

fontlib_GetWindowWidth
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int fontlib_GetWindowWidth(void)

Returns the width of the current text window.

fontlib_GetWindowHeight
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetWindowHeight(void)

Returns the height of the current text window.

fontlib_SetCursorPosition
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetCursorPosition(unsigned int x, uint8_t y)

Sets the cursor position.

**Parameters**

* ``unsigned int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``uint8_t y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

fontlib_GetCursorX
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int fontlib_GetCursorX(void)

Returns the cursor column.

fontlib_GetCursorY
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetCursorY(void)

Returns the cursor row.

fontlib_ShiftCursorPosition
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_ShiftCursorPosition(int x, int y)

Adds the given (x,y) to the cursor position.

**Parameters**

* ``int x``: Horizontal position in pixels, from the left edge (0 to 319 on screen).
* ``int y``: Vertical position in pixels, from the top edge (0 to 239 on screen).

fontlib_HomeUp
~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_HomeUp()

Moves the cursor to the upper left corner of the text window.

fontlib_Home
~~~~~~~~~~~~

.. code-block:: c

   void fontlib_Home()

Moves the cursor back to the start of the current line.

fontlib_SetFont
~~~~~~~~~~~~~~~

.. code-block:: c

   bool fontlib_SetFont(const fontlib_font_t *font_data, fontlib_load_options_t flags)

FONTLIB_IGNORE_LINE_SPACING.

**Parameters**

* ``const fontlib_font_t *font_data``: The font to use.
* ``fontlib_load_options_t flags``: Option flags, combined with ``|`` (0 for none).

fontlib_LoadFont
~~~~~~~~~~~~~~~~

.. code-block:: c

   bool fontlib_LoadFont(const fontlib_font_t *font_data, fontlib_load_options_t flags)

Sets the current font.

**Parameters**

* ``const fontlib_font_t *font_data``: The font to use.
* ``fontlib_load_options_t flags``: Option flags, combined with ``|`` (0 for none).

fontlib_SetForegroundColor
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetForegroundColor(uint8_t color)

Sets the current foreground color FontLibC will use for drawing.

**Parameters**

* ``uint8_t color``: Palette index, 0 to 255.

fontlib_SetBackgroundColor
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetBackgroundColor(uint8_t color)

Sets the current background color FontLibC will use for drawing.

**Parameters**

* ``uint8_t color``: Palette index, 0 to 255.

fontlib_SetColors
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetColors(uint8_t forecolor, uint8_t backcolor)

Sets the current colors FontLibC will use for drawing.

**Parameters**

* ``uint8_t forecolor``: Palette index of the text.
* ``uint8_t backcolor``: Palette index behind the text.

fontlib_GetForegroundColor
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetForegroundColor(void)

Returns the current foreground color FontLibC will use for drawing.

fontlib_GetBackgroundColor
~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetBackgroundColor(void)

Returns the current background color FontLibC will use for drawing.

fontlib_SetTransparency
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetTransparency(bool transparency)

Controls whether FontLibC will use a transparent background for text drawing.

**Parameters**

* ``bool transparency``: ``true`` to leave the background untouched.

fontlib_GetTransparency
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   bool fontlib_GetTransparency(void)

Returns whether FontLibC will use a transparent background for text drawing.

fontlib_SetLineSpacing
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetLineSpacing(uint8_t space_above, uint8_t space_below)

Controls how much blank space will be added above and below each line of.

**Parameters**

* ``uint8_t space_above``: Extra pixels above each line.
* ``uint8_t space_below``: Extra pixels below each line.

fontlib_GetSpaceAbove
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetSpaceAbove(void)

Returns current padding space above.

fontlib_GetSpaceBelow
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetSpaceBelow(void)

Returns current padding space below.

fontlib_SetItalicSpacingAdjustment
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetItalicSpacingAdjustment(uint8_t italic_spacing_adjustment)

Sets current spacing adjustment for italic text.

**Parameters**

* ``uint8_t italic_spacing_adjustment``: Pixels of overlap between italic characters.

fontlib_GetItalicSpacingAdjustment
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetItalicSpacingAdjustment(void)

Returns current spacing adjustment for italic text.

fontlib_GetCurrentFontHeight
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetCurrentFontHeight(void)

Returns the height of the current font, INCLUDING space above/below.

fontlib_ValidateCodePoint
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   bool fontlib_ValidateCodePoint(char code_point)

Tests whether the current font has the given code point.

**Parameters**

* ``char code_point``: The character code.

fontlib_GetTotalGlyphs
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   size_t fontlib_GetTotalGlyphs(void)

Returns the total number of printable glyphs in the font.

fontlib_GetFirstGlyph
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char fontlib_GetFirstGlyph(void)

Returns the code point of the first printable glyph.

fontlib_SetNewlineCode
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetNewlineCode(char code_point)

Allows you to set the code point that is recognized as being a new line code.

**Parameters**

* ``char code_point``: The character code.

fontlib_GetNewlineCode
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char fontlib_GetNewlineCode(void)

Returns the code point that is currently recognized as being a newline.

fontlib_SetAlternateStopCode
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetAlternateStopCode(char code_point)

Sets an alternate code point to recognize as a stop code.

**Parameters**

* ``char code_point``: The character code.

fontlib_GetAlternateStopCode
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char fontlib_GetAlternateStopCode(void)

Returns the current alternate stop code.

fontlib_SetFirstPrintableCodePoint
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetFirstPrintableCodePoint(char code_point)

Sets the first code point considered printable.

**Parameters**

* ``char code_point``: The character code.

fontlib_GetFirstPrintableCodePoint
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char fontlib_GetFirstPrintableCodePoint(void)

Returns the first code point considered printable.

fontlib_SetDrawIntCodePoints
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetDrawIntCodePoints(char minus, char zero)

Sets the code points DrawInt and DrawUInt will use for the minus symbol.

**Parameters**

* ``char minus``: Character used as the minus sign.
* ``char zero``: Character used as the digit 0.

fontlib_GetDrawIntMinus
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char fontlib_GetDrawIntMinus(void)

Returns the code point DrawInt and DrawUInt will use for a minus symbol.

fontlib_GetDrawIntZero
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char fontlib_GetDrawIntZero(void)

Returns the code point DrawInt and DrawUInt will use for '0'; it assumes.

fontlib_GetGlyphWidth
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetGlyphWidth(char codepoint)

Returns the width of the given glyph.

**Parameters**

* ``char codepoint``: The character code.

fontlib_GetStringWidth
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int fontlib_GetStringWidth(const char *str)

Returns the width of a string printed in the current font.

**Parameters**

* ``const char *str``: Text ending in a zero byte.

fontlib_GetStringWidthL
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned int fontlib_GetStringWidthL(const char *str, size_t max_characters)

Returns the width of a string printed in the current font.

**Parameters**

* ``const char *str``: Text ending in a zero byte.
* ``size_t max_characters``: Most characters to read or draw.

fontlib_GetLastCharacterRead
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char *fontlib_GetLastCharacterRead(void)

Gets the location of the last character processed by GetStringWidth or.

fontlib_GetCharactersRemaining
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   size_t fontlib_GetCharactersRemaining(void)

Returns 0 if DrawStringL or GetStringWidthL returned because max_characters.

fontlib_DrawGlyph
~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint24_t fontlib_DrawGlyph(uint8_t glyph)

Draws a glyph.

**Parameters**

* ``uint8_t glyph``: The character code of the glyph.

fontlib_DrawString
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint24_t fontlib_DrawString(const char *str)

Draws a string.

**Parameters**

* ``const char *str``: Text ending in a zero byte.

fontlib_DrawStringL
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint24_t fontlib_DrawStringL(const char *str, size_t max_characters)

Draws a string, up to a maximum number of characters.

**Parameters**

* ``const char *str``: Text ending in a zero byte.
* ``size_t max_characters``: Most characters to read or draw.

fontlib_DrawInt
~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_DrawInt(int n, uint8_t length)

Prints a signed integer.

**Parameters**

* ``int n``: The number to print.
* ``uint8_t length``: Length of the line in pixels.

fontlib_DrawUInt
~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_DrawUInt(unsigned int n, uint8_t length)

Prints an unsigned integer.

**Parameters**

* ``unsigned int n``: The number to print.
* ``uint8_t length``: Length of the line in pixels.

fontlib_ClearEOL
~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_ClearEOL(void)

Erases everything from the cursor to the right side of the text window.

fontlib_ClearWindow
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_ClearWindow(void)

Erases the entire current text window.

fontlib_Newline
~~~~~~~~~~~~~~~

.. code-block:: c

   bool fontlib_Newline(void)

Performs a newline.

fontlib_SetNewlineOptions
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_SetNewlineOptions(uint8_t options)

Sets options for controlling newline behavior.

**Parameters**

* ``uint8_t options``: Option flags (see the library's constants).

fontlib_GetNewlineOptions
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fontlib_GetNewlineOptions(void)

Gets the current newline behavior options.

fontlib_ScrollWindowDown
~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_ScrollWindowDown(void)

Scrolls the contents of the text window down one line, i.e.

fontlib_ScrollWindowUp
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void fontlib_ScrollWindowUp(void)

Scrolls the contents of the text window up one line, i.e.

fontlib_GetFontPackName
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   char *fontlib_GetFontPackName(const char *appvar_name)

Gets the long name associated with a font pack.

**Parameters**

* ``const char *appvar_name``: Name of the AppVar.

fontlib_GetFontByIndexRaw
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   fontlib_font_t *fontlib_GetFontByIndexRaw(const fontlib_font_pack_t *font_pack, uint8_t index)

Gets a pointer to a font, suitable for passing to SetFont(), given a font.

**Parameters**

* ``const fontlib_font_pack_t *font_pack``: The font pack in memory.
* ``uint8_t index``: Palette index, 0 to 255.

fontlib_GetFontByIndex
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   fontlib_font_t *fontlib_GetFontByIndex(const char *font_pack_name, uint8_t index)

Gets a pointer to a font, suitable for passing to SetFont(), given a font.

**Parameters**

* ``const char *font_pack_name``: Name of the AppVar holding the font pack.
* ``uint8_t index``: Palette index, 0 to 255.

fontlib_GetFontByStyleRaw
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   fontlib_font_t *fontlib_GetFontByStyleRaw(const fontlib_font_pack_t *font_pack, uint8_t size_min, uint8_t size_max, uint8_t weight_min, uint8_t weight_max, uint8_t style_bits_set, uint8_t style_bits_reset)

Gets a pointer to a font, suitable for passing to SetFont(), given a font.

**Parameters**

* ``const fontlib_font_pack_t *font_pack``: The font pack in memory.
* ``uint8_t size_min``: Smallest font height wanted.
* ``uint8_t size_max``: Largest font height wanted.
* ``uint8_t weight_min``: Lightest weight wanted.
* ``uint8_t weight_max``: Heaviest weight wanted.
* ``uint8_t style_bits_set``: Style bits the font must have.
* ``uint8_t style_bits_reset``: Style bits the font must not have.

fontlib_GetFontByStyle
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   fontlib_font_t *fontlib_GetFontByStyle(const char *font_pack_name, uint8_t size_min, uint8_t size_max, uint8_t weight_min, uint8_t weight_max, uint8_t style_bits_set, uint8_t style_bits_reset)

Gets a pointer to a font, suitable for passing to SetFont(), given a font.

**Parameters**

* ``const char *font_pack_name``: Name of the AppVar holding the font pack.
* ``uint8_t size_min``: Smallest font height wanted.
* ``uint8_t size_max``: Largest font height wanted.
* ``uint8_t weight_min``: Lightest weight wanted.
* ``uint8_t weight_max``: Heaviest weight wanted.
* ``uint8_t style_bits_set``: Style bits the font must have.
* ``uint8_t style_bits_reset``: Style bits the font must not have.

fileioc — files and variables
-----------------------------

ti_Open
~~~~~~~

.. code-block:: c

   uint8_t ti_Open(const char *name, const char *mode)

Opens an AppVar for reading, writing, and/or appending.

**Parameters**

* ``const char *name``: Variable name, up to 8 characters.
* ``const char *mode``: ``"r"``, ``"w"``, ``"a"``, ``"r+"``, ``"w+"`` or ``"a+"``.

ti_OpenVar
~~~~~~~~~~

.. code-block:: c

   uint8_t ti_OpenVar(const char *name, const char *mode, uint8_t type)

Opens a variable for reading, writing, and/or appending.

**Parameters**

* ``const char *name``: Variable name, up to 8 characters.
* ``const char *mode``: ``"r"``, ``"w"``, ``"a"``, ``"r+"``, ``"w+"`` or ``"a+"``.
* ``uint8_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).

ti_Close
~~~~~~~~

.. code-block:: c

   int ti_Close(uint8_t handle)

Closes an open AppVar/variable handle.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Detect
~~~~~~~~~

.. code-block:: c

   char *ti_Detect(void **vat_ptr, const char *detect_string)

Locates AppVars stored in archive and RAM.

**Parameters**

* ``void **vat_ptr``: Search position; set to ``NULL`` to start from the beginning.
* ``const char *detect_string``: Bytes the file must start with, or ``NULL`` for any.

ti_DetectVar
~~~~~~~~~~~~

.. code-block:: c

   char *ti_DetectVar(void **vat_ptr, const char *detect_string, uint8_t var_type)

Locates variables stored in archive and RAM.

**Parameters**

* ``void **vat_ptr``: Search position; set to ``NULL`` to start from the beginning.
* ``const char *detect_string``: Bytes the file must start with, or ``NULL`` for any.
* ``uint8_t var_type``: OS variable type to look for.

ti_DetectAny
~~~~~~~~~~~~

.. code-block:: c

   char *ti_DetectAny(void **vat_ptr, const char *detect_string, uint8_t *var_type)

Locates any variables stored in archive and RAM.

**Parameters**

* ``void **vat_ptr``: Search position; set to ``NULL`` to start from the beginning.
* ``const char *detect_string``: Bytes the file must start with, or ``NULL`` for any.
* ``uint8_t *var_type``: OS variable type to look for.

ti_Write
~~~~~~~~

.. code-block:: c

   size_t ti_Write(const void *data, size_t size, size_t count, uint8_t handle)

Writes data to an AppVar/variable handle.

**Parameters**

* ``const void *data``: The bytes to write.
* ``size_t size``: Size in bytes of one item.
* ``size_t count``: Number of items.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Read
~~~~~~~

.. code-block:: c

   size_t ti_Read(void *data, size_t size, size_t count, uint8_t handle)

Reads data from an AppVar/variable handle.

**Parameters**

* ``void *data``: Where the bytes read go.
* ``size_t size``: Size in bytes of one item.
* ``size_t count``: Number of items.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_PutC
~~~~~~~

.. code-block:: c

   int ti_PutC(char ch, uint8_t handle)

Writes a character to an AppVar/variable handle.

**Parameters**

* ``char ch``: The character.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_GetC
~~~~~~~

.. code-block:: c

   int ti_GetC(uint8_t handle)

Reads a character from an AppVar/variable handle.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Seek
~~~~~~~

.. code-block:: c

   int ti_Seek(int offset, unsigned int origin, uint8_t handle)

Seeks to an offset in the file.

**Parameters**

* ``int offset``: Bytes to move from the origin (may be negative).
* ``unsigned int origin``: ``SEEK_SET``, ``SEEK_CUR`` or ``SEEK_END``.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Rewind
~~~~~~~~~

.. code-block:: c

   int ti_Rewind(uint8_t handle)

Seeks to the start of an AppVar/variable's data.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Tell
~~~~~~~

.. code-block:: c

   uint16_t ti_Tell(uint8_t handle)

Gets the current data offset from the start of an AppVar/variable.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_GetSize
~~~~~~~~~~

.. code-block:: c

   uint16_t ti_GetSize(uint8_t handle)

Gets the size of an AppVar/variable.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Resize
~~~~~~~~~

.. code-block:: c

   int ti_Resize(size_t size, uint8_t handle)

Resizes an AppVar/variable.

**Parameters**

* ``size_t size``: Size in bytes of one item.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_IsArchived
~~~~~~~~~~~~~

.. code-block:: c

   int ti_IsArchived(uint8_t handle)

Checks if an AppVar/variable is stored in archive memory.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_SetArchiveStatus
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   int ti_SetArchiveStatus(uint8_t archive, uint8_t handle)

Moves an AppVar/variable between archive or RAM storage.

**Parameters**

* ``uint8_t archive``: ``true`` to move it to the archive, ``false`` to keep it in RAM.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Delete
~~~~~~~~~

.. code-block:: c

   int ti_Delete(const char *name)

Deletes an AppVar.

**Parameters**

* ``const char *name``: Variable name, up to 8 characters.

ti_DeleteVar
~~~~~~~~~~~~

.. code-block:: c

   int ti_DeleteVar(const char *name, uint8_t type)

Deletes a variable.

**Parameters**

* ``const char *name``: Variable name, up to 8 characters.
* ``uint8_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).

ti_GetTokenString
~~~~~~~~~~~~~~~~~

.. code-block:: c

   char *ti_GetTokenString(void **read_pointer, uint8_t *token_len, unsigned int *str_len)

Gets the string used for displaying a TI token.

**Parameters**

* ``void **read_pointer``: Position in the token data; moved past the token read.
* ``uint8_t *token_len``: Receives the token's length in bytes.
* ``unsigned int *str_len``: Receives the length of the returned text.

ti_GetDataPtr
~~~~~~~~~~~~~

.. code-block:: c

   void *ti_GetDataPtr(uint8_t handle)

Gets a direct data pointer to the current offset in an AppVar/variable.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_GetVATPtr
~~~~~~~~~~~~

.. code-block:: c

   void *ti_GetVATPtr(uint8_t handle)

Gets a pointer to the VAT entry of an AppVar/variable.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_GetName
~~~~~~~~~~

.. code-block:: c

   void ti_GetName(char *name, uint8_t handle)

Gets the AppVar/variable name of an already opened handle.

**Parameters**

* ``char *name``: Variable name, up to 8 characters.
* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_Rename
~~~~~~~~~

.. code-block:: c

   uint8_t ti_Rename(const char *old_name, const char *new_name)

Renames an AppVar.

**Parameters**

* ``const char *old_name``: Current name.
* ``const char *new_name``: New name.

ti_RenameVar
~~~~~~~~~~~~

.. code-block:: c

   uint8_t ti_RenameVar(const char *old_name, const char *new_name, uint8_t type)

Renames a variable.

**Parameters**

* ``const char *old_name``: Current name.
* ``const char *new_name``: New name.
* ``uint8_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).

ti_SetVar
~~~~~~~~~

.. code-block:: c

   uint8_t ti_SetVar(uint8_t type, const char *name, const void *data)

Stores data or values to an OS variable.

**Parameters**

* ``uint8_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).
* ``const char *name``: Variable name, up to 8 characters.
* ``const void *data``: Pointer to the data.

ti_StoVar
~~~~~~~~~

.. code-block:: c

   uint8_t ti_StoVar(uint8_t type_to, const char *to, uint8_t type_from, const char *from)

Stores an OS variable to another variable.

**Parameters**

* ``uint8_t type_to``: Type of the destination variable.
* ``const char *to``: Name of the destination.
* ``uint8_t type_from``: Type of the source variable.
* ``const char *from``: Name of the source.

ti_RclVar
~~~~~~~~~

.. code-block:: c

   uint8_t ti_RclVar(uint8_t type, const char *name, void **data)

Recalls an OS variable.

**Parameters**

* ``uint8_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).
* ``const char *name``: Variable name, up to 8 characters.
* ``void **data``: Pointer to the data.

ti_ArchiveHasRoom
~~~~~~~~~~~~~~~~~

.. code-block:: c

   bool ti_ArchiveHasRoom(uint24_t num_bytes)

Checks to see if there is room in the archive for storing \\p num_bytes,.

**Parameters**

* ``uint24_t num_bytes``: Space needed, in bytes.

ti_ArchiveHasRoomVar
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   bool ti_ArchiveHasRoomVar(uint8_t handle)

Checks to see if there is room in the archive for storing an AppVar/variable,.

**Parameters**

* ``uint8_t handle``: The file handle returned by ``ti_Open``.

ti_SetGCBehavior
~~~~~~~~~~~~~~~~

.. code-block:: c

   void ti_SetGCBehavior(void (*before)(void), void (*after)(void))

Set routines to run before and after a garbage collect would be triggered.

**Parameters**

* ``void (*before)(void)``: Called before a garbage collect.
* ``void (*after)(void)``: Called after a garbage collect.

ti_AllocString
~~~~~~~~~~~~~~

.. code-block:: c

   string_t *ti_AllocString(unsigned len, void *(*malloc_routine)(size_t))

Allocate a string_t variable on the C heap using the given malloc routine; free() it when done.
**Parameters**

* ``unsigned len``: Length in bytes.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

ti_AllocList
~~~~~~~~~~~~

.. code-block:: c

   list_t *ti_AllocList(unsigned dim, void *(*malloc_routine)(size_t))

Allocate a list_t variable on the C heap using the given malloc routine; free() it when done.
**Parameters**

* ``unsigned dim``: Number of elements.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

ti_AllocMatrix
~~~~~~~~~~~~~~

.. code-block:: c

   matrix_t *ti_AllocMatrix(uint8_t rows, uint8_t cols, void *(*malloc_routine)(size_t))

Allocate a matrix_t variable on the C heap using the given malloc routine; free() it when done.
**Parameters**

* ``uint8_t rows``: Number of rows.
* ``uint8_t cols``: Number of columns.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

ti_AllocCplxList
~~~~~~~~~~~~~~~~

.. code-block:: c

   cplx_list_t *ti_AllocCplxList(unsigned dim, void *(*malloc_routine)(size_t))

Allocate a cplx_list_t variable on the C heap using the given malloc routine; free() it when done.
**Parameters**

* ``unsigned dim``: Number of elements.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

ti_AllocEqu
~~~~~~~~~~~

.. code-block:: c

   equ_t *ti_AllocEqu(unsigned len, void *(*malloc_routine)(size_t))

Allocate an equ_t variable on the C heap using the given malloc routine; free() it when done.
**Parameters**

* ``unsigned len``: Length in bytes.
* ``void *(*malloc_routine)(size_t)``: Function that provides the memory, usually ``malloc``.

ti_CloseAll
~~~~~~~~~~~

.. code-block:: c

   void ti_CloseAll(void)

Deprecated. Closes every open handle; prefer ti_Close(handle) on each.
keypadc — keypad
----------------

kb_Scan
~~~~~~~

.. code-block:: c

   void kb_Scan(void)

Scans the keyboard to update data values.

kb_ScanGroup
~~~~~~~~~~~~

.. code-block:: c

   kb_key_t kb_ScanGroup(uint8_t row)

Scans the given keyboard row and returns the row value.

**Parameters**

* ``uint8_t row``: Keypad group, 1 to 7.

kb_AnyKey
~~~~~~~~~

.. code-block:: c

   uint8_t kb_AnyKey(void)

Scans the keyboard quickly to tell if any key was pressed.

kb_Reset
~~~~~~~~

.. code-block:: c

   void kb_Reset(void)

Resets the keyboard before returning to the OS.

lcddrvce — LCD driver
---------------------

lcd_Init
~~~~~~~~

.. code-block:: c

   void lcd_Init(void)

Initializes the LCD driver.

lcd_Wait
~~~~~~~~

.. code-block:: c

   void lcd_Wait(void)

Waits for all previously queued commands and parameters to finish sending.

lcd_Cleanup
~~~~~~~~~~~

.. code-block:: c

   void lcd_Cleanup(void)

Uninitializes the LCD driver.

lcd_SendSizedCommandRaw
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   const void *lcd_SendSizedCommandRaw(uint16_t sized_cmd, const void *params)

Sends a command, given a pointer to its raw parameters.

**Parameters**

* ``uint16_t sized_cmd``: Command and parameter count packed together.
* ``const void *params``: The parameters to send.

lcd_SendParamsRaw
~~~~~~~~~~~~~~~~~

.. code-block:: c

   const void *lcd_SendParamsRaw(size_t size, const void *params)

Sends only raw parameters to a previously sent command.

**Parameters**

* ``size_t size``: Size in bytes of one item.
* ``const void *params``: The parameters to send.

lcd_SendCommand
~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SendCommand(uint8_t cmd)

Sends a command with no parameters.

**Parameters**

* ``uint8_t cmd``: LCD controller command byte.

lcd_SendCommand1
~~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SendCommand1(uint8_t cmd, uint8_t param)

Sends a command with one byte parameter.

**Parameters**

* ``uint8_t cmd``: LCD controller command byte.
* ``uint8_t param``: The command's parameter.

lcd_SendCommand2
~~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SendCommand2(uint8_t cmd, uint8_t param1, uint8_t param2)

Sends a command with two byte parameters.

**Parameters**

* ``uint8_t cmd``: LCD controller command byte.
* ``uint8_t param1``: First parameter.
* ``uint8_t param2``: Second parameter.

lcd_SendSizedCommandBytes
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SendSizedCommandBytes(uint16_t sized_cmd, ...)

Sends a command with an arbitrary number of byte parameters.

**Parameters**

* ``uint16_t sized_cmd``: Command and parameter count packed together.
* ``...``: The parameter bytes or words to send.

lcd_SendSizedCommandWords
~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SendSizedCommandWords(uint16_t sized_cmd, ...)

Sends a command with an arbitrary number of 16-bit word parameters.

**Parameters**

* ``uint16_t sized_cmd``: Command and parameter count packed together.
* ``...``: The parameter bytes or words to send.

lcd_SetUniformGamma
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SetUniformGamma(void)

Sets a gamma profile that provides a uniform perceived change in.

lcd_SetDefaultGamma
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void lcd_SetDefaultGamma(void)

Restores TI's default gamma profile.

usbdrvce — USB device stack
---------------------------

usb_Init
~~~~~~~~

.. code-block:: c

   usb_error_t usb_Init(usb_event_callback_t handler, usb_callback_data_t *data, const usb_standard_descriptors_t *device_descriptors, usb_init_flags_t flags)

Initializes the usb driver.

**Parameters**

* ``usb_event_callback_t handler``: Function called when the event happens.
* ``usb_callback_data_t *data``: Pointer to the data.
* ``const usb_standard_descriptors_t *device_descriptors``: Descriptors your program presents as a device, or ``NULL`` for the defaults.
* ``usb_init_flags_t flags``: Option flags, combined with ``|`` (0 for none).

usb_Cleanup
~~~~~~~~~~~

.. code-block:: c

   void usb_Cleanup(void)

Uninitializes the usb driver.

usb_PollTransfers
~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_PollTransfers(void)

This calls any transfer callbacks that have triggered.

usb_HandleEvents
~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_HandleEvents(void)

Calls any device or transfer callbacks that have triggered.

usb_WaitForEvents
~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_WaitForEvents(void)

Waits for any device or transfer events to occur, then calls their associated.

usb_WaitForInterrupt
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_WaitForInterrupt(void)

Waits for any interrupt or usb event to occur, then calls any device or.

usb_RefDevice
~~~~~~~~~~~~~

.. code-block:: c

   usb_device_t usb_RefDevice(usb_device_t device)

This function may be called to prevent \\p device from being automatically.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_UnrefDevice
~~~~~~~~~~~~~~~

.. code-block:: c

   usb_device_t usb_UnrefDevice(usb_device_t device)

Once this function has been called the same number of times that.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_GetDeviceHub
~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_device_t usb_GetDeviceHub(usb_device_t device)

Gets the hub that \\p device is attached to, or NULL if \\p device is the root.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_SetDeviceData
~~~~~~~~~~~~~~~~~

.. code-block:: c

   void usb_SetDeviceData(usb_device_t device, usb_device_data_t *data)

Sets the user data associated with \\p device.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``usb_device_data_t *data``: Pointer to the data.

usb_GetDeviceData
~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_device_data_t *usb_GetDeviceData(usb_device_t device)

Gets the user data associated with \\p device.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_GetDeviceFlags
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_device_flags_t usb_GetDeviceFlags(usb_device_t device)

This returns the same flags that are used by usb_FindDevice() for a given.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_FindDevice
~~~~~~~~~~~~~~

.. code-block:: c

   usb_device_t usb_FindDevice(usb_device_t root, usb_device_t from, usb_find_device_flags_t flags)

Finds the next device connected through \\p root after \\p from satisfying.

**Parameters**

* ``usb_device_t root``: Device to search under, or ``NULL`` for all.
* ``usb_device_t from``: Name of the source.
* ``usb_find_device_flags_t flags``: Option flags, combined with ``|`` (0 for none).

usb_ResetDevice
~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_ResetDevice(usb_device_t device)

Performs an asynchronous usb reset on a device.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_DisableDevice
~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_DisableDevice(usb_device_t device)

Forces a device to become disabled.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_GetDeviceAddress
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t usb_GetDeviceAddress(usb_device_t device)

Gets the usb address of a \\p device, or 0 if disabled.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_GetDeviceSpeed
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   int8_t usb_GetDeviceSpeed(usb_device_t device)

Gets the speed of a device, or USB_SPEED_UNKNOWN if unknown.

**Parameters**

* ``usb_device_t device``: The USB device.

usb_GetConfigurationDescriptorTotalLength
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   size_t usb_GetConfigurationDescriptorTotalLength(usb_device_t device, uint8_t index)

Determines how large of a buffer would be required to receive the complete.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``uint8_t index``: Palette index, 0 to 255.

usb_GetDescriptor
~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_GetDescriptor(usb_device_t device, usb_descriptor_type_t type, uint8_t index, void *descriptor, size_t length, size_t *transferred)

Gets the descriptor of a \\p device of \\p type at \\p index.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``usb_descriptor_type_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).
* ``uint8_t index``: Palette index, 0 to 255.
* ``void *descriptor``: Memory holding the descriptor.
* ``size_t length``: Length of the line in pixels.
* ``size_t *transferred``: Receives the number of bytes transferred (may be ``NULL``).

usb_SetDescriptor
~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_SetDescriptor(usb_device_t device, usb_descriptor_type_t type, uint8_t index, const void *descriptor, size_t length)

Changes the descriptor at \\p index.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``usb_descriptor_type_t type``: OS variable type (for example ``OS_TYPE_APPVAR``).
* ``uint8_t index``: Palette index, 0 to 255.
* ``const void *descriptor``: Memory holding the descriptor.
* ``size_t length``: Length of the line in pixels.

usb_GetStringDescriptor
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_GetStringDescriptor(usb_device_t device, uint8_t index, uint16_t langid, usb_string_descriptor_t *descriptor, size_t length, size_t *transferred)

Gets the string descriptor at \\p index and \\p langid.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``uint8_t index``: Palette index, 0 to 255.
* ``uint16_t langid``: USB language ID of the string.
* ``usb_string_descriptor_t *descriptor``: Memory holding the descriptor.
* ``size_t length``: Length of the line in pixels.
* ``size_t *transferred``: Receives the number of bytes transferred (may be ``NULL``).

usb_SetStringDescriptor
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_SetStringDescriptor(usb_device_t device, uint8_t index, uint16_t langid, const usb_string_descriptor_t *descriptor, size_t length)

Sets the string descriptor at \\p index and \\p langid.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``uint8_t index``: Palette index, 0 to 255.
* ``uint16_t langid``: USB language ID of the string.
* ``const usb_string_descriptor_t *descriptor``: Memory holding the descriptor.
* ``size_t length``: Length of the line in pixels.

usb_GetConfiguration
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_GetConfiguration(usb_device_t device, uint8_t *index)

Gets the currently active configuration of a device.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``uint8_t *index``: Palette index, 0 to 255.

usb_SetConfiguration
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_SetConfiguration(usb_device_t device, const usb_configuration_descriptor_t *descriptor, size_t length)

Selects the configuration specified by the \\p configuration_descriptor.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``const usb_configuration_descriptor_t *descriptor``: Memory holding the descriptor.
* ``size_t length``: Length of the line in pixels.

usb_GetInterface
~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_GetInterface(usb_device_t device, uint8_t interface, uint8_t *alternate_setting)

Gets the current alternate setting in use on the specified interface.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``uint8_t interface``: Interface number.
* ``uint8_t *alternate_setting``: Receives the active alternate setting.

usb_SetInterface
~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_SetInterface(usb_device_t device, const usb_interface_descriptor_t *descriptor, size_t length)

Sets the alternate setting to use for its corresponding interface.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``const usb_interface_descriptor_t *descriptor``: Memory holding the descriptor.
* ``size_t length``: Length of the line in pixels.

usb_SetEndpointHalt
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_SetEndpointHalt(usb_endpoint_t endpoint)

Sets halt condition on \\p endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_ClearEndpointHalt
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_ClearEndpointHalt(usb_endpoint_t endpoint)

Clears halt condition on \\p endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_GetDeviceEndpoint
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_endpoint_t usb_GetDeviceEndpoint(usb_device_t device, uint8_t address)

Gets the endpoint of a \\p device with a given \\p address, or NULL if that.

**Parameters**

* ``usb_device_t device``: The USB device.
* ``uint8_t address``: Endpoint address.

usb_GetEndpointDevice
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_device_t usb_GetEndpointDevice(usb_endpoint_t endpoint)

Gets the device that \\p endpoint is connected to.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_SetEndpointData
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void usb_SetEndpointData(usb_endpoint_t endpoint, usb_endpoint_data_t *data)

Sets the user data associated with \\p endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.
* ``usb_endpoint_data_t *data``: Pointer to the data.

usb_GetEndpointData
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_endpoint_data_t *usb_GetEndpointData(usb_endpoint_t endpoint)

Gets the user data associated with \\p endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_GetEndpointAddress
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t usb_GetEndpointAddress(usb_endpoint_t endpoint)

Gets the address of an endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_GetEndpointTransferType
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   int8_t usb_GetEndpointTransferType(usb_endpoint_t endpoint)

Gets the transfer type of an endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_GetEndpointMaxPacketSize
~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   size_t usb_GetEndpointMaxPacketSize(usb_endpoint_t endpoint)

Gets the maximum packet size of an endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_GetEndpointInterval
~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t usb_GetEndpointInterval(usb_endpoint_t endpoint)

Gets the interval of an endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_SetEndpointFlags
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void usb_SetEndpointFlags(usb_endpoint_t endpoint, usb_endpoint_flags_t flags)

Sets the flags for an endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.
* ``usb_endpoint_flags_t flags``: Option flags, combined with ``|`` (0 for none).

usb_GetEndpointFlags
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_endpoint_flags_t usb_GetEndpointFlags(usb_endpoint_t endpoint)

Gets the flags for an endpoint.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.

usb_GetRole
~~~~~~~~~~~

.. code-block:: c

   usb_role_t usb_GetRole(void)

Returns the current role the usb hardware is operating in.

usb_GetFrameNumber
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   unsigned usb_GetFrameNumber(void)

Returns the current 11-bit frame number, as last broadcast by the current.

usb_ControlTransfer
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_ControlTransfer(usb_endpoint_t endpoint, const usb_control_setup_t *setup, void *buffer, unsigned retries, size_t *transferred)

Schedules a transfer to the pipe connected to \\p endpoint, in the direction.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.
* ``const usb_control_setup_t *setup``: The control request's setup packet.
* ``void *buffer``: Memory read from or written to.
* ``unsigned retries``: How many times to try again on failure.
* ``size_t *transferred``: Receives the number of bytes transferred (may be ``NULL``).

usb_Transfer
~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_Transfer(usb_endpoint_t endpoint, void *buffer, size_t length, unsigned retries, size_t *transferred)

Schedules a transfer to the pipe connected to \\p endpoint, using \\p length as.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.
* ``void *buffer``: Memory read from or written to.
* ``size_t length``: Length of the line in pixels.
* ``unsigned retries``: How many times to try again on failure.
* ``size_t *transferred``: Receives the number of bytes transferred (may be ``NULL``).

usb_ScheduleControlTransfer
~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_ScheduleControlTransfer(usb_endpoint_t endpoint, const usb_control_setup_t *setup, void *buffer, usb_transfer_callback_t handler, usb_transfer_data_t *data)

Schedules a transfer to the pipe connected to \\p endpoint, in the direction.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.
* ``const usb_control_setup_t *setup``: The control request's setup packet.
* ``void *buffer``: Memory read from or written to.
* ``usb_transfer_callback_t handler``: Function called when the event happens.
* ``usb_transfer_data_t *data``: Pointer to the data.

usb_ScheduleTransfer
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t usb_ScheduleTransfer(usb_endpoint_t endpoint, void *buffer, size_t length, usb_transfer_callback_t handler, usb_transfer_data_t *data)

If endpoint is not a control endpoint, schedules a transfer of the endpoint's.

**Parameters**

* ``usb_endpoint_t endpoint``: The USB endpoint.
* ``void *buffer``: Memory read from or written to.
* ``size_t length``: Length of the line in pixels.
* ``usb_transfer_callback_t handler``: Function called when the event happens.
* ``usb_transfer_data_t *data``: Pointer to the data.

usb_MsToCycles
~~~~~~~~~~~~~~

.. code-block:: c

   uint32_t usb_MsToCycles(uint16_t ms)

Converts milliseconds to cpu cycles.

**Parameters**

* ``uint16_t ms``: Time in milliseconds.

usb_StopTimer
~~~~~~~~~~~~~

.. code-block:: c

   void usb_StopTimer(usb_timer_t *timer)

Stops a timer.

**Parameters**

* ``usb_timer_t *timer``: A USB timer you declare.

usb_StartTimerCycles
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void usb_StartTimerCycles(usb_timer_t *timer, uint32_t timeout_cycles)

Starts a timer that expires \\p timeout_cycles after calling this function.

**Parameters**

* ``usb_timer_t *timer``: A USB timer you declare.
* ``uint32_t timeout_cycles``: Delay in CPU cycles.

usb_RepeatTimerCycles
~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   void usb_RepeatTimerCycles(usb_timer_t *timer, uint32_t interval_cycles)

Starts a timer that expires \\p interval_cycles after it last expired.

**Parameters**

* ``usb_timer_t *timer``: A USB timer you declare.
* ``uint32_t interval_cycles``: Time between calls, in CPU cycles.

usb_GetCycleCounter
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint32_t usb_GetCycleCounter(void)

Returns a counter that increments once every cpu cycle, or 48000 times every.

usb_GetCounter
~~~~~~~~~~~~~~

.. code-block:: c

   uint24_t usb_GetCounter(void)

Returns a counter that increments once every 256 cpu cycles, or 375 times.

srldrvce — serial
-----------------

srl_Open
~~~~~~~~

.. code-block:: c

   srl_error_t srl_Open(srl_device_t *srl, usb_device_t dev, void *buffer, size_t size, uint8_t interface, uint24_t rate)

Initialize a USB connected serial device.

**Parameters**

* ``srl_device_t *srl``: The serial device structure.
* ``usb_device_t dev``: The USB device.
* ``void *buffer``: Memory read from or written to.
* ``size_t size``: Size in bytes of one item.
* ``uint8_t interface``: Interface number.
* ``uint24_t rate``: Baud rate.

srl_Close
~~~~~~~~~

.. code-block:: c

   void srl_Close(srl_device_t *srl)

Closes and deinitializes a serial device.

**Parameters**

* ``srl_device_t *srl``: The serial device structure.

srl_Read
~~~~~~~~

.. code-block:: c

   int srl_Read(srl_device_t *srl, void *data, size_t length)

Reads data from a serial device.

**Parameters**

* ``srl_device_t *srl``: The serial device structure.
* ``void *data``: Pointer to the data.
* ``size_t length``: Length of the line in pixels.

srl_Write
~~~~~~~~~

.. code-block:: c

   int srl_Write(srl_device_t *srl, const void *data, size_t length)

Writes data to a serial device.

**Parameters**

* ``srl_device_t *srl``: The serial device structure.
* ``const void *data``: Pointer to the data.
* ``size_t length``: Length of the line in pixels.

srl_GetCDCStandardDescriptors
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   const usb_standard_descriptors_t *srl_GetCDCStandardDescriptors(void)

Returns a pointer to CDC ACM descriptors, to be used with usb_Init.

srl_UsbEventCallback
~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   usb_error_t srl_UsbEventCallback(usb_event_t event, void *event_data, usb_callback_data_t *callback_data)

USB callback handler.

**Parameters**

* ``usb_event_t event``: The USB event.
* ``void *event_data``: Data belonging to the event.
* ``usb_callback_data_t *callback_data``: The pointer given to ``usb_Init``.

msddrvce — mass storage
-----------------------

msd_Open
~~~~~~~~

.. code-block:: c

   msd_error_t msd_Open(msd_t *msd, usb_device_t usb)

Initialize a Mass Storage Device.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.
* ``usb_device_t usb``: The USB device.

msd_Close
~~~~~~~~~

.. code-block:: c

   void msd_Close(msd_t *msd)

Closes and deinitializes a Mass Storage Device.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.

msd_Reset
~~~~~~~~~

.. code-block:: c

   msd_error_t msd_Reset(msd_t *msd)

Attempts to reset and restore normal working order of the device.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.

msd_Info
~~~~~~~~

.. code-block:: c

   msd_error_t msd_Info(msd_t *msd, msd_info_t *info)

Gets the number of and size of each logical block on the device.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.
* ``msd_info_t *info``: Receives the drive's block size and count.

msd_ReadAsync
~~~~~~~~~~~~~

.. code-block:: c

   msd_error_t msd_ReadAsync(msd_transfer_t *xfer)

Asynchronous block read.

**Parameters**

* ``msd_transfer_t *xfer``: The transfer description; must stay valid until it finishes.

msd_WriteAsync
~~~~~~~~~~~~~~

.. code-block:: c

   msd_error_t msd_WriteAsync(msd_transfer_t *xfer)

Asynchronous block write.

**Parameters**

* ``msd_transfer_t *xfer``: The transfer description; must stay valid until it finishes.

msd_Read
~~~~~~~~

.. code-block:: c

   uint24_t msd_Read(msd_t *msd, uint32_t lba, uint24_t count, void *buffer)

Synchronous block read.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.
* ``uint32_t lba``: First block number.
* ``uint24_t count``: Number of blocks.
* ``void *buffer``: Memory read from or written to.

msd_Write
~~~~~~~~~

.. code-block:: c

   uint24_t msd_Write(msd_t *msd, uint32_t lba, uint24_t count, const void *buffer)

Synchronous block write.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.
* ``uint32_t lba``: First block number.
* ``uint24_t count``: Number of blocks.
* ``const void *buffer``: Memory read from or written to.

msd_FindPartitions
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint8_t msd_FindPartitions(msd_t *msd, msd_partition_t *partitions, uint8_t max)

Returns a list of partitions detected on the device.

**Parameters**

* ``msd_t *msd``: The mass storage device structure.
* ``msd_partition_t *partitions``: Array that receives the partitions.
* ``uint8_t max``: Size of that array.

fatdrvce — FAT filesystem
-------------------------

fat_Open
~~~~~~~~

.. code-block:: c

   fat_error_t fat_Open(fat_t *fat, fat_read_callback_t read, fat_write_callback_t write, fat_callback_usr_t *usr, const uint32_t base_lba)

Initializes the FAT filesystem and allows other FAT functions to be used.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``fat_read_callback_t read``: Function that reads blocks.
* ``fat_write_callback_t write``: Function that writes blocks.
* ``fat_callback_usr_t *usr``: Passed to the read and write functions.
* ``const uint32_t base_lba``: First block of the volume.

fat_Close
~~~~~~~~~

.. code-block:: c

   fat_error_t fat_Close(fat_t *fat)

Closes the FAT filesystem.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.

fat_OpenDir
~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_OpenDir(fat_t *fat, const char *path, fat_dir_t *dir)

Opens a directory for reading contents.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``const char *path``: Full path.
* ``fat_dir_t *dir``: The open folder structure.

fat_ReadDir
~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_ReadDir(fat_dir_t *dir, fat_dir_entry_t *entry)

Gets the next directory entry.

**Parameters**

* ``fat_dir_t *dir``: The open folder structure.
* ``fat_dir_entry_t *entry``: Receives the folder entry.

fat_CloseDir
~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_CloseDir(fat_dir_t *dir)

Closes an open directory handle.

**Parameters**

* ``fat_dir_t *dir``: The open folder structure.

fat_GetVolumeLabel
~~~~~~~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_GetVolumeLabel(fat_t *fat, char *label)

Returns the volume label of the drive if it exists.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``char *label``: Buffer for the volume label.

fat_Create
~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_Create(fat_t *fat, const char *path, const char *name, uint8_t attrib)

Creates new files or directories in the filesystem.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``const char *path``: Full path.
* ``const char *name``: Variable name, up to 8 characters.
* ``uint8_t attrib``: FAT attribute bits (``FAT_RDONLY``, ``FAT_HIDDEN`` and so on).

fat_Delete
~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_Delete(fat_t *fat, const char *filepath)

Deletes a file or directory and deallocates the space used by it on disk.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``const char *filepath``: Full path of the file.

fat_SetAttrib
~~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_SetAttrib(fat_t *fat, const char *filepath, uint8_t attrib)

Sets the attributes (read-only, hidden, etc.) of the file.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``const char *filepath``: Full path of the file.
* ``uint8_t attrib``: FAT attribute bits (``FAT_RDONLY``, ``FAT_HIDDEN`` and so on).

fat_GetAttrib
~~~~~~~~~~~~~

.. code-block:: c

   uint8_t fat_GetAttrib(fat_t *fat, const char *filepath)

Gets the attributes (read-only, hidden, etc.) of the file.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``const char *filepath``: Full path of the file.

fat_OpenFile
~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_OpenFile(fat_t *fat, const char *filepath, uint8_t flags, fat_file_t *file)

Opens a file for reading, writing, or both.

**Parameters**

* ``fat_t *fat``: The FAT volume structure.
* ``const char *filepath``: Full path of the file.
* ``uint8_t flags``: Option flags, combined with ``|`` (0 for none).
* ``fat_file_t *file``: The open file structure.

fat_SetFileSize
~~~~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_SetFileSize(fat_file_t *file, uint32_t size)

Sets the size of the file, allocating or deallocating space as needed.

**Parameters**

* ``fat_file_t *file``: The open file structure.
* ``uint32_t size``: Size in bytes of one item.

fat_GetFileSize
~~~~~~~~~~~~~~~

.. code-block:: c

   uint32_t fat_GetFileSize(fat_file_t *file)

Gets the size of a file.

**Parameters**

* ``fat_file_t *file``: The open file structure.

fat_SetFileBlockOffset
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_SetFileBlockOffset(fat_file_t *file, uint24_t block)

Sets the block offset position in the file.

**Parameters**

* ``fat_file_t *file``: The open file structure.
* ``uint24_t block``: Block position in the file.

fat_GetFileBlockOffset
~~~~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   uint24_t fat_GetFileBlockOffset(fat_file_t *file)

Gets the sector offset position in the file.

**Parameters**

* ``fat_file_t *file``: The open file structure.

fat_ReadFile
~~~~~~~~~~~~

.. code-block:: c

   uint24_t fat_ReadFile(fat_file_t *file, uint24_t count, void *buffer)

Read from a file.

**Parameters**

* ``fat_file_t *file``: The open file structure.
* ``uint24_t count``: Number of items.
* ``void *buffer``: Memory read from or written to.

fat_WriteFile
~~~~~~~~~~~~~

.. code-block:: c

   uint24_t fat_WriteFile(fat_file_t *file, uint24_t count, const void *buffer)

Write to a file.

**Parameters**

* ``fat_file_t *file``: The open file structure.
* ``uint24_t count``: Number of items.
* ``const void *buffer``: Memory read from or written to.

fat_CloseFile
~~~~~~~~~~~~~

.. code-block:: c

   fat_error_t fat_CloseFile(fat_file_t *file)

Closes an open file handle.

**Parameters**

* ``fat_file_t *file``: The open file structure.

libload — shared libraries
--------------------------

libload_IsLibLoaded
~~~~~~~~~~~~~~~~~~~

.. code-block:: c

   libload_IsLibLoaded(name)

True when a LibLoad library such as GRAPHX was loaded. Marks it optional.
**Parameters**

* ``name``: Variable name, up to 8 characters.

ti — OS and system
------------------

os_GetCSC
~~~~~~~~~

.. code-block:: c

   os_GetCSC()

Key code pressed since the last call (ti/getcsc.h), or 0.
os_GetKey
~~~~~~~~~

.. code-block:: c

   os_GetKey()

Waits for a keypress and returns its code (ti/getkey.h).
os_PutStrFull
~~~~~~~~~~~~~

.. code-block:: c

   os_PutStrFull(str)

Prints a string on the home screen at the cursor (ti/screen.h).
**Parameters**

* ``str``: Text ending in a zero byte.

os_HomeUp
~~~~~~~~~

.. code-block:: c

   os_HomeUp()

Moves the home screen cursor to the top (ti/screen.h).
os_ClrScrn
~~~~~~~~~~

.. code-block:: c

   os_ClrScrn()

Clears the home screen (ti/screen.h).
os_GetSystemStats
~~~~~~~~~~~~~~~~~

.. code-block:: c

   os_GetSystemStats()

Battery, clock, and free-memory info (ti/stdio.h).
boot_GetFreeRam
~~~~~~~~~~~~~~~

.. code-block:: c

   boot_GetFreeRam()

Bytes of free RAM.
os_MemChk
~~~~~~~~~

.. code-block:: c

   os_MemChk()

Free RAM available to programs (ti/stdio.h).
timer_Get
~~~~~~~~~

.. code-block:: c

   timer_Get(n)

Value of one of the three hardware timers (ti/timers.h).
**Parameters**

* ``n``: The number to print.

timer_Set
~~~~~~~~~

.. code-block:: c

   timer_Set(n, value)

Sets a timer's countdown value.
**Parameters**

* ``n``: The number to print.
* ``value``: The value to set.

timer_Enable
~~~~~~~~~~~~

.. code-block:: c

   timer_Enable(n, direction, interrupt)

Starts a timer counting up or down.
**Parameters**

* ``n``: The number to print.
* ``direction``: ``TIMER_UP`` or ``TIMER_DOWN``.
* ``interrupt``: ``TIMER_0INT`` or ``TIMER_NOINT``.

timer_Disable
~~~~~~~~~~~~~

.. code-block:: c

   timer_Disable(n)

Stops a timer.
**Parameters**

* ``n``: The number to print.

delay
~~~~~

.. code-block:: c

   delay(ms)

Busy-waits for that many milliseconds (ti/threads.h).
**Parameters**

* ``ms``: Time in milliseconds.

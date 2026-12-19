Extension development guide
===========================

This guide covers only TIde extensions: add-ons that contribute language support, themes, and
editor or calculator tools. An extension can use a manifest for static editor features and optional JavaScript
for behavior that needs code.

Create a project
----------------

In the desktop app, open the Extensions view with :kbd:`Ctrl+Shift+X` and choose
**More → New extension**. TIde creates an extension folder with ``extension.json`` and a ``main.js``
starter. You can also create those files in the extensions folder, opened with **More → Open
extensions folder**. Saving an extension file reloads extensions.

An extension is a folder. Keep every file it needs inside that folder so exporting it includes the
whole project:

.. code-block:: text

   my-extension/
   ├── extension.json
   ├── main.js          # optional
   └── data/
       └── commands.json

``main.js`` is optional for manifest-only extensions. Use ``tide.files.read("data/commands.json")``
to read a bundled text file relative to the extension folder.

The extension folder is the project root. A minimal extension needs a manifest:

.. code-block:: json

   {
     "name": "My TI-BASIC helpers",
     "id": "yourname.tibasic-helpers",
     "version": "1.0.0",
     "description": "Snippets and editor help for TI-BASIC.",
     "author": "Your name",
     "contributes": {
       "snippets": [
         {
           "language": "tibasic",
           "prefix": "hello",
           "body": ["Disp \"${1:HELLO}\"", "$0"],
           "description": "Display a greeting"
         }
       ],
       "completions": [
         {
           "language": "tibasic",
           "label": "greeting",
           "insertText": "Disp \"HELLO\"",
           "documentation": "Display a greeting."
         }
       ],
       "hovers": [
         {
           "language": "tibasic",
           "word": "greeting",
           "contents": "Displays a greeting."
         }
       ]
     }
   }

The ``id`` is 1–64 characters, starts with a lowercase letter or digit, and uses lowercase letters,
digits, periods, and hyphens. Without one, TIde makes it from the ``name`` in lower case. Keep it
stable: TIde uses it as the installed folder's name and to replace the extension when a user
installs an update. The manifest may have ``//`` comments, as ``tide.json`` can, and is checked as
you edit it; hover fields in the editor for schema help.

Contribute editor features
--------------------------

The ``contributes`` object supports five kinds of static contributions:

* **Snippets** have ``language``, ``prefix``, and ``body`` fields. ``body`` can be a string or an
  array of lines and uses Monaco snippet syntax: ``${1:name}`` creates an editable placeholder and
  ``$0`` marks the final cursor position. Use :kbd:`Ctrl+Space` in the editor to find a snippet.
* **Completions** have ``language`` and ``label`` fields, plus optional ``insertText``, ``detail``,
  ``documentation``, and ``kind``. If ``insertText`` contains ``$`` snippet markers, TIde inserts it
  using Monaco snippet syntax. Valid ``kind`` values are ``function``, ``keyword``, ``variable``,
  ``constant``, ``snippet``, ``type``, ``module``, and ``text``.
* **Hovers** have ``language``, ``word``, and ``contents`` fields. ``contents`` accepts plain text or
  Markdown.
* **Languages** register an ``id`` and can include ``name``, ``extensions``, ``filenames``,
  ``comments``, ``brackets``, and a ``monarch`` tokenizer. Tokenizer rules use
  `Monaco Monarch syntax <https://microsoft.github.io/monaco-editor/monarch.html>`_.
* **Themes** have ``id``, ``name``, and ``base`` fields, plus optional ``colors``, ``syntax``,
  ``fontStyle``, ``fonts``, ``editor``, and ``css``.
  See :ref:`themes`.

The ``language`` value is the editor's (Monaco's) language ID for the file. TIde's are:

.. list-table::
   :header-rows: 1
   :widths: 25 75

   * - ID
     - Files
   * - ``tibasic``
     - TI-BASIC programs.
   * - ``c``, ``cpp``
     - C and C++, for the CE and the Nspire (Ndless).
   * - ``ez80``
     - Assembly: ``.asm``, ``.s``, ``.src``, ``.inc``, ``.ez80``.
   * - ``z80``
     - z80 assembly for the TI-83 Plus and 84 Plus: ``.z80`` files, and the assembly files above in a
       project whose ``tide.json`` language is ``z80``. The *Plus Languages* extension adds it.
   * - ``tipython``
     - ``.py`` files: TI-Python.
   * - ``python``
     - ``.py`` files in a project whose ``tide.json`` language is ``py2ez80``. (``py2ez80`` is the
       ``tide.json`` name, not an editor ID.)
   * - ``lua``
     - Nspire Lua.
   * - ``json``, ``markdown``, ``makefile``, ``plaintext``
     - ``tide.json`` and other JSON, Markdown, makefiles, and anything else.

When you contribute a new language, use its ID for that extension's snippets, completions, hovers,
and JavaScript providers. Choose a unique ID for a new language; when adding features to an existing
language, contribute under its ID without adding a new ``languages`` entry. ``tide.editor.file()``
gives the open file's ID, which is a quick way to check one.

Prefer a manifest contribution when its fixed data is enough. Use JavaScript when suggestions or
diagnostics depend on the current text, project files, or settings. A manifest-only extension is
simpler to review and does not run JavaScript.

Here is a minimal language contribution for ``.foo`` files:

.. code-block:: json

   {
     "name": "Foo language",
     "contributes": {
       "languages": [
         {
           "id": "foo",
           "name": "Foo",
           "extensions": [".foo"],
           "comments": {"lineComment": "#"},
           "brackets": [["{", "}"], ["(", ")"]],
           "monarch": {
             "tokenizer": {
               "root": [
                 ["#.*$", "comment"],
                 ["\\b[0-9]+\\b", "number"],
                 ["[a-zA-Z_][\\w]*", "identifier"]
               ]
             }
           }
         }
       ]
     }
   }

For working examples, inspect the published extensions (*CE Languages*, *Plus Languages*,
*Nspire*, *Extension Development* and *Birthday*) in the `extensions branch
<https://github.com/XSamuraiCoder/TIde/tree/extensions/extensions>`_. *Nspire* shows commands with
``when``, ``tide.run``, and ``tide.calculator.send``; *Extension Development* packs a folder into a
``.TIdeex``. To install and manage extensions as a user, see :doc:`using-extensions`.

.. _themes:

Add a theme
-----------

A theme recolors TIde: the window, the editor's syntax, and the terminal. It can also set the fonts,
the editor's own colors, and a stylesheet that restyles any part of the window. It appears in
**Settings → Theme** with your extension's name after it, and a project's ``tide.json`` can choose it
with ``"editor": { "theme": "<id>" }``.

.. code-block:: json

   {
     "name": "Sunset",
     "contributes": {
       "themes": [
         {
           "id": "sunset",
           "name": "Sunset",
           "base": "dark",
           "colors": {
             "navy": "#1a0f1f",
             "panel": "#22142a",
             "paper": "#2a1833",
             "ink": "#f6e7f0",
             "muted": "#b39ab8",
             "rule": "#3e2649",
             "key": "#ff9e64",
             "key-wash": "#4a2a2a"
           },
           "syntax": {
             "comment": "#9b84a3",
             "string": "#c3e88d",
             "keyword": "#ff9e64",
             "function": "#7dcfff"
           }
         }
       ]
     }
   }

``id``
   What the theme setting stores: letters, digits, ``.``, ``-`` and ``_``. It can't be one TIde's
   themes already use (``dark``, ``light``, ``dark-modern``, ``light-modern``, ``monokai``,
   ``high-contrast-dark``, ``high-contrast-light``, ``graphite``, ``lcd``, ``retro``) or another
   extension's.

``name``
   What Settings shows.

``base``
   ``"dark"`` or ``"light"``. Everything the theme doesn't set comes from TIde Dark or TIde Light,
   and TIde's light-mode details (such as the calculator panel's) follow a ``"light"`` base.

``colors``
   The window's colors, as ``#rrggbb``. Each is one of TIde's color tokens:

   .. list-table::
      :header-rows: 1
      :widths: 30 70

      * - Token
        - Colors
      * - ``navy``
        - The activity bar.
      * - ``panel``
        - The side bar, tabs, and popups.
      * - ``paper``
        - The editor and pages, and the terminal's background.
      * - ``body``
        - What's under the pointer.
      * - ``lcd``
        - Code blocks and fields.
      * - ``ink``
        - Text.
      * - ``muted``
        - Quieter text: hints, line numbers.
      * - ``rule``
        - Lines and borders.
      * - ``key``
        - What you can press, the cursor, and links.
      * - ``key-wash``
        - The chosen item in a list.
      * - ``warn``, ``danger``, ``ok``
        - Warnings, errors, and success.
      * - ``scroll``
        - Scroll bars.
      * - ``wave-top``, ``wave-mid``, ``wave-bot``, ``wave-end``
        - TIde's waves: the status bar's gradient and the open view's mark.
      * - ``ansi-0`` to ``ansi-15``
        - The terminal's and Output's 16 colors.
      * - ``git-m``, ``git-a``, ``git-r``, ``git-u``
        - Source Control's modified, added, renamed, and untracked files.

``syntax``
   The editor's colors, as ``#rrggbb``: ``text``, ``comment``, ``string``, ``number``, ``operator``,
   ``keyword``, ``io`` (TI-BASIC's input and output commands, and assembly directives), ``function``
   (functions and built-in names), ``type`` (types, such as C's ``int``; the ``function`` color if
   it isn't set), ``variable`` (variables and other names; the ``text`` color if it isn't set), and
   ``delimiter``. Any role you leave out is your ``base`` theme's.

``fontStyle``
   Whether the editor shows keywords in bold and comments in italics, as TIde's own themes do:
   ``"keyword": "bold"`` or ``"normal"``, and ``"comment": "italic"`` or ``"normal"``.

``fonts``
   Fonts the theme uses while **Settings → Font** is **Default**, as CSS ``font-family`` lists:
   ``ui`` for the window (menus, the side bar, dialogs) and ``code`` for the editor, the terminal,
   and Output. List fallbacks, since not every computer has every font, and end with
   ``sans-serif`` or ``monospace``. A font Settings picks wins over the theme's.

   .. code-block:: json

      "fonts": { "ui": "Tahoma, Verdana, sans-serif", "code": "\"Courier New\", monospace" }

``editor``
   Any of the editor's own colors, by `Monaco's names
   <https://code.visualstudio.com/api/references/theme-color#editor-colors>`_, as ``#rgb``,
   ``#rrggbb``, or ``#rrggbbaa``. TIde works out the editor's colors from ``colors`` and ``syntax``;
   these win over that, for what they set.

   .. code-block:: json

      "editor": {
        "editor.selectionBackground": "#a6caf0",
        "editor.lineHighlightBackground": "#00000000",
        "editorCursor.foreground": "#000000"
      }

``css``
   A ``.css`` file in your extension's folder, up to 512 KB. TIde adds it after its own styles while
   the theme is in use, and takes it away when another theme is chosen, so it can restyle any part
   of the window: borders, shapes, spacing, fonts, scroll bars. Use TIde's tokens
   (``var(--paper)``, ``var(--key)``…) for colors, so the stylesheet and ``colors`` agree, and
   ``var(--ui)`` and ``var(--mono)`` for the fonts. TIde's own Retro theme is built this way:
   ``src/themes/retro.css`` in TIde's source shows what a stylesheet can change.

   .. code-block:: json

      "css": "sunset.css"

   TIde's class names aren't a fixed API: a later version can change them, so check your
   stylesheet with each new TIde.

A color that isn't ``#rrggbb`` or ``#rgb``, or a token TIde doesn't have, is left out. A theme TIde
can't add at all (no ``id``, a ``fonts`` entry that isn't a font list, or a ``css`` file it can't
read, say) is left out too, and the Extensions view says why. Check that text
reads on your ``paper``: aim for a contrast of 4.5:1 for text and code, and 3:1 for ``muted`` and
comments.

Add dynamic completions
-----------------------

Register a Monaco provider from ``activate`` when completion items depend on the current document.
The provider receives the model and cursor position and returns a ``suggestions`` array:

.. code-block:: javascript

   tide.languages.completions("tibasic", {
     triggerCharacters: ["@"],
     provideCompletionItems(model, position) {
       const word = model.getWordUntilPosition(position);
       const range = {
         startLineNumber: position.lineNumber,
         endLineNumber: position.lineNumber,
         startColumn: word.startColumn,
         endColumn: word.endColumn
       };
       return {
         suggestions: [{
           label: "projectName",
           detail: "Current project name",
           insertText: "${1:MyProject}",
           kind: tide.monaco.languages.CompletionItemKind.Variable,
           insertTextRules:
             tide.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
           range
         }]
       };
     }
   });

Providers follow Monaco's completion, hover, and signature-help interfaces. Register custom
providers with ``tide.languages.completions``, ``hover``, or ``signatureHelp``; TIde disposes them
when the extension is turned off or reloaded. Use ``triggerCharacters`` to request suggestions
after a character such as ``@`` or ``.``.

Add hover help and diagnostics
------------------------------

A hover provider returns Markdown for a word. A checker can use Monaco markers to underline a
problem and report it in the editor:

.. code-block:: javascript

   tide.languages.hover("foo", {
     provideHover(model, position) {
       const word = model.getWordAtPosition(position);
       if (word?.word !== "TODO") return null;
       return { contents: [{ value: "**TODO**: finish this section." }] };
     }
   });

   function checkLine(model, lineNumber) {
     const text = model.getLineContent(lineNumber);
     const column = text.indexOf("BAD");
     tide.languages.markers(model, column < 0 ? [] : [{
       startLineNumber: lineNumber,
       startColumn: column + 1,
       endLineNumber: lineNumber,
       endColumn: column + 4,
       message: "Replace BAD with a valid value.",
       severity: tide.monaco.MarkerSeverity.Error
     }]);
   }

Monaco marker columns start at 1. Clear an extension's markers with an empty array when the file
has no problems. TIde clears them when the extension stops.

Add JavaScript behavior
-----------------------

Set ``"main": "main.js"`` in the manifest when the extension needs code. ``main.js`` is an ES
module. Export ``activate(tide)``; TIde calls it when the extension starts. It can also export
``deactivate()`` for cleanup.

.. code-block:: javascript

   // @ts-check
   /** @param {Tide} tide */
   export function activate(tide) {
     // A command in the Run menu, on Ctrl+Alt+L (Cmd+Alt+L on a Mac).
     tide.commands.register("count-lines", "Count lines", () => {
       const count = tide.editor.text().split("\n").length;
       tide.message(`${count} lines`);
     }, { shortcut: "Ctrl+Alt+L" });

     // A status bar item with a count kept between runs.
     let saves = tide.storage.get("saves", 0);
     const item = tide.ui.status({ text: `Saves: ${saves}` });
     tide.on("save", () => {
       tide.storage.set("saves", ++saves);
       item.set({ text: `Saves: ${saves}` });
     });
   }

   export function deactivate() {}

The ``Tide`` type is available automatically. Keep ``// @ts-check`` and the JSDoc parameter type to
get editor completions and type checking while writing ``main.js``.

Beyond commands, an extension can add its own tabs, side bar views and status bar items, ask with
lists and text boxes, keep values between runs, write to the Output panel, open its own kinds of
file, and read the calculator's screen: see the :ref:`API <extension-api>` and
:ref:`build-a-tool`.

.. _extension-api:

Extension API
-------------

Everything that registers or adds something (``commands.register``, ``on``, the ``languages``
providers, ``files.opener``, and the ``ui`` views, tabs and status items) returns a disposable:
call its ``dispose()`` to undo it early. TIde disposes them all, and closes the extension's tabs,
when the extension stops.

About the extension
   * ``tide.version`` is the running TIde version, such as ``2.3.0``, or ``dev`` in the browser
     build and in development builds.
   * ``tide.extension`` is ``{id, dir, manifest}``: its id, its folder (``tide:<id>`` for an extension
     running from TIde itself in the browser), and its parsed ``extension.json``.
   * ``tide.monaco`` is Monaco itself, for anything the rest of the API doesn't cover.
   * ``tide.subscriptions.push(disposable, ...)`` tracks registrations you make through
     ``tide.monaco`` directly, so TIde disposes them too.

Commands
   ``tide.commands.register(id, label, run, options?)`` adds a command to the **Run** menu in the
   menu bar and to the editor's right-click menu. TIde prefixes ``id`` with the extension's id, so
   two extensions can use the same one. If ``run`` throws or its promise rejects, the status bar
   shows "<label> failed" with the error. ``options`` can have:

   * ``shortcut``: a key that runs the command, such as ``"Ctrl+Alt+L"``, ``"Alt+Shift+P"`` or
     ``"F6"``, shown beside it in the menus too. Write ``Ctrl``: on macOS it's :kbd:`Cmd`, as for
     TIde's own shortcuts. A shortcut needs :kbd:`Ctrl` or :kbd:`Alt`, or must be a function key, so
     typing never runs a command. TIde's own shortcuts (:kbd:`Ctrl+S`, :kbd:`Ctrl+E`, :kbd:`F5`, the
     clipboard and the rest) stay TIde's; a command can still use one as its menu hint. The key
     works only while the command's ``when`` applies, and not while a dialog is open.
   * ``when``: show the command only in the projects it's for. ``{ project: true }`` shows it while
     a folder is open; ``{ calculator: ["nspire"] }`` in a project for those calculators (``ce``,
     ``plus`` or ``nspire``); and ``{ language: ["c", "cpp"] }`` in one in those languages, by their
     ``tide.json`` names (``tibasic``, ``c``, ``cpp``, ``ez80``, ``z80``, ``tipython``, ``py2ez80``,
     ``lua``). A project whose ``tide.json`` doesn't name its language counts for every language. A
     command with ``when`` doesn't show with no folder open; one without it always shows.

   ``tide.commands.execute(id)`` runs a command and resolves to what it returns: one of yours by its
   own id, another extension's by its full id (``<extension id>.<id>``), or one of the editor's
   actions, such as ``editor.action.formatDocument``, ``editor.action.commentLine`` or
   ``actions.find``. ``tide.commands.list()`` returns every extension command's ``{id, label,
   shortcut, extension}``.

Events
   ``tide.on(event, callback)`` calls ``callback(detail)`` when something happens:

   * ``open``, ``save`` and ``close``: ``{name, path, language}`` when a file or program opens in a
     tab, is saved, or its tab closes. ``path`` is ``null`` for calculator programs and
     browser-stored files; ``language`` is the editor's language ID.
   * ``change``: the same ``{name, path, language}`` when a file's text changes, once typing pauses
     (300 ms), so a checker or a preview can keep up without running on every key.
   * ``run``: ``{programs, launch}`` after programs run in TIde's emulator: the names of the
     programs sent, and the one launched.
   * ``project``: ``{root, name}`` when a folder opens. In a workspace of several folders it fires
     again whenever another folder becomes the active one, and ``{root: null, name: null}`` when
     the folder is closed.
   * ``settings``: the settings in use, after they change.

   A handler that throws doesn't stop the others. Keep handlers quick, and do slow work
   asynchronously so the editor stays responsive.

The editor
   ``tide.editor.file()`` returns the open tab's ``{name, path, language}``, or ``null`` when no
   file or program is open. ``text()`` and ``setText(text)`` read and replace its whole contents;
   ``selection()`` returns the selected text; ``insert(text)`` replaces the selection or inserts at
   the cursor. Edits go through the editor, so :kbd:`Ctrl+Z` undoes them.

   ``tide.editor.instance()`` is the code editor itself, Monaco's ``IStandaloneCodeEditor``, for
   what the calls above don't do: the cursor and selections (``getPosition()``,
   ``setSelection()``), decorations and inline highlights (``createDecorationsCollection()``),
   scrolling to a line (``revealLineInCenter()``), and the model (``getModel()``). Register what
   it returns with ``tide.subscriptions.push`` when it's a disposable.

Languages
   * ``tide.languages.completions(language, provider)``, ``hover(language, provider)``, and
     ``signatureHelp(language, provider)`` register Monaco providers for an editor language ID.
   * ``builtIn(language)`` turns on TIde's own IntelliSense for a language: ``tibasic``, ``c``,
     ``ez80``, ``python`` (py2ez80), or ``tipython``. It brings completions, hover help, signature
     help, checks, quick fixes, and the outline, as each language has them. The Extensions view
     lists it as "IntelliSense for …".
   * ``markers(model, markers)`` shows problems in a file: squiggles, and the count in the status
     bar. Each call replaces this extension's markers on that model.

The project
   * ``tide.project()`` returns the open folder's ``{root, name, calculator, language?}``, or
     ``null``. In a workspace it's the active folder: the one builds, Source Control, and
     ``tide.json`` follow. ``calculator`` is ``tide.json``'s, or the calculator chosen in the status
     bar; ``language`` is there only when ``tide.json`` names it.
   * ``tide.run(command, directory?)`` runs a command line in ``directory`` (by default the open
     folder), as ``tide.json``'s ``build`` would, with the toolchain folders from Settings on
     ``PATH``. Its output streams to the Output tab, and it resolves to ``{ok, output}``. It
     rejects when there's no folder open and no ``directory``. Commands run only in the desktop
     app.
   * ``tide.settings()`` returns the settings in use: yours, with the project's ``tide.json``
     ``editor`` values over them.
   * ``tide.message(text)`` shows a message in the status bar.

Files
   * ``tide.files.read(path)`` reads a text file. A relative path is from the extension's folder,
     for files it bundles.
   * ``readBinary(path)``, ``write(path, text)``, ``writeBinary(path, bytes)``, ``list(path?)``,
     ``exists(path)``, and ``open(path)`` (which opens a file in a tab) take paths relative to the
     open folder, or absolute paths. With no folder open, relative paths are from the extension's
     folder. ``writeBinary`` takes a ``Uint8Array``, an ``ArrayBuffer`` or an array of bytes.
     ``list`` returns a folder's ``[{name, path, isDir}]`` (the open folder's, with no path).
   * ``resolve(path)`` returns the full path a relative path stands for.
   * ``opener(endings, open)`` makes the extension open files ending in ``endings``, such as
     ``[".spr", ".tmap"]``, instead of TIde opening them as text: ``open({name, path})`` runs
     whenever one is opened, from the Explorer, ``tide.files.open`` or anywhere else. Open a
     ``tide.ui.tab`` for it there. One ending belongs to one extension; a second one asking for it
     gets an error.

Storage
   ``tide.storage`` keeps values between runs, for this extension alone: ``get(key, fallback?)``,
   ``set(key, value)``, ``delete(key)`` and ``keys()``. A value is anything JSON can hold; it's a
   copy, so change it and ``set`` it again to keep the change. Storage is per computer (and per
   browser, in the web version), and isn't meant for large data: keep files in the project with
   ``tide.files`` instead.

Output
   ``tide.output.channel(name?)`` returns a section of the Output panel headed with the
   extension's name (and ``name``): ``append(text)``, ``appendLine(text)``, ``error(text)`` (a line
   in red) and ``show()``, which opens the Output panel. The section starts with its first line.

Tabs, views and windows
   ``tide.ui`` puts the extension's own interface in TIde. Its elements are plain HTML: fill them
   with any elements, and style them with TIde's color tokens (``var(--ink)``, ``var(--paper)``,
   ``var(--key)``…) and fonts (``var(--ui)``, ``var(--mono)``) so they follow the theme.

   * ``tab({id, title, hint?, render?, onClose?})`` opens a tab of the extension's own next to the
     open files, or brings it to the front if it's open, and returns ``{el, open, show(),
     close(), setTitle(title, hint?)}``. ``render(el)`` fills it when it opens; the tab keeps its
     element (and what you put in it) until it's closed. ``onClose`` runs when it closes. Use a tab
     for an editor or a tool: a sprite editor, a memory viewer, a preview.
   * ``sideView({id, title, icon, render?})`` adds a view to the side bar, with a button on the
     activity bar above Settings, and returns ``{el, show(), setBadge(text), dispose()}``. ``icon``
     is an ``<svg>`` drawn with strokes in ``currentColor`` on a 24 by 24 grid, like TIde's own
     icons, or a letter or two. ``setBadge`` shows a count or a short word on the button;
     ``null`` takes it away.
   * ``status({text, title?, onClick?})`` adds an item to the status bar (a button, with
     ``onClick``) and returns ``{el, set({text?, title?}), dispose()}``.
   * ``pick(items, {title?, placeholder?})`` shows a list to choose from, with a filter box, and
     resolves with the chosen item's ``value``, or ``undefined`` when it's closed. An item is a
     string or ``{label, detail?, value?}``.
   * ``input({title?, prompt?, value?, placeholder?, validate?})`` asks for a line of text.
     ``validate(value)`` returns why a value won't do, shown under the box, or nothing. It
     resolves with the text, or ``undefined``.
   * ``confirm(text, {title?, ok?, cancel?, danger?})`` asks OK or Cancel and resolves ``true`` or
     ``false``. ``danger`` makes OK red, for something that can't be undone.
   * ``notify(text, {actions?, timeout?})`` shows a notice at the bottom right with buttons named
     in ``actions``, and resolves with the button pressed, or ``undefined`` when it's closed. With
     no buttons it goes after 6 seconds; ``timeout`` (in milliseconds) sets when.

The calculator
   * ``tide.calculator.show()`` opens the calculator panel.
   * ``family()`` starts the calculator if needed and resolves to ``ce``, ``plus``, ``nspire``,
     ``other``, or ``null`` when no calculator is set up.
   * ``macro(name, argument?)`` runs a calculator macro, as ``tide.json``'s steps do:
     ``key.press``, ``key.type``, ``program.run``, ``program.open``, ``app.open``, or ``wait``. For
     example, ``macro("program.run", "HELLO")``.
   * ``send(files)`` sends ``[{name, bytes}]`` (``bytes`` a ``Uint8Array``) to the calculator, such
     as a built ``.8xp`` or ``.tns``.
   * ``screen()`` returns the emulated calculator's screen as it is now: ``{width, height,
     pixels}``, with ``pixels`` RGBA bytes ready for an ``ImageData``. It's ``null`` when no
     emulator is running (a real calculator over a cable has none) or its screen is off.

Here is a command that opens a project file and handles the case where no project is open:

.. code-block:: javascript

   tide.commands.register("open-notes", "Open project notes", async () => {
     if (!tide.project()) {
       tide.message("Open a project first.");
       return;
     }
     await tide.files.open("notes.md");
   });

An extension can turn on TIde's existing IntelliSense for a supported language instead of
registering a second provider for the same feature:

.. code-block:: javascript

   tide.languages.builtIn("c");

This one picks a built program and sends it to the calculator:

.. code-block:: javascript

   tide.commands.register("send-program", "Send a built program…", async () => {
     const built = (await tide.files.list("bin")).filter(f => f.name.endsWith(".8xp"));
     const file = await tide.ui.pick(
       built.map(f => ({ label: f.name, detail: f.path, value: f })),
       { title: "Send which program?" },
     );
     if (!file) return;
     await tide.calculator.send([{ name: file.name, bytes: await tide.files.readBinary(file.path) }]);
     tide.ui.notify(`Sent ${file.name}.`);
   }, { shortcut: "Ctrl+Alt+S", when: { project: true } });

Registrations are removed when an extension is disabled or reloaded. Extensions with ``main.js`` run
inside TIde and can access the APIs above. Only install code from sources you trust.

Each TIde window (**File → New window**) runs its own copy of every extension, so module-level state
in ``main.js`` isn't shared between windows (``tide.storage`` is, as each window reads it when it
needs it). Saving an extension's files reloads it in the window you saved from; other windows pick up
the change when they're opened again.

.. _build-a-tool:

Build a tool
------------

A tool is an extension with an interface of its own: a side bar view to start from, a tab to work in,
and files it opens itself. This one is a small viewer for a made-up sprite format, ``.spr`` files of
``width height`` on the first line and a row of ``0``\ s and ``1``\ s for each line after it, with a
side bar list of the project's sprites.

.. code-block:: javascript

   // @ts-check
   /** @param {Tide} tide */
   export function activate(tide) {
     /** Draws a sprite file in a tab of its own. */
     async function openSprite(file) {
       const [size, ...rows] = (await tide.files.read(file.path)).trim().split(/\r?\n/);
       const [w, h] = size.split(" ").map(Number);
       tide.ui.tab({
         id: file.path,
         title: file.name,
         hint: file.path,
         render: el => {
           const canvas = document.createElement("canvas");
           canvas.width = w;
           canvas.height = h;
           canvas.style.cssText = `width:${w * 12}px; image-rendering:pixelated; margin:16px; background:var(--paper)`;
           const ctx = canvas.getContext("2d");
           rows.forEach((row, y) => [...row].forEach((bit, x) => {
             if (bit === "1") ctx.fillRect(x, y, 1, 1);
           }));
           el.append(canvas);
         },
       });
     }

     // .spr files open in the viewer, from the Explorer or anywhere else.
     tide.files.opener([".spr"], openSprite);

     // A side bar view listing the project's sprites.
     const view = tide.ui.sideView({
       id: "sprites",
       title: "Sprites",
       icon: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/><path d="M8 8h3v3H8zM13 13h3v3h-3z"/></svg>',
     });
     async function list() {
       const found = tide.project() ? (await tide.files.list()).filter(f => f.name.endsWith(".spr")) : [];
       view.el.replaceChildren(...found.map(f => {
         const b = document.createElement("button");
         b.textContent = f.name;
         b.style.cssText = "display:block; width:100%; text-align:left; padding:4px 14px; background:none; border:0; color:var(--ink); font:inherit; cursor:pointer";
         b.onclick = () => openSprite(f);
         return b;
       }));
       view.setBadge(found.length || null);
     }
     tide.on("project", list);
     tide.on("save", list);
     void list();
   }

Things to keep in mind when building a tool:

* Build the interface from elements in the tab's or view's ``el``; TIde's styles apply to buttons,
  inputs and selects there as everywhere, and the theme's tokens keep it matching.
* Save what the user makes with ``tide.files.write`` or ``writeBinary``, and what the tool itself
  should remember (a zoom level, the last palette) with ``tide.storage``.
* TIde closes an extension's tabs when it's turned off or reloaded, and ``onClose`` runs for each:
  save what matters before then.

Test and package
----------------

Try the extension in the desktop app. Use the Extensions view to enable or disable it, inspect its
contributions and errors, reload it, or uninstall it. Saving extension files reloads them, so iterate
by editing the manifest or JavaScript and trying the change again. Use this check before exporting:

* Does the extension activate with no error in the Extensions view?
* Do snippets, completions, and hovers appear for the intended language ID?
* Do commands work with and without an open project or file, as applicable, and does ``when`` show
  them only in the projects they're for? Do their shortcuts work, on Windows and on a Mac?
* With themes, does each one appear in **Settings → Theme**, and does text read well on it?
* Do its tabs, side bar views and status items look right in a dark and a light theme?
* Does disabling or reloading the extension remove its providers, commands, views and tabs?
* Does the exported package include every file the extension reads?

Troubleshoot common issues
--------------------------

* **The extension is missing:** check that it is enabled in the desktop Extensions view and that
  the folder contains a valid ``extension.json``.
* **A contribution does not appear:** compare its ``language`` value with the editor's language ID.
  Use :kbd:`Ctrl+Space` to open suggestions and verify the prefix or completion label.
* **JavaScript does not start:** confirm the manifest's ``main`` path is relative to the extension
  folder and that the module exports ``activate(tide)``. Read the error shown in the Extensions
  view.
* **The API has no type help:** add ``// @ts-check`` and ``/** @param {Tide} tide */`` above the
  activation function.
* **The package will not install:** put ``extension.json`` at the zip root (or in one top-level
  folder), keep the package below 32 MB unpacked, and use the same stable ``id`` for updates.

When it is ready, select **Export as .TIdeex…** for the installed extension. A ``.TIdeex`` is a zip
containing ``extension.json`` at its root and the files the extension uses, such as ``main.js``.
Regular zip archives are accepted too; a single top-level extension folder is stripped. TIde rejects
unsafe paths and packages larger than 32 MB unpacked.

Install a package by opening it, dropping it on TIde, or choosing
**More → Install from .TIdeex…**.
TIde displays the extension details and whether it runs code before installation. A package with the
same ``id`` replaces the installed extension, so users can install future versions as updates.

User-installed extensions are supported in the desktop app, and in the Android app with its native toolchain on. The browser
build and the iPhone app have no writable extensions folder.

To publish it for everyone, see :doc:`publishing`.

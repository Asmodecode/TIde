Publishing an extension
=======================

Anyone can publish an extension for everyone using TIde. A person reads each upload before it is
listed.

Get it ready
------------

Give ``extension.json`` all of these (see :doc:`extensions` for the rest):

.. code-block:: json

   {
     "name": "My Theme",
     "id": "yourname.my-theme",
     "version": "1.0.0",
     "author": "Your Name",
     "description": "One or two sentences about what it adds."
   }

* ``id``: 3 to 64 lower case letters, digits, ``-`` and ``.``. It never changes. Ids starting with
  ``tide.`` and the author name ``TIde`` are TIde's own.
* ``version``: three numbers.
* ``name`` and ``author`` are at most 50 characters, ``description`` 300.
* An ``icon.png`` beside it, square (128 × 128 is a good size) and up to 64 KB, is its icon.
* ``"platforms"`` limits where it runs, from ``"web"``, ``"desktop"``, ``"android"`` and ``"ios"``:
  ``["web"]`` is the web version only. It runs everywhere when left out.

A package is at most 2 MB. **Everything in the folder becomes public**, so check it for keys, passwords
and personal files.

A GitHub token
--------------

Publishing needs to know who you are. Make a `fine-grained token
<https://github.com/settings/personal-access-tokens/new>`_ and give it **no permissions**. It only shows
your username, and isn't stored. The first person to upload an ``id`` owns it.

Send it
-------

In the desktop app, open **Extensions**, choose the gear beside your extension, **Publish…**, and paste
the token. From a terminal, in TIde's repository (Node 24 or later):

.. code-block:: sh

   export TIDE_REGISTRY=https://tide-extensions.xsamuraicoder.workers.dev
   export TIDE_TOKEN=github_pat_...
   node server/cli.mjs publish path/to/your/extension

It then waits for approval. Once approved it is in TIde's Extensions view and on the `extensions page
<https://xsamuraicoder.github.io/TIde/extensions/>`_.

Updating
--------

Publish again with a higher ``version``. TIde offers the update to people who have it.

Rules
-----

An extension does what its description says. It doesn't collect or send people's files or information
without saying so, and has no hidden or unreadable code. An extension with a ``main.js`` runs with
TIde's access to files, and its code is read before it is approved. Any extension can be removed.

With cli.mjs
------------

**More → New extension** puts a ``cli.mjs`` beside your extension. With Node 18 or newer, from its folder:

.. code-block:: sh

   node cli.mjs pack       # makes the .TIdeex
   node cli.mjs publish    # sends it to the registry

It asks for anything ``extension.json`` is missing, such as your author name, and for your GitHub token (or
takes it from ``TIDE_TOKEN``). A tick beside an author means the registry's admins vouch for the publisher's
account.

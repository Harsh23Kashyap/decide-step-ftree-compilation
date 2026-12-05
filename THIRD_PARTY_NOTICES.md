# Third-party notices

## unslop

The site's design review used the signs list from unslop by Damir Sokolovsky (https://x.com/heydamir, https://heydamir.design/unslop), commit 620163e, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). No unslop text or code is copied into the site; the review in website/UNSLOP_REVIEW.md follows its checklist.

## Build tools

The site is built with Vite and TypeScript (both MIT licensed), installed as development dependencies in website/package.json. They are not shipped in website/dist.

## Python packages

The environment in `environment/` installs pgmpy 1.0.0 (MIT), numpy 2.2.6 (BSD-3-Clause), networkx 3.4.2 (BSD-3-Clause), jpype1 1.6.0 (Apache-2.0), pytest 8.3.5 (MIT) and pyparsing 3.2.3 (MIT) from PyPI. None of their code is copied into this repository.

## Paper code

The authors' bnc2d (https://github.com/victorzhangyf/bnc2d, commit e10f10f) has no license file. It is used only in private/ and none of it is copied into public files.

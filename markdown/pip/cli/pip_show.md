<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_show.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip show

## 사용법

Unix/macOSWindows

```python
python -m pip show [options] <package> ...
```

```python
py -m pip show [options] <package> ...
```

## 설명

하나 이상의 설치된 패키지에 대한 정보를 표시합니다.

출력은 RFC를 준수하는 메일 헤더 형식입니다.

## 옵션

**-f, --files**
  각 패키지에 설치된 파일의 전체 목록을 표시합니다.

  (환경 변수: `PIP_FILES`)

## 예시

1. 패키지에 대한 정보를 표시합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip show sphinx
   Name: Sphinx
   Version: 1.4.5
   Summary: Python documentation generator
   Home-page: http://sphinx-doc.org/
   Author: Georg Brandl
   Author-email: georg@python.org
   License: BSD
   Location: /my/env/lib/python2.7/site-packages
   Requires: docutils, snowballstemmer, alabaster, Pygments, imagesize, Jinja2, babel, six
   ```

   ```console
   C:\> py -m pip show sphinx
   Name: Sphinx
   Version: 1.4.5
   Summary: Python documentation generator
   Home-page: http://sphinx-doc.org/
   Author: Georg Brandl
   Author-email: georg@python.org
   License: BSD
   Location: /my/env/lib/python2.7/site-packages
   Requires: docutils, snowballstemmer, alabaster, Pygments, imagesize, Jinja2, babel, six
   ```
2. 패키지에 대한 모든 정보를 표시합니다

   Unix/macOSWindows

   ```console
   $ python -m pip show --verbose sphinx
   Name: Sphinx
   Version: 1.4.5
   Summary: Python documentation generator
   Home-page: http://sphinx-doc.org/
   Author: Georg Brandl
   Author-email: georg@python.org
   License: BSD
   Location: /my/env/lib/python2.7/site-packages
   Requires: docutils, snowballstemmer, alabaster, Pygments, imagesize, Jinja2, babel, six
   Metadata-Version: 2.0
   Installer:
   Classifiers:
      Development Status :: 5 - Production/Stable
      Environment :: Console
      Environment :: Web Environment
      Intended Audience :: Developers
      Intended Audience :: Education
      License :: OSI Approved :: BSD License
      Operating System :: OS Independent
      Programming Language :: Python
      Programming Language :: Python :: 2
      Programming Language :: Python :: 3
      Framework :: Sphinx
      Framework :: Sphinx :: Extension
      Framework :: Sphinx :: Theme
      Topic :: Documentation
      Topic :: Documentation :: Sphinx
      Topic :: Text Processing
      Topic :: Utilities
   Entry-points:
      [console_scripts]
      sphinx-apidoc = sphinx.apidoc:main
      sphinx-autogen = sphinx.ext.autosummary.generate:main
      sphinx-build = sphinx:main
      sphinx-quickstart = sphinx.quickstart:main
      [distutils.commands]
      build_sphinx = sphinx.setup_command:BuildDoc
   ```

   ```console
   C:\> py -m pip show --verbose sphinx
   Name: Sphinx
   Version: 1.4.5
   Summary: Python documentation generator
   Home-page: http://sphinx-doc.org/
   Author: Georg Brandl
   Author-email: georg@python.org
   License: BSD
   Location: /my/env/lib/python2.7/site-packages
   Requires: docutils, snowballstemmer, alabaster, Pygments, imagesize, Jinja2, babel, six
   Metadata-Version: 2.0
   Installer:
   Classifiers:
      Development Status :: 5 - Production/Stable
      Environment :: Console
      Environment :: Web Environment
      Intended Audience :: Developers
      Intended Audience :: Education
      License :: OSI Approved :: BSD License
      Operating System :: OS Independent
      Programming Language :: Python
      Programming Language :: Python :: 2
      Programming Language :: Python :: 3
      Framework :: Sphinx
      Framework :: Sphinx :: Extension
      Framework :: Sphinx :: Theme
      Topic :: Documentation
      Topic :: Documentation :: Sphinx
      Topic :: Text Processing
      Topic :: Utilities
   Entry-points:
      [console_scripts]
      sphinx-apidoc = sphinx.apidoc:main
      sphinx-autogen = sphinx.ext.autosummary.generate:main
      sphinx-build = sphinx:main
      sphinx-quickstart = sphinx.quickstart:main
      [distutils.commands]
      build_sphinx = sphinx.setup_command:BuildDoc
   ```

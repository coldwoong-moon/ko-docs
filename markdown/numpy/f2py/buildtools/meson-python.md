<!-- 원문: https://numpy.org/doc/stable/f2py/buildtools/meson-python.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# `meson-python`으로 F2PY 확장 배포하기

[meson을 통한 사용](meson.md#f2py-meson) 페이지에서는 `meson` 명령을 직접 사용해 F2PY 확장을 빌드하는 방법을 다룹니다. 이 페이지에서는 [meson-python](https://meson-python.readthedocs.io/) 을 PEP 517 빌드 백엔드로 사용해 그러한 확장을 설치 가능한 Python 배포판(sdist와 wheel)으로 패키징하는 방법을 보여 줍니다.

이는 F2PY로 래핑한 Fortran 코드를 PyPI의 Python 패키지로 배포하거나 로컬 `pip install` 워크플로에서 사용할 때 권장하는 방식입니다.

참고

`meson-python`은 NumPy와 SciPy 생태계에서 컴파일된 확장을 빌드하고 배포하는 표준 방식으로서 `setuptools` / `numpy.distutils`를 대체했습니다. 배경은 [numpy.distutils의 상태와 마이그레이션 조언](../../reference/distutils_status_migration.md#distutils-status-migration)을 참고하세요.

## 사전 준비

다음이 필요합니다.

- C 컴파일러
- 패키지에서 Fortran 코드를 사용하는 경우 Fortran 컴파일러(`gfortran`, `ifort`, `ifx`, `flang-new` 등)
- Python >= 3.10
- `meson`, `meson-python`, `numpy`(`build-system.requires`에 나열하면 빌드 중에 자동으로 설치됩니다)

## 최소 예제

아래 프로젝트는 Fortran `fib` 서브루틴을 `fib_wrapper`라는 임포트 가능한 Python 패키지로 래핑합니다.

프로젝트 레이아웃:

```python
fib_wrapper/           # project root
├── fib.f90            # Fortran source
├── fib_wrapper/       # Python package directory
│   └── __init__.py
├── meson.build
└── pyproject.toml
```

### Fortran 소스

다음을 `fib.f90`으로 저장하세요.

```fortran
subroutine fib(a, n)
  use iso_c_binding
  integer(c_int), intent(in) :: n
  integer(c_int), intent(out) :: a(n)
  integer :: i
  do i = 1, n
     if (i == 1) then
        a(i) = 0
     else if (i == 2) then
        a(i) = 1
     else
        a(i) = a(i - 1) + a(i - 2)
     end if
  end do
end subroutine fib
```

### `pyproject.toml`

```toml
[build-system]
# numpy>=2.0 is required for dependency('numpy') support in meson.build
requires = ["meson-python>=0.15.0", "numpy>=2.0"]
build-backend = "mesonpy"

[project]
name = "fib_wrapper"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = ["numpy"]
```

여기서 중요한 항목은 두 가지입니다.

- `build-backend = "mesonpy"`는 빌드 프런트엔드가 `meson-python`을 사용하도록 합니다.
- `requires`는 빌드 시점의 의존성을 나열합니다. `f2py`, NumPy 헤더, Meson의 `dependency('numpy')` 지원을 컴파일 중에 사용할 수 있으려면 `numpy >= 2.0`이 필요합니다.

### `meson.build`

```python
project('fib_wrapper', 'c',
  version : '0.1.0',
  meson_version: '>=1.1.0',
  default_options : ['warning_level=2'],
)

add_languages('fortran', native: false)

py = import('python').find_installation(pure: false)

# NumPy >=2.0 provides include dirs via dependency()
np_dep = dependency('numpy')

incdir_f2py = run_command(py,
  ['-c', 'import numpy.f2py; print(numpy.f2py.get_include())'],
  check : true
).stdout().strip()

# f2py include dir (for fortranobject.h) is not in dependency('numpy'),
# so add it separately
f2py_dep = declare_dependency(
  include_directories : incdir_f2py,
)

# Generate the f2py wrappers
fib_source = custom_target('fibmodule.c',
  input : ['fib.f90'],
  output : ['fibmodule.c', 'fib-f2pywrappers.f'],
  command : [py, '-m', 'numpy.f2py', '@INPUT@', '-m', 'fib', '--lower']
)

py.extension_module('fib',
  ['fib.f90', fib_source, incdir_f2py / 'fortranobject.c'],
  dependencies : [np_dep, f2py_dep],
  subdir: 'fib_wrapper',
  install : true,
)

# Install the Python package files
py.install_sources(
  'fib_wrapper/__init__.py',
  subdir: 'fib_wrapper',
)
```

참고

이 파일은 다른 예제와의 충돌을 피하기 위해 문서 소스 트리에 `meson_mesonpy.build`로 저장되어 있습니다. 여러분의 프로젝트에서는 이름을 `meson.build`로 지정하세요.

`meson.build` 파일은 네 가지 일을 합니다.

1. `dependency('numpy')`를 사용해 NumPy 헤더를 찾고, `declare_dependency`로 (`fortranobject.h`를 위한) F2PY 인클루드 디렉터리를 추가합니다.
2. `custom_target`을 통해 `f2py`를 실행하여 C 래퍼 소스를 생성합니다.
3. `py.extension_module`을 사용해 생성된 C 코드를 Fortran 소스와 함께 Python 확장 모듈로 컴파일합니다.
4. 결과물이 올바른 Python 패키지가 되도록 `__init__.py`를 패키지 디렉터리에 설치합니다.

컴파일된 `fib` 공유 라이브러리가 `fib_wrapper/` 패키지 디렉터리 안에서 `__init__.py` 옆에 설치되도록 하려면 확장 모듈에 `subdir: 'fib_wrapper'` 인수가 필요합니다. 이것이 없으면 확장이 최상위 수준에 설치되어 `import fib_wrapper`가 `fib` 확장을 찾지 못합니다. 설치된 결과의 레이아웃은 다음과 같습니다:

```python
site-packages/
└── fib_wrapper/
    ├── __init__.py        # from .fib import fib
    └── fib.cpython-*.so   # compiled extension module
```

### `__init__.py`

최소한의 `__init__.py`는 래핑된 함수를 다시 내보냅니다.

```python
from .fib import fib
```

## 빌드와 설치

### 편집 가능 설치(개발용)

```bash
pip install --no-build-isolation --editable .
```

`--no-build-isolation`은 현재 환경을 재사용하므로 반복 작업을 할 때 유용합니다. 이를 사용하려면 `meson-python`, `meson`, `ninja`, `numpy`가 이미 설치되어 있어야 합니다.

### wheel 빌드하기

```bash
# If you don't yet have `pypa/build` installed: `pip install build`
python -m build --wheel
```

`dist/`에 만들어진 `.whl` 파일은 PyPI에 업로드하거나, 다른 곳에서 `pip install dist/fib_wrapper-0.1.0-*.whl`로 설치할 수 있습니다.

### 설치 확인하기

```python
>>> from fib_wrapper import fib
>>> fib(10)
array([ 0,  1,  1,  2,  3,  5,  8, 13, 21, 34], dtype=int32)
```

## Fortran 컴파일러 사용자 지정

`meson-python`은 컴파일러 선택을 `meson`에 위임합니다. 기본적으로 `meson`은 PATH에서 처음 찾은 Fortran 컴파일러를 선택합니다. Fortran 컴파일러 선택을 더 세밀하게 제어하려면 빌드하기 전에 `FC` 환경 변수를 설정하세요.

```bash
FC=ifx python -m build --wheel
```

더 세밀하게 제어하려면 [Meson 네이티브 파일](https://mesonbuild.com/Native-environments.html) 을 사용하세요.

```ini
; native.ini
[binaries]
fortran = 'ifx'
c = 'icx'
```

```bash
python -m build --wheel -Csetup-args="--native-file=native.ini"
```

## 의존성 추가하기(BLAS, LAPACK 등)

시스템 라이브러리와 링크하려면 `meson.build`에서 `dependency()`를 사용하세요.

```text
lapack_dep = dependency('lapack')

py.extension_module('mymod',
  [sources, generated, incdir_f2py / 'fortranobject.c'],
  dependencies : [np_dep, f2py_dep, lapack_dep],
  install : true,
)
```

`meson`은 `pkg-config`, CMake 또는 자체 감지 로직을 통해 의존성을 해석합니다. 자세한 내용은 [Meson 의존성 문서](https://mesonbuild.com/Dependencies.html) 를 참고하세요.

## `scikit-build-core` 워크플로와의 차이점

[scikit-build를 통한 사용](skbuild.md#f2py-skbuild)에 설명된 `scikit-build-core` 방식은 내부적으로 CMake를 사용합니다. `meson-python`은 다음을 제공합니다.

- `meson`의 네이티브 Fortran 컴파일러 지원(CMake 계층 없음).
- PEP 517을 통한 `pip` / `build`와의 직접 통합.
- NumPy와 SciPy 자체에서 사용하는 것과 같은 빌드 시스템.

## 더 읽을거리

- [meson-python 문서](https://meson-python.readthedocs.io/)
- [Meson 빌드 시스템](https://mesonbuild.com/)
- [SciPy의 meson 빌드 설정](https://github.com/scipy/scipy/blob/main/meson.build) (실제 F2PY 사용 사례)
- [meson을 통한 사용](meson.md#f2py-meson)(`meson-python` 없이 meson을 직접 사용하는 빌드)
- [scikit-build를 통한 사용](skbuild.md#f2py-skbuild)(`scikit-build-core` / CMake를 사용하는 대안)
- [1 meson으로 마이그레이션](distutils-to-meson.md#f2py-meson-distutils)(`distutils`에서 마이그레이션)

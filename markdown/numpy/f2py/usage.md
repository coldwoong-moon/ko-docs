<!-- 원문: https://numpy.org/doc/stable/f2py/usage.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY 사용하기

이 페이지에는 `f2py` 명령의 모든 명령줄 옵션에 대한 레퍼런스와 `numpy.f2py` 모듈의 내부 함수에 대한 레퍼런스가 있습니다.

## `f2py`를 명령줄 도구로 사용하기

명령줄 도구로 사용할 때 `f2py`에는 `-c`와 `-h` 스위치의 사용 여부로 구별되는 세 가지 주요 모드가 있습니다.

### 1. 시그니처 파일 생성

Fortran 소스를 스캔하여 시그니처 파일을 생성하려면 다음을 사용하세요

```sh
f2py -h <filename.pyf> <options> <fortran files>   \
  [[ only: <fortran functions>  : ]                \
    [ skip: <fortran functions>  : ]]...           \
  [<fortran files> ...]
```

참고

Fortran 소스 파일에는 많은 루틴이 들어 있을 수 있으며, 모든 루틴을 Python에서 사용할 수 있게 할 필요는 없는 경우가 많습니다. 그런 경우 래핑할 루틴을 (`only: .. :` 부분에) 지정하거나 F2PY가 무시할 루틴을 (`skip: .. :` 부분에) 지정하세요.

F2PY에는 “파일별” `skip` 또는 `only` 목록이라는 개념이 없으므로, 함수가 `only`에 나열되어 있으면 다른 어떤 파일에서도 그 밖의 함수를 가져오지 않습니다.

`<filename.pyf>`를 `stdout`으로 지정하면 시그니처가 파일 대신 표준 출력에 기록됩니다.

이 모드에서는 다른 옵션(아래 참고) 중 다음을 사용할 수 있습니다.

**`--overwrite-signature`**
  기존 시그니처 파일을 덮어씁니다.

### 2. 확장 모듈 구성

확장 모듈을 구성하려면 다음을 사용하세요

```sh
f2py -m <modulename> <options> <fortran files>   \
  [[ only: <fortran functions>  : ]              \
    [ skip: <fortran functions>  : ]]...          \
  [<fortran files> ...]
```

구성된 확장 모듈은 현재 디렉터리에 `<modulename>module.c`로 저장됩니다.

여기서 `<fortran files>`에는 시그니처 파일도 포함될 수 있습니다. 이 모드에서는 다른 옵션(아래 참고) 중 다음 옵션을 사용할 수 있습니다.

**`--debug-capi`**
  확장 모듈에 디버깅 훅을 추가합니다. 이 확장 모듈을 사용하면 변수의 값, 수행한 단계 등 래퍼에 대한 여러 진단 정보가 표준 출력에 기록됩니다.

**`-include'<includefile>'`**
  확장 모듈 소스에 CPP `#include` 문을 추가합니다. `<includefile>`은 다음 형식 중 하나로 지정해야 합니다

  ```cpp
  "filename.ext"
  <filename.ext>
  ```

  include 문은 래퍼 함수 바로 앞에 삽입됩니다. 이 기능을 사용하면 F2PY가 생성한 래퍼에서 (`<includefile>`에 정의된) 임의의 C 함수를 사용할 수 있습니다.

  참고

  이 옵션은 사용 중단되었습니다. 시그니처 파일에 C 코드 조각을 직접 지정하려면 `usercode` 문을 사용하세요.

**`--[no-]wrap-functions`**
  Fortran 함수에 대한 Fortran 서브루틴 래퍼를 만듭니다. `--wrap-functions`는 이식성과 컴파일러 독립성을 최대한 보장하므로 기본값입니다.

**`--[no-]freethreading-compatible`**
  GIL이 필요하거나 필요하지 않다고 선언하는 모듈을 만듭니다. 하위 호환성을 위해 기본값은 `--no-freethreading-compatible`입니다. `f2py`는 포트란 코드의 스레드 안전성 문제를 분석하지 않으므로, `--freethreading-compatible`을 전달하기 전에 래핑하는 포트란 코드에 스레드 안전성 문제가 없는지 살펴보세요.

**`--include-paths "<path1>:<path2>..."`**
  주어진 디렉터리에서 인클루드 파일을 검색합니다.

  참고

  경로는 운영 체제의 올바른 구분자인 [`pathsep`](../../python/library/os.md#os.pathsep "(in Python v3.15)")으로 구분해야 합니다. 즉 Linux / MacOS에서는 `:`, Windows에서는 `;`입니다. `CMake`에서는 `$<SEMICOLON>`을 사용하는 것에 해당합니다.

### 3. 모듈 빌드

확장 모듈을 빌드하려면 다음을 사용하세요

```sh
f2py -c <options> <fortran files>       \
  [[ only: <fortran functions>  : ]     \
    [ skip: <fortran functions>  : ]]... \
  [ <fortran/c source files> ] [ <.o, .a, .so files> ]
```

`<fortran files>`에 시그니처 파일이 포함되어 있으면 확장 모듈의 소스를 구성하고, 모든 Fortran 및 C 소스를 컴파일한 다음, 마지막으로 모든 오브젝트 파일과 라이브러리 파일을 확장 모듈 `<modulename>.so`로 링크하여 현재 디렉터리에 저장합니다.

`<fortran files>`에 시그니처 파일이 포함되어 있지 않으면, 모든 Fortran 소스 코드에서 루틴 시그니처를 스캔하여 확장 모듈을 구성한 다음 확장 모듈을 빌드합니다.

경고

`distutils`는 제거되었습니다. `meson`과 상호작용하려면 대신 환경 변수나 네이티브 파일을 사용하세요. 자세한 내용은 meson의 [FAQ](https://mesonbuild.com/howtox.html) 를 참고하세요.

다른 옵션(아래 참고)과 앞의 모드에서 설명한 옵션 중 다음을 사용할 수 있습니다.

참고

버전 2.5.0에서 변경: `distutils` 백엔드는 제거되었습니다.

일반적인 빌드 플래그:

**`--backend <backend_type>`**
  레거시 옵션이며 `meson`만 지원합니다.

**`--f77flags=<string>`**
  F77 컴파일러 플래그를 지정합니다

**`--f90flags=<string>`**
  F90 컴파일러 플래그를 지정합니다

**`--debug`**
  디버깅 정보를 포함하여 컴파일합니다

**`-l<libname>`**
  링크할 때 라이브러리 `<libname>`을 사용합니다.

**`-D<macro>[=<defn=1>]`**
  매크로 `<macro>`를 `<defn>`으로 정의합니다.

**`-U<macro>`**
  매크로 `<macro>`를 정의합니다

**`-I<dir>`**
  인클루드 파일을 검색할 디렉터리 목록에 디렉터리 `<dir>`을 덧붙입니다.

**`-L<dir>`**
  `-l`을 위해 검색할 디렉터리 목록에 디렉터리 `<dir>`을 추가합니다.

**`--dep <dependency>`**
  모듈의 meson 의존성을 지정합니다. 의존성이 여러 개이면 여러 번 전달할 수 있습니다. 의존성은 추가 처리를 위해 리스트에 저장됩니다. 예: `--dep lapack --dep scalapack` 이렇게 하면 “lapack”과 “scalapack”을 의존성으로 인식하고 argv에서 제거하여, 의존성 리스트에 [“lapack”, “scalapack”]이 남습니다.

참고

`f2py -c` 옵션은 기존 `.pyf` 파일(과 소스/오브젝트/라이브러리 파일)에 적용하거나, `-m <modulename>` 옵션(과 소스/오브젝트/라이브러리 파일)을 지정해야 합니다. 다음 옵션 중 하나를 사용하세요.

```sh
f2py -c -m fib1 fib1.f
```

또는

```sh
f2py -m fib1 fib1.f -h fib1.pyf
f2py -c fib1.pyf fib1.f
```

자세한 내용은 Python 문서 [Building C and C++ Extensions](https://docs.python.org/3/extending/building.html) 를 참고하세요.

확장 모듈을 빌드할 때 gcc가 아닌 Fortran 컴파일러에서는 다음 매크로의 조합이 필요할 수 있습니다.

```sh
-DPREPEND_FORTRAN
-DNO_APPEND_FORTRAN
-DUPPERCASE_FORTRAN
```

F2PY가 생성한 인터페이스의 성능을 테스트하려면 `-DF2PY_REPORT_ATEXIT`를 사용하세요. 그러면 Python이 종료될 때 여러 시간 측정 결과의 보고서가 출력됩니다. 이 기능은 일부 플랫폼에서 동작하지 않을 수 있으며, 현재는 Linux만 지원합니다.

F2PY가 생성한 인터페이스가 배열 인수를 복사하는지 확인하려면 `-DF2PY_REPORT_ON_ARRAY_COPY=<int>`를 사용하세요. 배열 인수의 크기가 `<int>`보다 크면 복사에 관한 메시지가 `stderr`로 전송됩니다.

### 기타 옵션

**`-m <modulename>`**
  확장 모듈의 이름입니다. 기본값은 `untitled`입니다.

경고

시그니처 파일(`*.pyf`)을 사용하는 경우에는 이 옵션을 사용하지 마세요.

버전 1.26.3에서 변경: `pyf` 파일이 제공되면 `-m`을 무시합니다.

**`--[no-]lower`**
  `<fortran files>`의 문자를 소문자로 바꿉니다[바꾸지 않습니다]. 기본적으로 `-h` 스위치가 있으면 `--lower`, `-h` 스위치가 없으면 `--no-lower`로 가정합니다.

**`-include<header>`**
  C 래퍼에 추가 헤더를 기록합니다. 여러 번 전달할 수 있으며, 매번 #include <header>를 생성합니다. 작은따옴표로 감싸고 공백 없이 전달해야 한다는 점에 유의하세요. 예: `'-include<stdbool.h>'`

**`--build-dir <dirname>`**
  F2PY가 생성하는 모든 파일이 `<dirname>`에 만들어집니다. 기본값은 `tempfile.mkdtemp()`입니다.

**`--f2cmap <filename>`**
  주어진 파일에서 Fortran-C `KIND` 지정을 불러옵니다.

**`--quiet`**
  조용히 실행합니다.

**`--verbose`**
  더 자세한 출력과 함께 실행합니다.

**`--skip-empty-wrappers`**
  입력에 필요하지 않으면 래퍼 파일을 생성하지 않습니다. 이는 1.22.4 이전의 동작을 복원하기 위한 하위 호환성 플래그입니다.

**`-v`**
  F2PY 버전을 출력하고 종료합니다.

사용할 수 있는 옵션의 최신 목록을 보려면 `f2py`를 옵션 없이 실행하세요.

## Python 모듈 `numpy.f2py`

경고

버전 2.0.0에서 변경: 예전에는 `f2py.compile` 함수가 있었지만 제거되었습니다. 사용자는 `subprocess.run`을 통해 `python -m numpy.f2py`를 직접 래핑하고, 필요에 따라 환경 변수를 설정해 `meson`과 상호작용할 수 있습니다.

`numpy.f2py`를 모듈로 사용할 때는 다음 함수를 호출할 수 있습니다.

Fortran to Python 인터페이스 생성기입니다.

Copyright 1999 – 2011 Pearu Peterson all rights reserved. Copyright 2011 – present NumPy Developers. 이 소프트웨어를 사용, 수정, 배포할 권한은 NumPy 라이선스의 조건에 따라 부여됩니다.

명시적이든 묵시적이든 어떠한 보증도 하지 않습니다. 사용에 따르는 위험은 사용자가 부담합니다.

**numpy.f2py.get_include()[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/f2py/__init__.py#L25-L63)**
  `fortranobject.c`와 `.h` 파일이 있는 디렉터리를 반환합니다.

  f2py가 생성한 코드로 빌드하는 Python 확장 모듈은 `fortranobject.c`를 소스 파일로 사용하고 `fortranobject.h` 헤더를 포함해야 합니다. 이 함수를 사용해 두 파일이 모두 있는 디렉터리를 얻을 수 있습니다.

  **반환값:**
    **include_path : str**
      `fortranobject.c`와 `fortranobject.h`가 있는 디렉터리의 절대 경로입니다.

  더 보기

  **[`numpy.get_include`](https://numpy.org/doc/2.5/reference/generated/numpy.get_include.html#numpy.get_include "(numpyref에서)")**
    numpy 인클루드 디렉터리를 반환하는 함수입니다

  참고 사항

  버전 1.21.1에 추가.

  사용하는 빌드 시스템이 f2py를 특별히 지원하지 않는 한, `.pyf` 시그니처 파일을 사용해 Python 확장을 빌드하는 과정은 두 단계로 이루어집니다. 모듈 `mymod`의 경우는 다음과 같습니다.

  - 1단계: `python -m numpy.f2py mymod.pyf --quiet`를 실행합니다. 그러면 `mymod.pyf` 옆에 `mymodmodule.c`와 (필요하면) `mymod-f2pywrappers.f` 파일이 생성됩니다.
  - 2단계: Python 확장 모듈을 빌드합니다. 이때 다음 소스 파일이 필요합니다.

    - `mymodmodule.c`
    - `mymod-f2pywrappers.f`(1단계에서 생성된 경우)
    - `fortranobject.c`

**numpy.f2py.run_main(*comline_list*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/f2py/f2py2e.py#L426-L511)**
  다음을 실행하는 것과 동등합니다:

  ```python
  f2py <args>
  ```

  여기서 `<args>=string.join(<list>,' ')`이며, 다만 Python 안에서 실행됩니다. `-h`를 사용하지 않으면 이 함수는 생성된 모듈과 소스 파일에 대한 의존성 정보를 담은 딕셔너리를 반환합니다.

  이 함수로는 확장 모듈을 빌드할 수 없습니다. 즉 `-c`를 사용할 수 없습니다. 대신 `compile` 명령을 사용하세요.

  예제

  `f2py -m scalar scalar.f` 명령은 Python에서 다음과 같이 실행할 수 있습니다.

  ```python
  >>> import numpy.f2py
  >>> r = numpy.f2py.run_main(['-m','scalar','doc/source/f2py/scalar.f'])
  Reading fortran codes...
          Reading file 'doc/source/f2py/scalar.f' (format:fix,strict)
  Post-processing...
          Block: scalar
                          Block: FOO
  Building modules...
          Building module "scalar"...
          Wrote C/API module "scalar" to file "./scalarmodule.c"
  >>> print(r)
  {'scalar': {'h': ['/home/users/pearu/src_cvs/f2py/src/fortranobject.h'],
  	 'csrc': ['./scalarmodule.c', 
                    '/home/users/pearu/src_cvs/f2py/src/fortranobject.c']}}
  ```

## Meson으로 빌드하기(예제)

### Meson에서 f2py 사용하기

Meson은 특히 Python 3.12와 NumPy 2.x부터 Python 확장 모듈을 빌드하는 데 권장하는 현대적인 빌드 시스템입니다. Meson은 f2py로 Fortran 확장을 빌드하는 견고하고 유지 관리하기 쉬운 방법을 제공합니다.

f2py와 Meson을 사용해 Fortran 확장을 빌드하려면 Meson의 `custom_target`을 사용해 f2py를 호출하고 확장 모듈을 생성할 수 있습니다. 다음 최소 예제는 그 방법을 보여 줍니다.

이 예제는 [F2PY 예제](f2py-examples.md#f2py-examples)에서 설명한 `add.f`와 `add.pyf` 파일로 `add` 확장을 빌드하는 방법을 보여 줍니다(`.pyf` 파일이 항상 필요한 것은 아니라는 점에 유의하세요. 많은 경우 `f2py`가 스스로 어노테이션을 알아낼 수 있습니다).

프로젝트 레이아웃:

```python
f2py_examples/
  meson.build
  add.f
  add.pyf (optional)
  __init__.py  (can be empty)
```

`meson.build` 예제:

```meson
project('f2py_examples', 'fortran')

py = import('python').find_installation()

# List your Fortran source files
sources = files('add.pyf', 'add.f')

# Build the extension by invoking f2py via a custom target
add_mod = custom_target(
  'add_extension',
  input: sources,
  output: ['add' + py.extension_suffix()],
  command: [
    py.full_path(), '-m', 'numpy.f2py',
    '-c', 'add.pyf', 'add.f',
    '-m', 'add'
  ],
  build_by_default: true
)

# Install into site-packages under the f2py_examples package
install_subdir('.', install_dir: join_paths(py.site_packages_dir(), 'f2py_examples'),
               strip_directory: false,
               exclude_files: ['meson.build'])

# Also install the built extension (place it beside __init__.py)
install_data(add_mod, install_dir: join_paths(py.site_packages_dir(), 'f2py_examples'))
```

자세한 내용과 고급 사용법은 사용자 문서의 Meson 빌드 안내서를 참고하거나, 실제 예제로 SciPy의 Meson 빌드 파일을 참고하세요: <https://github.com/scipy/scipy/tree/main/meson.build>

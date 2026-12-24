<!-- 원문: https://numpy.org/doc/stable/f2py/buildtools/meson.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# `meson`을 통한 사용

참고

이 문서의 상당 부분은 이제 쓸모가 없어졌습니다. `f2py`를 `--build-dir`과 함께 실행하면 기본 의존성이 설정된 `meson` 프로젝트 골격을 얻을 수 있습니다.

버전 1.26.x에서 변경: `f2py`의 기본 빌드 시스템은 이제 `meson`입니다. 자세한 내용은 [numpy.distutils의 상태와 마이그레이션 조언](../../reference/distutils_status_migration.md#distutils-status-migration)을 참고하세요.

## 피보나치 따라 하기(F77)

`meson` 같은 범용 빌드 시스템을 사용하려면 먼저 생성된 `C` 래퍼가 필요합니다. 다음과 같이 얻습니다.

```bash
python -m numpy.f2py fib1.f -m fib2
```

이제 [래핑하는 세 가지 방법 - 시작하기](../f2py.getting-started.md#f2py-getting-started) 절의 `fib`와 `scalar` 예제를 위한 다음 `meson.build` 파일을 살펴보세요.

```python
project('f2py_examples', 'c',
  version : '0.1',
  license: 'BSD-3',
  meson_version: '>=0.64.0',
  default_options : ['warning_level=2'],
)

add_languages('fortran')

py_mod = import('python')
py = py_mod.find_installation(pure: false)
py_dep = py.dependency()

incdir_numpy = run_command(py,
  ['-c', 'import os; os.chdir(".."); import numpy; print(numpy.get_include())'],
  check : true
).stdout().strip()

incdir_f2py = run_command(py,
    ['-c', 'import os; os.chdir(".."); import numpy.f2py; print(numpy.f2py.get_include())'],
    check : true
).stdout().strip()

inc_np = include_directories(incdir_numpy, incdir_f2py)

py.extension_module('fib2',
  [
    'fib1.f',
    'fib2module.c',  # note: this assumes f2py was manually run before!
  ],
  incdir_f2py / 'fortranobject.c',
  include_directories: inc_np,
  dependencies : py_dep,
  install : true
)
```

이 시점에서 빌드는 완료되지만 임포트는 실패합니다.

```bash
meson setup builddir
meson compile -C builddir
cd builddir
python -c 'import fib2'
Traceback (most recent call last):
File "<string>", line 1, in <module>
ImportError: fib2.cpython-39-x86_64-linux-gnu.so: undefined symbol: FIB_
# Check this isn't a false positive
nm -A fib2.cpython-39-x86_64-linux-gnu.so | grep FIB_
fib2.cpython-39-x86_64-linux-gnu.so: U FIB_
```

아래에 다시 실은 원래 예제가 모두 대문자(SCREAMCASE)였다는 점을 떠올려 보세요.

```fortran
C FILE: FIB1.F
      SUBROUTINE FIB(A,N)
C
C     CALCULATE FIRST N FIBONACCI NUMBERS
C
      INTEGER N
      REAL*8 A(N)
      DO I=1,N
         IF (I.EQ.1) THEN
            A(I) = 0.0D0
         ELSEIF (I.EQ.2) THEN
            A(I) = 1.0D0
         ELSE 
            A(I) = A(I-1) + A(I-2)
         ENDIF
      ENDDO
      END
C END FILE FIB1.F
```

표준 방식에서는 `python`에 노출되는 서브루틴이 `FIB`가 아니라 `fib`입니다. 따라서 몇 가지 선택지가 있습니다. 한 가지 방법은 (가능한 경우) 다음과 같이 원래 Fortran 파일을 소문자로 바꾸는 것입니다.

```bash
tr "[:upper:]" "[:lower:]" < fib1.f > fib1.f
python -m numpy.f2py fib1.f -m fib2
meson --wipe builddir
meson compile -C builddir
cd builddir
python -c 'import fib2'
```

그러나 이 방법을 쓰려면 소스를 수정할 수 있어야 하는데, 항상 가능한 것은 아닙니다. 가장 쉬운 해결책은 `f2py`가 처리하게 하는 것입니다.

```bash
python -m numpy.f2py fib1.f -m fib2 --lower
meson --wipe builddir
meson compile -C builddir
cd builddir
python -c 'import fib2'
```

### 래퍼 생성 자동화

위에 정의한 워크플로의 큰 어려움은 입력을 수동으로 추적해야 한다는 점입니다. 다만 [F2PY와 빌드 시스템](index.md#f2py-bldsys)에서 설명한 이유로 실제 출력을 알아내는 데에는 더 많은 노력이 필요합니다.

참고

NumPy `1.22.4`부터 `f2py`는 입력 파일의 Fortran 표준(F77 이상)에 따라 래퍼 파일을 결정론적으로 생성합니다. 입력에 필요할 때만 래퍼를 생성하던 이전 동작을 복원하려면 `f2py`에 `--skip-empty-wrappers`를 전달할 수 있습니다.

그러나 빌드 시스템을 설정할 때 출력이 알려져 있는 파일을 고려하도록 워크플로를 간단하게 보강할 수 있습니다.

```python
project('f2py_examples', 'c',
  version : '0.1',
  license: 'BSD-3',
  meson_version: '>=0.64.0',
  default_options : ['warning_level=2'],
)

add_languages('fortran')

py_mod = import('python')
py = py_mod.find_installation(pure: false)
py_dep = py.dependency()

incdir_numpy = run_command(py,
  ['-c', 'import os; os.chdir(".."); import numpy; print(numpy.get_include())'],
  check : true
).stdout().strip()

incdir_f2py = run_command(py,
    ['-c', 'import os; os.chdir(".."); import numpy.f2py; print(numpy.f2py.get_include())'],
    check : true
).stdout().strip()

fibby_source = custom_target('fibbymodule.c',
  input : ['fib1.f'],  # .f so no F90 wrappers
  output : ['fibbymodule.c', 'fibby-f2pywrappers.f'],
  command : [py, '-m', 'numpy.f2py', '@INPUT@', '-m', 'fibby', '--lower']
)

inc_np = include_directories(incdir_numpy, incdir_f2py)

py.extension_module('fibby',
  ['fib1.f', fibby_source],
  incdir_f2py / 'fortranobject.c',
  include_directories: inc_np,
  dependencies : py_dep,
  install : true
)
```

이전과 마찬가지로 컴파일하고 실행할 수 있습니다.

```bash
rm -rf builddir
meson setup builddir
meson compile -C builddir
cd builddir
python -c "import numpy as np; import fibby; a = np.zeros(9); fibby.fib(a); print (a)"
# [ 0.  1.  1.  2.  3.  5.  8. 13. 21.]
```

## 핵심 사항

다음을 염두에 두는 것이 좋습니다.

- 이 상황에서는 모두 대문자(SCREAMCASE)를 사용할 수 없으므로 `.f` 파일의 내용이나 생성된 래퍼 `.c`를 일반 소문자로 바꿔야 합니다. 이는 `F2PY`의 `--lower` 옵션으로 쉽게 할 수 있습니다

<!-- 원문: https://numpy.org/doc/stable/f2py/buildtools/skbuild.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# `scikit-build`를 통한 사용

`scikit-build`는 Python 확장 모듈 사용자를 위한 두 가지 별개의 개념을 제공합니다.

1. `setuptools` 대체품(레거시 동작)
2. Python 확장을 빌드하는 데 도움이 되는 정의가 담긴 일련의 `cmake` 모듈

참고

`scikit-build`의 `cmake` 모듈을 사용해 cmake 설정 메커니즘을 완전히 우회하고([bypass the cmake setup mechanism](https://scikit-build.readthedocs.io/en/latest/cmake-modules/F2PY.html) 참고) `f2py -c`를 호출하는 타깃을 작성할 수 있습니다. 이 빌드 시스템 문서들의 요점은 내부 `numpy.distutils` 메서드에서 벗어나는 것이므로 이 사용법은 **권장하지 않습니다**.

`setuptools` 대체품이 필요하지 않거나 원하지 않는 상황(즉 `wheels`가 필요하지 않은 경우)에서는 대신 [cmake를 통한 사용](cmake.md#f2py-cmake)에 설명된 기본 `cmake` 설정을 사용하기를 권장합니다.

## 피보나치 따라 하기(F77)

[래핑하는 세 가지 방법 - 시작하기](../f2py.getting-started.md#f2py-getting-started) 절의 `fib` 예제를 살펴봅니다.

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

### `CMake` 모듈만 사용

다음 `CMakeLists.txt`를 사용하는 것을 고려해 보세요.

```cmake
### setup project ###
cmake_minimum_required(VERSION 3.9)

project(fibby
  VERSION 1.0
  DESCRIPTION "FIB module"
  LANGUAGES C Fortran
  )

# Safety net
if(PROJECT_SOURCE_DIR STREQUAL PROJECT_BINARY_DIR)
  message(
    FATAL_ERROR
      "In-source builds not allowed. Please make a new directory (called a build directory) and run CMake from there.\n"
  )
endif()

# Ensure scikit-build modules
if (NOT SKBUILD)
  find_package(PythonInterp 3.8 REQUIRED)
  # Kanged --> https://github.com/Kitware/torch_liberator/blob/master/CMakeLists.txt
  # If skbuild is not the driver; include its utilities in CMAKE_MODULE_PATH
  execute_process(
    COMMAND "${PYTHON_EXECUTABLE}"
    -c "import os, skbuild; print(os.path.dirname(skbuild.__file__))"
    OUTPUT_VARIABLE SKBLD_DIR
    OUTPUT_STRIP_TRAILING_WHITESPACE
  )
  list(APPEND CMAKE_MODULE_PATH "${SKBLD_DIR}/resources/cmake")
  message(STATUS "Looking in ${SKBLD_DIR}/resources/cmake for CMake modules")
endif()

# scikit-build style includes
find_package(PythonExtensions REQUIRED) # for ${PYTHON_EXTENSION_MODULE_SUFFIX}

# Grab the variables from a local Python installation
# NumPy headers
execute_process(
  COMMAND "${PYTHON_EXECUTABLE}"
  -c "import numpy; print(numpy.get_include())"
  OUTPUT_VARIABLE NumPy_INCLUDE_DIRS
  OUTPUT_STRIP_TRAILING_WHITESPACE
)
# F2PY headers
execute_process(
  COMMAND "${PYTHON_EXECUTABLE}"
  -c "import numpy.f2py; print(numpy.f2py.get_include())"
  OUTPUT_VARIABLE F2PY_INCLUDE_DIR
  OUTPUT_STRIP_TRAILING_WHITESPACE
)

# Prepping the module
set(f2py_module_name "fibby")
set(fortran_src_file "${CMAKE_SOURCE_DIR}/fib1.f")
set(f2py_module_c "${f2py_module_name}module.c")

# Target for enforcing dependencies
add_custom_target(genpyf
  DEPENDS "${fortran_src_file}"
)
add_custom_command(
  OUTPUT "${CMAKE_CURRENT_BINARY_DIR}/${f2py_module_c}"
  COMMAND ${PYTHON_EXECUTABLE}  -m "numpy.f2py"
                   "${fortran_src_file}"
                   -m "fibby"
                   --lower # Important
  DEPENDS fib1.f # Fortran source
)

add_library(${CMAKE_PROJECT_NAME} MODULE
            "${f2py_module_name}module.c"
            "${F2PY_INCLUDE_DIR}/fortranobject.c"
            "${fortran_src_file}")

target_include_directories(${CMAKE_PROJECT_NAME} PUBLIC
                           ${F2PY_INCLUDE_DIR}
                           ${NumPy_INCLUDE_DIRS}
                           ${PYTHON_INCLUDE_DIRS})
set_target_properties(${CMAKE_PROJECT_NAME} PROPERTIES SUFFIX "${PYTHON_EXTENSION_MODULE_SUFFIX}")
set_target_properties(${CMAKE_PROJECT_NAME} PROPERTIES PREFIX "")

# Linker fixes
if (UNIX)
  if (APPLE)
    set_target_properties(${CMAKE_PROJECT_NAME} PROPERTIES
    LINK_FLAGS  '-Wl,-dylib,-undefined,dynamic_lookup')
  else()
    set_target_properties(${CMAKE_PROJECT_NAME} PROPERTIES
  LINK_FLAGS  '-Wl,--allow-shlib-undefined')
  endif()
endif()

add_dependencies(${CMAKE_PROJECT_NAME} genpyf)

install(TARGETS ${CMAKE_PROJECT_NAME} DESTINATION fibby)
```

로직의 상당 부분은 [cmake를 통한 사용](cmake.md#f2py-cmake)와 같지만, 여기서는 적절한 모듈 접미사가 `sysconfig.get_config_var("SO")`를 통해 생성된다는 점이 눈에 띕니다. 결과로 만들어진 확장은 표준 워크플로로 빌드하고 불러올 수 있습니다.

```bash
ls .
# CMakeLists.txt fib1.f
cmake -S . -B build
cmake --build build
cd build
python -c "import numpy as np; import fibby; a = np.zeros(9); fibby.fib(a); print (a)"
# [ 0.  1.  1.  2.  3.  5.  8. 13. 21.]
```

### `setuptools` 대체

참고

**2021년 11월 기준**

여기서 설명하는, 모듈의 `cmake` 빌드를 구동하는 동작은 레거시 동작으로 간주되므로 이에 의존해서는 안 됩니다.

`scikit-build`의 유용성은 확장 모듈뿐 아니라 그 이상의 것을 생성하도록 구동할 수 있다는 데 있으며, 특히 흔한 사용 패턴은 (예를 들어 PyPI를 위한) Python 배포 파일을 생성하는 것입니다.

`scikit-build`를 사용하는 워크플로는 이러한 패키징 요구 사항을 간단하게 지원합니다. 다음과 같이 정의한 `setup.py`로 프로젝트를 보강하는 것을 고려해 보세요.

```python
from skbuild import setup

setup(
    name="fibby",
    version="0.0.1",
    description="a minimal example package (fortran version)",
    license="MIT",
    packages=['fibby'],
    python_requires=">=3.7",
)
```

이에 상응하는 `pyproject.toml`은 다음과 같습니다

```toml
[build-system]
requires = ["setuptools>=42", "wheel", "scikit-build", "cmake>=3.9", "numpy>=1.21"]
build-backend = "setuptools.build_meta"
```

이 둘을 함께 사용하면 다른 표준 `setuptools` 출력과 함께 `cmake`로 확장을 빌드할 수 있습니다. `setup.py`를 통해 `cmake`를 실행하는 것은 주로 `cmake`로 빌드하지 않은 확장 모듈과 통합해야 할 때 사용합니다.

```bash
ls .
# CMakeLists.txt fib1.f pyproject.toml setup.py
python setup.py build_ext --inplace
python -c "import numpy as np; import fibby.fibby; a = np.zeros(9); fibby.fibby.fib(a); print (a)"
# [ 0.  1.  1.  2.  3.  5.  8. 13. 21.]
```

여기서는 `--inplace`가 확장 모듈을 하위 폴더에 두기 때문에 모듈 경로를 수정했습니다.

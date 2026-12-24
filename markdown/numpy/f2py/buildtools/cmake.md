<!-- 원문: https://numpy.org/doc/stable/f2py/buildtools/cmake.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# `cmake`를 통한 사용

복잡성 면에서 `cmake`는 `make`와 `meson` 사이에 있습니다. CMake 문법은 파이썬답지 않고 환경 변수를 사용하는 `make`에 더 가깝기 때문에 학습 곡선이 더 가파릅니다.

그러나 그 대가로 유연성이 높아지고 대부분의 아키텍처와 컴파일러를 지원합니다. 문법 소개는 이 문서의 범위를 벗어나지만, [extensive CMake collection](https://cliutils.gitlab.io/modern-cmake/) 이라는 방대한 자료 모음이 훌륭합니다.

참고

`cmake`는 여러 언어가 섞인 시스템에서 매우 인기가 있지만, `f2py` 지원은 그다지 네이티브하거나 쾌적하지 않습니다. 더 자연스러운 접근 방식은 [scikit-build를 통한 사용](skbuild.md#f2py-skbuild)를 고려하는 것입니다

## 피보나치 따라 하기(F77)

[래핑하는 세 가지 방법 - 시작하기](../f2py.getting-started.md#f2py-getting-started) 절의 `fib` 예제로 돌아갑니다.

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

`python -m numpy.f2py fib1.f`의 출력인 `fib1module.c`를 명시적으로 생성할 필요가 없다는 것은 장점입니다. 이를 바탕으로 이제 다음과 같이 `CMakeLists.txt` 파일을 초기화할 수 있습니다.

```cmake
cmake_minimum_required(VERSION 3.18) # Needed to avoid requiring embedded Python libs too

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

# Grab Python, 3.8 or newer
find_package(Python 3.8 REQUIRED
  COMPONENTS Interpreter Development.Module NumPy)

# Grab the variables from a local Python installation
# F2PY headers
execute_process(
  COMMAND "${Python_EXECUTABLE}"
  -c "import numpy.f2py; print(numpy.f2py.get_include())"
  OUTPUT_VARIABLE F2PY_INCLUDE_DIR
  OUTPUT_STRIP_TRAILING_WHITESPACE
)

# Print out the discovered paths
include(CMakePrintHelpers)
cmake_print_variables(Python_INCLUDE_DIRS)
cmake_print_variables(F2PY_INCLUDE_DIR)
cmake_print_variables(Python_NumPy_INCLUDE_DIRS)

# Common variables
set(f2py_module_name "fibby")
set(fortran_src_file "${CMAKE_SOURCE_DIR}/fib1.f")
set(f2py_module_c "${f2py_module_name}module.c")

# Generate sources
add_custom_target(
  genpyf
  DEPENDS "${CMAKE_CURRENT_BINARY_DIR}/${f2py_module_c}"
)
add_custom_command(
  OUTPUT "${CMAKE_CURRENT_BINARY_DIR}/${f2py_module_c}"
  COMMAND ${Python_EXECUTABLE}  -m "numpy.f2py"
                   "${fortran_src_file}"
                   -m "fibby"
                   --lower # Important
  DEPENDS fib1.f # Fortran source
)

# Set up target
Python_add_library(${CMAKE_PROJECT_NAME} MODULE WITH_SOABI
  "${CMAKE_CURRENT_BINARY_DIR}/${f2py_module_c}" # Generated
  "${F2PY_INCLUDE_DIR}/fortranobject.c" # From NumPy
  "${fortran_src_file}" # Fortran source(s)
)

# Depend on sources
target_link_libraries(${CMAKE_PROJECT_NAME} PRIVATE Python::NumPy)
add_dependencies(${CMAKE_PROJECT_NAME} genpyf)
target_include_directories(${CMAKE_PROJECT_NAME} PRIVATE "${F2PY_INCLUDE_DIR}")
```

위에 정의한 `CMakeLists.txt` 파일의 핵심 요소는 `add_custom_command`를 사용해 래퍼 `C` 파일을 생성한 다음, `add_custom_target` 지시문을 통해 실제 공유 라이브러리 타깃의 의존성으로 추가한다는 것입니다. 이 지시문은 명령이 매번 실행되는 것을 막아 줍니다. 또한 `fortranobject.c` 파일을 얻는 데 사용한 방법은 이전 `cmake` 버전에서 `numpy` 헤더를 가져오는 데에도 사용할 수 있습니다.

그러면 이름 규칙이 다르고 출력 라이브러리에 `cython` 정보가 자동으로 접두사로 붙지 않는다는 점을 제외하면 다른 모듈과 같은 방식으로 동작합니다.

```bash
ls .
# CMakeLists.txt fib1.f
cmake -S . -B build
cmake --build build
cd build
python -c "import numpy as np; import fibby; a = np.zeros(9); fibby.fib(a); print (a)"
# [ 0.  1.  1.  2.  3.  5.  8. 13. 21.]
```

이 방법은 기존 툴체인이 이미 있고 `scikit-build`나 다른 추가 `python` 의존성을 피하고 싶을 때 특히 유용합니다.

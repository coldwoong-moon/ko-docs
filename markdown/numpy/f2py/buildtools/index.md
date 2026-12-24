<!-- 원문: https://numpy.org/doc/stable/f2py/buildtools/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY와 빌드 시스템

이 절에서는 널리 쓰이는 여러 빌드 시스템과 `f2py`에서의 사용법을 다룹니다.

버전 NumPy에서 변경: 1.26.x

`f2py`의 기본 빌드 시스템은 전통적으로 확장된 `numpy.distutils` 모듈을 통한 것이었습니다. 이 모듈은 **2026년 6월** `NumPy2.5.0`에서 제거된 `distutils`에 기반합니다. NumPy와 SciPy의 나머지 부분과 마찬가지로 `f2py`는 이제 `meson`을 사용합니다. 자세한 내용은 [numpy.distutils의 상태와 마이그레이션 조언](../../reference/distutils_status_migration.md#distutils-status-migration)을 참고하세요.

> `f2py`의 모든 변경 사항은 SciPy에서 테스트되므로, SciPy의 [CI configuration](https://docs.scipy.org/doc/scipy/dev/toolchain.html#official-builds) 은 항상 지원됩니다.

참고

마이그레이션 정보는 [1 meson으로 마이그레이션](distutils-to-meson.md#f2py-meson-distutils)를 참고하세요.

## 기본 개념

Python과 Fortran을 포함하는 확장 모듈을 빌드하는 데에는 다음이 필요합니다.

- Fortran 소스
- `f2py`가 생성한 하나 이상의 파일

  - `C` 래퍼 파일은 항상 만들어집니다
  - 모듈이 있는 코드에는 추가로 `.f90` 래퍼가 필요합니다
  - 함수가 있는 코드는 추가로 `.f` 래퍼를 생성합니다
- `fortranobject.{c,h}`

  - `numpy`와 함께 배포됩니다
  - `python -c "import numpy.f2py; print(numpy.f2py.get_include())"`로 조회할 수 있습니다
- NumPy 헤더

  - `python -c "import numpy; print(numpy.get_include())"`로 조회할 수 있습니다
- Python 라이브러리와 개발용 헤더

크게 보면 `f2py`의 출력을 고려할 때 세 가지 경우가 있습니다.

**Fortran 77 프로그램**
  - 입력 파일 `blah.f`
  - 생성되는 파일

    - `blahmodule.c`
    - `blah-f2pywrappers.f`

  `COMMON` 블록이 없으면 `C` 래퍼 파일만 생성됩니다. 가정 형상 배열을 자동 배열로 다시 작성하기 위한 래퍼도 생성됩니다.

**Fortran 90 프로그램**
  - 입력 파일 `blah.f90`
  - 생성되는 파일:

    - `blahmodule.c`
    - `blah-f2pywrappers.f`
    - `blah-f2pywrappers2.f90`

  `f90` 래퍼는 모듈로 나뉜 코드를 처리하는 데 사용됩니다. `f` 래퍼는 `functions`에 대한 `subroutines`를 만듭니다. 이 래퍼는 가정 형상 배열을 자동 배열로 다시 작성합니다.

**시그니처 파일**
  - 입력 파일 `blah.pyf`
  - 생성되는 파일:

    - `blahmodule.c`
    - `blah-f2pywrappers2.f90`(경우에 따라)
    - `blah-f2pywrappers.f`(경우에 따라)

  시그니처 파일 `.pyf`는 파일 확장자로 언어 표준을 나타내지 않으며, 내용에 따라 F90 및 F77 전용 래퍼를 생성할 수 있습니다. 따라서 생성된 파일을 확인하는 부담은 빌드 시스템으로 넘어갑니다.

버전 NumPy에서 변경: `1.22.4`

`f2py`는 입력 파일의 Fortran 표준(F77 이상)에 따라 래퍼 파일을 결정론적으로 생성합니다. 입력에 필요할 때만 래퍼를 생성하던 이전 동작을 복원하려면 `f2py`에 `--skip-empty-wrappers`를 전달할 수 있습니다.

이론적으로 위의 요구 사항을 염두에 두면 어떤 빌드 시스템이든 `f2py` 확장 모듈을 생성하도록 맞출 수 있습니다. 여기서는 널리 쓰이는 시스템 중 일부를 다룹니다.

참고

`make`는 현대적인 다중 언어 환경에 맞지 않으므로 더 이상 다루지 않습니다.

## 빌드 시스템

- [`meson`을 통한 사용](meson.md)
  - [피보나치 따라 하기(F77)](meson.md#fibonacci-walkthrough-f77)
  - [핵심 사항](meson.md#salient-points)
- [`meson-python`으로 F2PY 확장 배포하기](meson-python.md)
  - [사전 준비](meson-python.md#prerequisites)
  - [최소 예제](meson-python.md#minimal-example)
  - [빌드와 설치](meson-python.md#building-and-installing)
  - [Fortran 컴파일러 사용자 지정](meson-python.md#customizing-the-fortran-compiler)
  - [의존성 추가하기(BLAS, LAPACK 등)](meson-python.md#adding-dependencies-blas-lapack-etc)
  - [`scikit-build-core` 워크플로와의 차이점](meson-python.md#differences-from-the-scikit-build-core-workflow)
  - [더 읽을거리](meson-python.md#further-reading)
- [`cmake`를 통한 사용](cmake.md)
  - [피보나치 따라 하기(F77)](cmake.md#fibonacci-walkthrough-f77)
- [`scikit-build`를 통한 사용](skbuild.md)
  - [피보나치 따라 하기(F77)](skbuild.md#fibonacci-walkthrough-f77)
- [1 `meson`으로 마이그레이션](distutils-to-meson.md)
  - [1.1 기준](distutils-to-meson.md#baseline)
  - [1.2 컴파일 옵션](distutils-to-meson.md#compilation-options)
  - [1.3 빌드 사용자 지정](distutils-to-meson.md#customizing-builds)

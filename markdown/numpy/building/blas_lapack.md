<!-- 원문: https://numpy.org/doc/stable/building/blas_lapack.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# BLAS와 LAPACK

## BLAS와 LAPACK 선택의 기본 동작

NumPy 빌드를 호출하면 BLAS와 LAPACK 라이브러리 감지가 자동으로 이루어집니다. 빌드 시스템은 적합한 라이브러리를 찾으려고 시도하며, 알려진 여러 라이브러리를 성능이 가장 좋은 것부터 가장 낮은 것까지 정해진 순서로 시도합니다. 일반적인 순서는 MKL, Accelerate, OpenBLAS, FlexiBLAS, BLIS, 일반 `libblas`/`liblapack`입니다. 이는 플랫폼이나 릴리스에 따라 달라질 수 있습니다. 이 순서와 시도할 라이브러리는 `blas-order`와 `lapack-order` 빌드 옵션으로 바꿀 수 있습니다. 예를 들면 다음과 같습니다:

```python
$ python -m pip install . -Csetup-args=-Dblas-order=openblas,mkl,blis -Csetup-args=-Dlapack-order=openblas,mkl,lapack
```

처음으로 발견된 적합한 라이브러리가 사용됩니다. 적합한 라이브러리를 찾지 못하면 NumPy 빌드는 경고를 출력한 뒤 (느린!) NumPy 내부 대체 루틴을 사용합니다. 이러한 느린 루틴을 사용하지 못하게 하려면 `allow-noblas` 빌드 옵션을 사용할 수 있습니다:

```python
$ python -m pip install . -Csetup-args=-Dallow-noblas=false
```

기본적으로 BLAS와 LAPACK의 LP64(32비트 정수) 인터페이스가 사용됩니다. ILP64(64비트 정수) 인터페이스를 대상으로 빌드하려면 `use-ilp64` 빌드 옵션을 사용해야 합니다:

```python
$ python -m pip install . -Csetup-args=-Duse-ilp64=true
```

## 특정 BLAS 및 LAPACK 라이브러리 선택하기

`blas`와 `lapack` 빌드 옵션은 기본적으로 “auto”로 설정되어 있으며, 이는 알려진 모든 라이브러리를 시도한다는 뜻입니다. 특정 라이브러리를 사용하려면 이 빌드 옵션을 라이브러리 이름(보통 `pkg-config`가 기대하는 소문자 이름)으로 설정하면 됩니다. 예를 들어 일반 `libblas`와 `liblapack`(Linux 배포판에서는 보통 Netlib BLAS/LAPACK이며, conda-forge에서는 구현을 동적으로 전환할 수 있습니다)을 선택하려면 다음을 사용합니다:

```python
$ # for a development build
$ spin build -C-Dblas=blas -C-Dlapack=lapack

$ # to build and install a wheel
$ python -m build -Csetup-args=-Dblas=blas -Csetup-args=-Dlapack=lapack
$ pip install dist/numpy*.whl

$ # Or, with pip>=23.1, this works too:
$ python -m pip install . -Csetup-args=-Dblas=blas -Csetup-args=-Dlapack=lapack
```

동작할 것으로 예상되는 다른 옵션으로는 `openblas`, `mkl`, `accelerate`, `atlas`, `blis`가 있습니다(`pkg-config` 지원과 함께 설치된 경우에 한합니다. 그렇지 않아도 감지될 수는 있지만 본질적으로 더 깨지기 쉽습니다).

## pkg-config로 비표준 위치의 라이브러리 감지하기

BLAS와 LAPACK 감지는 내부적으로 Meson이 지정된 라이브러리를 먼저 `pkg-config`로, 그다음 CMake로 찾으려고 시도하는 방식으로 동작합니다. 가진 것이 독립된 공유 라이브러리 파일뿐이라면(예: `/a/random/path/lib/`에 있는 `armpl_lp64.so`와 `/a/random/path/include/`에 있는 해당 헤더 파일) 직접 pkg-config 파일을 만들어야 합니다. 이 파일은 이름이 일치해야 하며(이 예에서는 `armpl_lp64.pc`) 어디에 있어도 됩니다. `PKG_CONFIG_PATH` 환경 변수는 `.pc` 파일의 위치를 가리키도록 설정해야 합니다. 이 파일의 내용은 다음과 같아야 합니다:

```python
libdir=/path/to/library-dir      # e.g., /a/random/path/lib
includedir=/path/to/include-dir  # e.g., /a/random/path/include
version=1.2.3                    # set to actual version
extralib=-lm -lpthread -lgfortran   # if needed, the flags to link in dependencies
Name: armpl_lp64
Description: ArmPL - Arm Performance Libraries
Version: ${version}
Libs: -L${libdir} -larmpl_lp64      # linker flags
Libs.private: ${extralib}
Cflags: -I${includedir}
```

이것이 예상대로 동작하는지 확인하려면 다음을 실행할 수 있어야 합니다:

```python
$ pkg-config --libs armpl_lp64
-L/path/to/library-dir -larmpl_lp64
$ pkg-config --cflags armpl_lp64
-I/path/to/include-dir
```

## BLAS 및 LAPACK 관련 빌드 옵션의 전체 목록

BLAS와 LAPACK은 복잡한 의존성입니다. 일부 라이브러리에는 빌드 옵션을 통해 노출되는 옵션이 더 있습니다(NumPy의 모든 빌드 옵션은 저장소 루트의 `meson.options`를 참고하세요).

- `blas`: 사용할 BLAS 라이브러리의 이름(기본값: `auto`),
- `lapack`: 사용할 LAPACK 라이브러리의 이름(기본값: `auto`),
- `allow-noblas`: 외부 BLAS/LAPACK 라이브러리 없이 빌드하는 것을 허용할지 여부(기본값: `true`),
- `blas-order`: 감지를 시도할 BLAS 라이브러리의 순서(기본값은 플랫폼마다 다를 수 있음),
- `lapack-order`: 감지를 시도할 LAPACK 라이브러리의 순서,
- `use-ilp64`: ILP64 인터페이스를 사용할지 여부(기본값: `false`),
- `blas-symbol-suffix`: 감지된 라이브러리에 사용할 심벌 접미사(기본값: `auto`),
- `mkl-threading`: 사용할 MKL 스레딩 계층. `seq`, `iomp`, `gomp`, `tbb` 중 하나(기본값: `auto`).

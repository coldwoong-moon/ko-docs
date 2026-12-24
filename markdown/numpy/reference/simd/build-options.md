<!-- 원문: https://numpy.org/doc/stable/reference/simd/build-options.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# CPU 빌드 옵션

## 개요

NumPy는 CPU 기능에 따라 성능을 최적화하기 위한 구성 옵션을 제공합니다. 이 옵션을 사용하면 성능, 호환성, 바이너리 크기 사이의 균형을 맞추면서 지원할 CPU 기능을 지정할 수 있습니다. 이 문서는 다양한 CPU 아키텍처에서 이 옵션을 효과적으로 사용하는 방법을 설명합니다.

## 주요 구성 옵션

NumPy는 CPU 최적화를 제어하기 위해 여러 빌드 옵션을 사용합니다.

- `cpu-baseline`: 컴파일된 NumPy를 실행하는 데 필요한 최소 CPU 기능 집합입니다.

  - 기본값: `min`(다양한 플랫폼에서 호환성을 제공합니다)
  - 대상 CPU가 지정된 기준(baseline) 기능을 모두 지원하지 않으면, NumPy는 Python 런타임 오류와 함께 로드에 실패합니다
- `cpu-baseline-detect`: 컴파일러 플래그를 기반으로 CPU 기준을 감지할지 제어합니다. 기본값은 `auto`로, `-march=`나 비슷한 컴파일러 플래그가 사용되면 감지를 활성화합니다. 다른 가능한 값은 `enabled`와 `disabled`로, 각각 조건 없이 활성화하거나 비활성화합니다.
- `cpu-dispatch`: 최적화된 코드 경로를 생성할 추가 CPU 기능입니다.

  - 기본값: `max`(사용 가능한 모든 최적화를 활성화합니다)
  - 런타임에 NumPy는 CPU의 기능에 따라 사용 가능한 가장 빠른 코드 경로를 자동으로 선택합니다
- `disable-optimization`: 모든 CPU 최적화를 완전히 비활성화합니다.

  - 기본값: `false`(최적화가 활성화됩니다)
  - `true`로 설정하면 디스패치, SIMD, 루프 언롤링을 포함한 모든 CPU 최적화 코드를 비활성화합니다
  - 디버깅이나 테스트를 할 때, 또는 최적화가 문제를 일으키는 환경에서 유용합니다

이 옵션은 빌드 시점에 meson-python 인수로 지정합니다:

```python
pip install . -Csetup-args=-Dcpu-baseline="min" -Csetup-args=-Dcpu-dispatch="max"
# or through spin
spin build -- -Dcpu-baseline="min" -Dcpu-dispatch="max"
```

`cpu-baseline`과 `cpu-dispatch`는 특정 [CPU 그룹이나 기능](#opt-supported-features), 또는 특정 동작을 수행하는 [특수 옵션](#opt-special-options)으로 설정할 수 있습니다. 다음 절에서 이 옵션을 자세히 설명합니다.

## 일반적인 사용 시나리오

### 로컬 전용으로 빌드하기

배포할 계획 없이 자신의 컴퓨터에서만 사용하려고 빌드하는 경우:

```python
python -m build --wheel -Csetup-args=-Dcpu-baseline="native" -Csetup-args=-Dcpu-dispatch="none"
```

이렇게 하면 컴퓨터에서 사용 가능한 모든 CPU 기능을 자동으로 감지해 사용합니다.

참고

호스트 플랫폼이 `native`를 지원하지 않으면 치명적 오류가 발생합니다.

### 특정 기능 제외하기

디스패치되는 기능에서 특정 CPU 기능을 제외하고 싶을 수 있습니다:

```python
# For x86-64: exclude all AVX-512 features
python -m build --wheel -Csetup-args=-Dcpu-dispatch="max -X86_V4"

# For ARM64: exclude SVE
python -m build --wheel -Csetup-args=-Dcpu-dispatch="max -SVE"
```

참고

어떤 기능을 제외하면, 제외된 기능을 함의하는 후속 기능도 모두 제외됩니다. 예를 들어 `X86_V4`를 제외하면 `AVX512_ICL`과 `AVX512_SPR`도 제외됩니다.

### 오래된 CPU를 대상으로 하기

`x86-64`에서 기준은 기본적으로 `min`으로 설정되며, 이는 `X86_V2`에 해당합니다. 이는 오래된 CPU(2009년 이전)나 오래된 가상 머신에는 적합하지 않습니다. 이 문제를 해결하려면 기준을 `none`으로 설정하세요:

```python
python -m build --wheel -Csetup-args=-Dcpu-baseline="none"
```

이렇게 하면 모든 x86 CPU와 호환되지만 기준에 대한 수동 최적화나 SIMD 코드 경로가 전혀 없는 빌드가 만들어집니다. 이 빌드는 최적화를 위해 디스패치된 코드 경로에만 의존합니다.

### 최신 CPU를 대상으로 하기

기준을 높이면 두 가지 주요 이유로 성능이 향상됩니다.

1. 디스패치된 커널이 모든 코드 경로를 다루지는 않습니다
2. 기준이 높을수록 컴파일러가 제외된 디스패치 기능에 대한 코드 경로를 생성하지 않으므로 바이너리 크기가 작아집니다

2015년 이후의 CPU에는 기준을 `X86_V3`로 설정하는 것이 적합할 수 있습니다:

```python
python -m build --wheel -Csetup-args=-Dcpu-baseline="min+X86_V3"
```

## 아키텍처별로 지원되는 CPU 기능

NumPy는 여러 CPU 아키텍처에 대해 최적화된 코드 경로를 지원합니다. 아래는 각 아키텍처에서 지원되는 기능 그룹입니다. 기능 그룹의 이름은 빌드 옵션 `cpu-baseline`과 `cpu-dispatch`에 사용할 수 있습니다.

### X86

| 이름 | 함의하는 기능 | 포함하는 기능 |
| --- | --- | --- |
| `X86_V2` |  | `SSE` `SSE2` `SSE3` `SSSE3` `SSE4_1` `SSE4_2` `POPCNT` `CX16` `LAHF` |
| `X86_V3` | `X86_V2` | `AVX` `AVX2` `FMA3` `BMI` `BMI2` `LZCNT` `F16C` `MOVBE` |
| `X86_V4` | `X86_V3` | `AVX512F` `AVX512CD` `AVX512VL` `AVX512BW` `AVX512DQ` |
| `AVX512_ICL` | `X86_V4` | `AVX512VBMI` `AVX512VBMI2` `AVX512VNNI` `AVX512BITALG` `AVX512VPOPCNTDQ` `AVX512IFMA` `VAES` `GFNI` `VPCLMULQDQ` |
| `AVX512_SPR` | `AVX512_ICL` | `AVX512FP16` |

이 그룹들은 다음과 같은 CPU 세대에 해당합니다.

- `X86_V2`: x86-64-v2 마이크로아키텍처(2009년 이후의 CPU)
- `X86_V3`: x86-64-v3 마이크로아키텍처(2015년 이후의 CPU)
- `X86_V4`: x86-64-v4 마이크로아키텍처(AVX-512를 지원하는 CPU)
- `AVX512_ICL`: Intel Ice Lake 및 비슷한 CPU
- `AVX512_SPR`: Intel Sapphire Rapids 및 그 이후의 CPU

참고

32비트 x86에서는 `cx16`이 `X86_V2`에서 제외됩니다.

### IBM/POWER 빅 엔디언

| 이름 | 함의하는 기능 |
| --- | --- |
| `VSX` |  |
| `VSX2` | `VSX` |
| `VSX3` | `VSX` `VSX2` |
| `VSX4` | `VSX` `VSX2` `VSX3` |

### IBM/POWER 리틀 엔디언

| 이름 | 함의하는 기능 |
| --- | --- |
| `VSX` | `VSX2` |
| `VSX2` | `VSX` |
| `VSX3` | `VSX` `VSX2` |
| `VSX4` | `VSX` `VSX2` `VSX3` |

### ARMv7/A32

| 이름 | 함의하는 기능 |
| --- | --- |
| `NEON` |  |
| `NEON_FP16` | `NEON` |
| `NEON_VFPV4` | `NEON` `NEON_FP16` |
| `ASIMD` | `NEON` `NEON_FP16` `NEON_VFPV4` |
| `ASIMDHP` | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` |
| `ASIMDDP` | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` |
| `ASIMDFHM` | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` `ASIMDHP` |

### ARMv8/A64

| 이름 | 함의하는 기능 |
| --- | --- |
| `NEON` | `NEON_FP16` `NEON_VFPV4` `ASIMD` |
| `NEON_FP16` | `NEON` `NEON_VFPV4` `ASIMD` |
| `NEON_VFPV4` | `NEON` `NEON_FP16` `ASIMD` |
| `ASIMD` | `NEON` `NEON_FP16` `NEON_VFPV4` |
| `ASIMDHP` | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` |
| `ASIMDDP` | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` |
| `ASIMDFHM` | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` `ASIMDHP` |

### On IBM/ZSYSTEM(S390X)

| 이름 | 함의하는 기능 |
| --- | --- |
| `VX` |  |
| `VXE` | `VX` |
| `VXE2` | `VX` `VXE` |

### On RISCV64

| 이름 | 함의하는 기능 |
| --- | --- |
| `RVV` |  |

## 특수 옵션

특정 기능 이름 외에 다음과 같은 특수 값을 사용할 수 있습니다.

### `NONE`

아무 기능도 활성화하지 않습니다(빈 문자열과 동등합니다).

### `NATIVE`

호스트 CPU가 지원하는 모든 기능을 활성화합니다.

### `DETECT`

컴파일러가 활성화한 기능을 감지합니다. `cpu-baseline-detect`가 `disabled`가 아닌 한, 환경 변수 `CFLAGS`에 `-march`, `-mcpu`, `-xhost`, `/QxHost` 중 하나가 설정되어 있으면 이 옵션이 기본적으로 `cpu-baseline`에 추가됩니다.

### `MIN`

각 아키텍처에 대한 최소 CPU 기능을 활성화합니다.

| 대상 아키텍처 | 함의하는 기능 |
| --- | --- |
| x86(32비트) | `X86_V2` |
| x86-64 | `X86_V2` |
| IBM/POWER(빅 엔디언) | `NONE` |
| IBM/POWER(리틀 엔디언) | `VSX` `VSX2` |
| ARMv7/ARMHF | `NONE` |
| ARMv8/AArch64 | `NEON` `NEON_FP16` `NEON_VFPV4` `ASIMD` |
| IBM/ZSYSTEM(S390X) | `NONE` |
| riscv64 | `NONE` |

### `MAX`

컴파일러와 플랫폼이 지원하는 모든 기능을 활성화합니다.

### 연산자(`-`/`+`)

특정 기능을 제거하거나 추가합니다. `MAX`, `MIN`, `NATIVE`와 함께 사용하면 유용합니다.

- 기능을 추가하면(`+`) 함의되는 모든 기능이 포함됩니다
- 기능을 제거하면(`-`) 제거된 기능을 함의하는 모든 후속 기능이 제외됩니다

예:

```python
python -m build --wheel -Csetup-args=-Dcpu-dispatch="max-X86_V4"
python -m build --wheel -Csetup-args=-Dcpu-baseline="min+X86_V4"
```

## 사용법과 동작

### 대소문자를 구분하지 않음

CPU 기능과 옵션은 대소문자를 구분하지 않습니다:

```python
python -m build --wheel -Csetup-args=-Dcpu-dispatch="X86_v4"
```

### 여러 아키텍처의 기능 섞어 쓰기

서로 다른 아키텍처의 기능을 섞어 쓸 수 있습니다:

```python
python -m build --wheel -Csetup-args=-Dcpu-baseline="X86_V4 VSX4 SVE"
```

### 순서와 무관함

지정한 기능의 순서는 중요하지 않습니다:

```python
python -m build --wheel -Csetup-args=-Dcpu-dispatch="SVE X86_V4 x86_v3"
```

### 구분자

공백이나 쉼표를 구분자로 사용할 수 있습니다:

```python
# All of these are equivalent
python -m build --wheel -Csetup-args=-Dcpu-dispatch="X86_V2 X86_V4"
python -m build --wheel -Csetup-args=-Dcpu-dispatch=X86_V2,X86_V4
```

### 기능 결합

옵션에 지정한 기능은 함의되는 모든 기능과 자동으로 결합됩니다:

```python
python -m build --wheel -Csetup-args=-Dcpu-baseline=X86_V4
```

다음과 동등합니다:

```python
python -m build --wheel -Csetup-args=-Dcpu-baseline="X86_V2 X86_V3 X86_V4"
```

### 기준과의 중복

`cpu-baseline`에 지정한 기능은 함의되는 기능과 함께 `cpu-dispatch` 기능에서 제외되지만, 그 기능을 함의하는 후속 기능은 제외되지 않습니다.

예를 들어 `cpu-baseline="X86_V4"`를 지정하면 `X86_V4`와 함의되는 기능 `X86_V2`, `X86_V3`가 `cpu-dispatch` 기능에서 제외됩니다.

### 컴파일 시점 감지

`cpu-dispatch`나 `cpu-baseline`에 기능을 지정한다고 해서 그 기능이 명시적으로 활성화되는 것은 아닙니다. 기능은 컴파일 시점에 감지되며, 툴체인과 플랫폼의 지원에 따라 지정한 옵션에서 사용 가능한 최대한의 기능이 활성화됩니다.

이 감지는 지정한 기능에 대한 일반적인 intrinsic을 담은 컴파일 시점 소스 파일을 통해 컴파일러에서 기능을 사용할 수 있는지 시험하는 방식으로 이루어집니다. 컴파일러와 어셈블러가 모두 기능을 지원하면 그 기능이 활성화됩니다.

예를 들어 `cpu-dispatch="AVX512_ICL"`을 지정했지만 컴파일러가 이를 지원하지 않으면, 그 기능은 빌드에서 제외됩니다. 그러나 함의되는 기능은 지원되는 경우 여전히 활성화됩니다.

## 플랫폼별 차이

몇 가지 예외적인 조건 때문에 특정 컴파일러나 아키텍처에서는 일부 기능을 서로 연결할 수밖에 없으며, 그 결과 이 기능들을 따로 빌드할 수 없습니다.

이러한 조건은 다음과 같이 두 부분으로 나눌 수 있습니다.

**아키텍처 호환성**

같은 아키텍처의 연속된 세대에서 지원이 보장되는 특정 CPU 기능을 맞추어야 하는 경우입니다. 몇 가지 사례는 다음과 같습니다.

- ppc64le에서 `VSX(ISA 2.06)`와 `VSX2(ISA 2.07)`는 서로를 함의합니다. 리틀 엔디언 모드를 지원하는 첫 세대가 `Power-8(ISA 2.07)`이기 때문입니다
- AArch64에서 `NEON NEON_FP16 NEON_VFPV4 ASIMD`는 하드웨어 기준의 일부이므로 서로를 함의합니다.

예를 들면 다음과 같습니다:

```python
# On ARMv8/A64, specify NEON is going to enable Advanced SIMD
# and all predecessor extensions
python -m build --wheel -Csetup-args=-Dcpu-baseline=neon
# which is equivalent to
python -m build --wheel -Csetup-args=-Dcpu-baseline="neon neon_fp16 neon_vfpv4 asimd"
```

참고

서로를 함의하는 기능을 확인하려면 [아키텍처별로 지원되는 CPU 기능](#opt-supported-features)를 자세히 살펴보세요.

## 빌드 보고서

대부분의 경우 CPU 빌드 옵션은 빌드를 중단시키는 치명적 오류를 일으키지 않습니다. 빌드 로그에 나타날 수 있는 오류의 대부분은 컴파일러에 기대한 CPU 기능 일부가 없음을 알리는 강한 경고 역할을 합니다.

따라서 어떤 종류의 CPU 기능이 활성화되었고 어떤 것이 활성화되지 않았는지 알 수 있도록 최종 보고 로그를 확인할 것을 강력히 권장합니다.

CPU 최적화의 최종 보고서는 meson 빌드 로그를 추적해 찾을 수 있으며, x86_64/gcc에서는 다음과 같이 표시됩니다.

```bash
Test features "X86_V2" : Supported 
Test features "X86_V3" : Supported 
Test features "X86_V4" : Supported 
Test features "AVX512_ICL" : Supported 
Test features "AVX512_SPR" : Supported 
Configuring npy_cpu_dispatch_config.h using configuration
Message: 
CPU Optimization Options
  baseline:
    Requested : min
    Enabled   : X86_V2
  dispatch:
    Requested : max
    Enabled   : X86_V3 X86_V4 AVX512_ICL AVX512_SPR

Generating multi-targets for "_umath_tests.dispatch.h" 
  Enabled targets: X86_V3, baseline
Generating multi-targets for "argfunc.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "x86_simd_argsort.dispatch.h" 
  Enabled targets: X86_V4, X86_V3
Generating multi-targets for "x86_simd_qsort.dispatch.h" 
  Enabled targets: X86_V4, X86_V3
Generating multi-targets for "x86_simd_qsort_16bit.dispatch.h" 
  Enabled targets: AVX512_SPR, AVX512_ICL
Generating multi-targets for "highway_qsort.dispatch.h" 
  Enabled targets: 
Generating multi-targets for "highway_qsort_16bit.dispatch.h" 
  Enabled targets: 
Generating multi-targets for "loops_arithm_fp.dispatch.h" 
  Enabled targets: X86_V3, baseline
Generating multi-targets for "loops_arithmetic.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_comparison.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_exponent_log.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_hyperbolic.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_logical.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_minmax.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_modulo.dispatch.h" 
  Enabled targets: baseline
Generating multi-targets for "loops_trigonometric.dispatch.h" 
  Enabled targets: X86_V4, X86_V3, baseline
Generating multi-targets for "loops_umath_fp.dispatch.h" 
  Enabled targets: X86_V4, baseline
Generating multi-targets for "loops_unary.dispatch.h" 
  Enabled targets: X86_V4, baseline
Generating multi-targets for "loops_unary_fp.dispatch.h" 
  Enabled targets: baseline
Generating multi-targets for "loops_unary_fp_le.dispatch.h" 
  Enabled targets: baseline
Generating multi-targets for "loops_unary_complex.dispatch.h" 
  Enabled targets: X86_V3, baseline
Generating multi-targets for "loops_autovec.dispatch.h" 
  Enabled targets: X86_V3, baseline
Generating multi-targets for "loops_half.dispatch.h" 
  Enabled targets: AVX512_SPR, X86_V4, baseline
WARNING: Project targets '>=1.5.2' but uses feature deprecated since '1.3.0': Source file src/umath/svml/linux/avx512/svml_z0_acos_d_la.s in the 'objects' kwarg is not an object..
Generating multi-targets for "_simd.dispatch.h" 
  Enabled targets: X86_V3, X86_V4, baseline
```

## 런타임 디스패치

NumPy를 임포트하면 디스패치 가능한 기능 집합 중 사용 가능한 CPU 기능을 검색합니다. 환경 변수 `NPY_DISABLE_CPU_FEATURES`를 비활성화할 기능의 쉼표, 탭, 공백 구분 목록으로 설정해 이 검색을 제한할 수 있습니다.

예를 들어 `x86_64`에서 다음은 `X86_V4`를 비활성화합니다:

```python
NPY_DISABLE_CPU_FEATURES="X86_V4"
```

파싱에 실패하거나 해당 기능이 `cpu-dispatch` 빌드 옵션으로 활성화되지 않았으면 오류가 발생합니다. 빌드는 기능을 지원하지만 현재 CPU에서 사용할 수 없으면 대신 경고가 발생합니다.

## 디스패치된 함수 추적하기

Python 함수 `numpy.lib.introspect.opt_func_info`를 사용해 여러 최적화된 함수에 대해 어떤 CPU 대상이 활성화되어 있는지 알아낼 수 있습니다.

이 함수는 결과를 필터링하기 위한 두 개의 선택적 인수를 제공합니다.

1. `func_name` - 함수 이름을 좁히는 데 사용합니다
2. `signature` - 시그니처의 데이터 타입을 지정하는 데 사용합니다

예를 들면 다음과 같습니다:

```python
 >> func_info = numpy.lib.introspect.opt_func_info(func_name='add|abs', signature='float64|complex64')
 >> print(json.dumps(func_info, indent=2))
 {
  "absolute": {
    "dd": {
      "current": "baseline(X86_V2)",
      "available": "baseline(X86_V2)"
    },
    "Ff": {
      "current": "X86_V3",
      "available": "X86_V3 baseline(X86_V2)"
    },
    "Dd": {
      "current": "X86_V3",
      "available": "X86_V3 baseline(X86_V2)"
    }
  },
  "add": {
    "ddd": {
      "current": "X86_V3",
      "available": "X86_V3 baseline(X86_V2)"
    },
    "FFF": {
      "current": "X86_V3",
      "available": "X86_V3 baseline(X86_V2)"
    }
  }
}
```

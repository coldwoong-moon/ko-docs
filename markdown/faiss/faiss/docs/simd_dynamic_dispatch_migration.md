<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/faiss/docs/simd_dynamic_dispatch_migration.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# SIMD 동적 디스패치 이전 안내

## 개요

단일 명령 다중 데이터(Single Instruction, Multiple Data, SIMD)는 Faiss에서 많은 유형의
연산을 가속하기 위해 많이 사용됩니다. 여기에는 x86_64 CPU용 AVX2와 AVX512(여러 종류),
ARM CPU용 NEON과 SVE, RISC-V CPU용 RVV가 포함됩니다. SIMD 코드를
지원하지 않는 컴퓨터에서 실행하면 SIGILL(잘못된 명령어 시그널)로 비정상
종료하므로, 현재 컴퓨터에 맞는 구현을 선택하는 것이
중요합니다.

Faiss는 **일체형(monolithic) SIMD** 모델에서 **동적 디스패치(dynamic
dispatch)** 모델로 전환하고 있습니다. 새 코드는 동적 디스패치를 염두에 두고 작성해야 합니다.

아래에서는 AVX2를 계속 예로 사용하지만, 다른 SIMD 종류에도 똑같이
적용됩니다.

### 일체형 SIMD(레거시)

라이브러리 전체를 예를 들어 `-mavx2`로 컴파일하며, 이는 `__AVX2__`
매크로를 활성화합니다. AVX2에 명시적으로 최적화된 코드는 `#ifdef __AVX2__`로 보호합니다.
컴파일러가 AVX2를 사용해 스칼라 코드를 자동 벡터화할 수도 있습니다.

이 방식은 개발자에게 쉽지만, SIMD 수준(AVX2, AVX512, AVX512_SPR)마다 Faiss를
따로 컴파일해야 합니다. 클라이언트는 올바른 변형에
링크해야 합니다.

### 왜 그냥 런타임에 확인해서 분기하지 않나요?

다음 방법이 솔깃해 보일 수 있습니다.

```cpp
if (avx2_detected()) {
    // AVX2 intrinsics
} else {
    // scalar fallback
}
```

이는 동작하지 **않습니다**. 파일을 `-mavx2`로 컴파일하면 컴파일러가 스칼라
분기도 자동 벡터화하여 "대체" 경로에서도 AVX2 명령어를 내보냅니다. `-mavx2` 플래그는
특정 코드 블록이 아니라 *번역 단위 전체*(전처리 후의 `.cpp` 파일)에 대한 포괄적
허가이기 때문입니다. AVX2가 없는 컴퓨터에서 스칼라 분기는 SIGILL로 비정상 종료합니다.

참고: 코드 블록 하나에만 플래그를 설정하는 [방법이 있기는 합니다](https://gcc.gnu.org/onlinedocs/gcc/Function-Specific-Option-Pragmas.html).
하지만 이식성이 없습니다.

이 때문에 두 가지 요구 사항이 생깁니다.

1. SIMD 최적화 코드는 특정 플래그(`-mavx2`, `-mavx512f` 등)로 컴파일되는
    **별도의 컴파일 단위**에 있어야 합니다
2. 공통 코드는 자동 벡터화를 막기 위해 SIMD 플래그 **없이** 컴파일해야
    합니다

### 동적 디스패치(DD)

SIMD 코드는 특정 파일(예: `distances_avx2.cpp`)에 격리됩니다.
이 파일들만 `-mavx2`로 컴파일하고, 공통 파일에는 기준 플래그
(x86에서는 `-mpopcnt -msse4 -mno-avx -mno-avx2`, ARM에서는 특별한 플래그 없음)를 사용하므로
컴파일러가 실수로 AVX2 명령어를 내보낼 수 없습니다.

물론 이 함수들은 `__m256`이나 `float32x4_t` 같은 SIMD 전용 데이터 타입을
사용해서는 안 됩니다.

함수에는 `SIMDLevel` 템플릿 매개변수를 표시합니다(예:
`fvec_L2sqr<SIMDLevel::AVX2>`). 템플릿이 아닌 래퍼가 런타임에
`SIMDConfig::level`에 따라 디스패치합니다. 빡빡한 루프에서 호출마다 생기는 디스패치 오버헤드를
피하기 위해 [`with_simd_level`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/simd_dispatch.h#L135)은
코드 블록 전체에 대해 한 번만 디스패치합니다.

```cpp
with_simd_level([&]<SIMDLevel SL>() {
    for (size_t i = 0; i < n; i++) {
        distances[i] = fvec_L2sqr<SL>(query, vectors + i * d, d);
    }
});
```

DD 모드에서 빌드 시스템은 SIMD 번역 단위(TU)뿐 아니라 타깃의 **모든** 소스 파일에
`COMPILE_SIMD_AVX2`(와 다른 `COMPILE_SIMD_*` 정의)를 전달합니다.
덕분에 공통 TU의 디스패치 스위치에, 특수화가 다른 파일에 정의되어 있더라도
`fvec_L2sqr<SIMDLevel::AVX2>`를 참조하는
`case SIMDLevel::AVX2:`를 넣을 수 있습니다. `COMPILE_SIMD_*`
정의는 링커가 그 특수화를 찾을 것이라는 **링크 시점의
약속**입니다.

런타임에 SIMD 수준의 기본값은 사용할 수 있는 가장 높은 수준이지만,
`SIMDConfig::set_level`이나 환경 변수 `FAISS_SIMD_LEVEL`로
재정의할 수 있습니다(DD 모드 전용).

## 변환 레시피

모든 모듈 변환은 4단계 레시피를 따릅니다. 간단한 함수를 계속
예로 사용합니다.

### 1단계: SIMDLevel로 템플릿화하기

`#ifdef __AVX2__` 가드를 `#ifdef COMPILE_SIMD_AVX2`로 감싼 `template <SIMDLevel SL>`로 바꾸세요.

가능하면 원시 내장 함수(intrinsic) 타입(`__m256`, `float32x4x2_t`)도 이식 가능한 `simdlib` 래퍼
(`simd8float32`, `simd8uint32`)로 선택적으로 바꾸세요. 아래 simdlib 지원 범위에 관한
참고 사항을 보세요.

**변환 전:**

```cpp
// functions.h
void fvec_madd(size_t n, const float* a, float bf, const float* b, float* c);

// functions.cpp
void fvec_madd(size_t n, const float* a, float bf, const float* b, float* c) {
#ifdef __AVX2__
    // AVX2 implementation
#else
    for (size_t i = 0; i < n; i++)
        c[i] = a[i] + bf * b[i];
#endif
}
```

**변환 후:**

```cpp
// functions.h
#include <faiss/utils/simd_levels.h>

template <SIMDLevel SL>
void fvec_madd(size_t n, const float* a, float bf, const float* b, float* c);

// functions.cpp
// Non-template public API (dispatches at runtime in DD mode)
void fvec_madd(size_t n, const float* a, float bf, const float* b, float* c);
```


### 2단계: SIMD별 번역 단위로 나누기

SIMD 특수화를 ISA별 `.cpp` 파일로 옮기세요. 원래 파일에는
`NONE`(스칼라) 특수화와 디스패치 래퍼만 남습니다.

```cpp
// functions_avx2.cpp — compiled with -mavx2, only in builds with AVX2
#include "functions.h"
#include <immintrin.h>

template <>
void fvec_madd<SIMDLevel::AVX2>(
        size_t n, const float* a, float bf, const float* b, float* c) {
    // AVX2 intrinsics implementation
}
```

```cpp
// functions.cpp — compiled with baseline flags (no SIMD)
#include "functions.h"
#include <faiss/impl/simd_dispatch.h>

namespace faiss {

template <>
void fvec_madd<SIMDLevel::NONE>(
        size_t n, const float* a, float bf, const float* b, float* c) {
    for (size_t i = 0; i < n; i++)
        c[i] = a[i] + bf * b[i];
}

void fvec_madd(size_t n, const float* a, float bf, const float* b, float* c) {
    with_simd_level([&]<SIMDLevel SL>() {
        fvec_madd<SL>(n, a, bf, b, c);
    });
}

} // namespace faiss
```

**SIMD별 TU의 핵심 규칙:**

- 파일에 가드를 두지 마세요. `CMakeLists.txt`의 `FAISS_SIMD_AVX2_SRC`와
    `xplat.bzl`의 `SIMD_FILES`에 등록하세요(4단계). 빌드는
    이 파일을 AVX2 플래그로만, 그리고 `COMPILE_SIMD_AVX2`를 정의하는 빌드에서만
    컴파일합니다.
- `COMPILE_SIMD_*`는 빌드 시스템 정의이며, 링크할 때 특수화를 사용할 수 있을 것이라는
    **링크 시점의 약속**입니다. `__AVX2__`는 이 TU에서 내장 함수를 사용할 수 있다는
    컴파일러 정의입니다. SIMD TU에서는 둘 다 참이지만, DD 모드의 공통 TU에서는
    `COMPILE_SIMD_*`만 참입니다. 덕분에 공통 TU가 `fvec_madd<SIMDLevel::AVX2>`를
    정의하지 않고도 참조할 수 있습니다. `COMPILE_SIMD_AVX2`가 링커가 그것을
    찾을 것이라고 약속하기 때문입니다.
- SIMD 데이터 타입(`__m256`, `float32x4_t`)을 TU 경계 너머로 전달하지 마세요.
    공개 인터페이스는 일반 `float*`, `uint8_t*` 등을 사용합니다.

### 3단계: 디스패치 연결하기

**디스패치 경계**, 즉 핫 커널이나 팩토리 함수가 처음 호출되는 지점에서
`with_simd_level`을 사용하세요. 디스패치는 내부 루프 바깥에서 한 번
일어납니다.

객체(거리 계산기, 스캐너)를 반환하는 팩토리 함수에서는 `SIMDLevel`을 생성 시점에 템플릿 매개변수로 객체에 전달합니다.

```cpp
FlatCodesDistanceComputer* get_distance_computer() {
    return with_simd_level([&]<SIMDLevel SL>() -> FlatCodesDistanceComputer* {
        FlatCodesDistanceComputer * dc = new MyDistanceComputer<SL>();
        // ... configure ...
        return dc;
    });
}
```

**디스패치 마스크:** `with_simd_level`은 NONE + AVX2 + AVX512 +
ARM_NEON + RISCV_RVV 구현이 있다고 가정합니다. 함수에 사용할 수 있는 구현이 다른
부분집합이면, 사용 가능한 수준의 비트마스크와 함께
`with_selected_simd_levels<mask>`로 전달할 수 있습니다. 마스크에 없는
수준에서는 디스패치가 같은 아키텍처 계열의 바로 아래 수준으로
**내려갑니다**(x86: AVX512_SPR → AVX512_VPOPCNT →
AVX512 → AVX2 → NONE; ARM: ARM_SVE → ARM_NEON → NONE; RISC-V: RISCV_RVV → NONE.
아키텍처별 사슬은 서로 독립적입니다).

```cpp
// Only NONE, AVX2, and ARM_SVE implementations exist.
// AVX512 will fall through to AVX2; ARM_NEON will fall through to NONE.
constexpr int MY_LEVELS = (1 << int(SIMDLevel::NONE))
                        | (1 << int(SIMDLevel::AVX2))
                        | (1 << int(SIMDLevel::ARM_SVE));

with_selected_simd_levels<MY_LEVELS>([&]<SIMDLevel SL>() {
    my_kernel<SL>(...);
});
```

`simd_dispatch.h`에 미리 정의된 편의 마스크는 다음과 같습니다(언제든지
`(1 << int(SIMDLevel::X)) | ...`로 직접 만들 수 있습니다).

| 마스크 | 수준 | 용도 |
|---|---|---|
| `AVAILABLE_SIMD_LEVELS_NONE` | NONE만 | 스칼라 전용 함수 |
| `AVAILABLE_SIMD_LEVELS_AVX2_NEON` | NONE, AVX2, ARM_NEON | 256비트 `simdlib` 연산(`with_simd_level_256bit`) |
| `AVAILABLE_SIMD_LEVELS_BASE` | NONE, AVX2, AVX512, ARM_NEON, RISCV_RVV | 기본값(`with_simd_level`). ARM_NEON은 BASE의 일부입니다. aarch64에서 NEON은 필수이고 SVE는 선택적입니다 |
| `AVAILABLE_SIMD_LEVELS_BASE_WITH_VPOPCNT` | BASE + AVX512_VPOPCNT | VPOPCNTDQ만 필요한 커널(`with_simd_level_with_vpopcnt`) |
| `AVAILABLE_SIMD_LEVELS_BASE_WITH_SPR` | BASE + AVX512_SPR | SPR 기능 집합 전체가 필요한 커널 |
| `AVAILABLE_SIMD_LEVELS_BASE_WITH_SVE` | BASE + ARM_SVE | 전용 SVE 구현이 있는 함수(`with_simd_level_with_sve`) |
| `AVAILABLE_SIMD_LEVELS_ALL` | 모든 수준 | 식별/진단 함수 |

### 4단계: 빌드 시스템에 등록하기

새 소스 파일을 빌드 시스템에 추가하세요. (최상위 `CMakeLists.txt`가 아니라)
`faiss/CMakeLists.txt`를 편집하세요.

#### CMake

```cmake
set(FAISS_SIMD_AVX2_SRC
  # ... existing entries ...
  path/to/functions_avx2.cpp        # <-- add
)
set(FAISS_SIMD_AVX512_SRC
  # ... existing entries ...
  path/to/functions_avx512.cpp      # <-- add
)
set(FAISS_SIMD_NEON_SRC
  # ... existing entries ...
  path/to/functions_neon.cpp        # <-- add
)
set(FAISS_SIMD_SVE_SRC
  # ... existing entries ...
  path/to/functions_sve.cpp         # <-- add (if SVE implementation exists)
)
set(FAISS_SIMD_RVV_SRC
  # ... existing entries ...
  path/to/functions_rvv.cpp         # <-- add (if RVV implementation exists)
)
# Also add any new headers to FAISS_HEADERS
```

CMake에서 DD 모드를 활성화하려면 `FAISS_OPT_LEVEL=dd`로 구성하세요.

```bash
cmake -B build_dd -DFAISS_OPT_LEVEL=dd -DBUILD_TESTING=ON .
```

이렇게 하면 모든 SIMD 변형이 컴파일되어 들어 있고 런타임 디스패치가 활성화된
단일 `faiss` 라이브러리가 빌드됩니다. 수준별로 별도의 라이브러리를 빌드하는
일체형 모드(`avx2`, `avx512`, `generic`)와 비교해 보세요.

이전의 일체형 소스 파일이 `FAISS_SRC`에 있었다면 제거하세요.

#### Buck(Meta 내부용)

```python
# In xplat.bzl:
SIMD_FILES = {
    # ... existing entries ...
    "path/to/functions_avx2.cpp": (X86_64, AVX2),
    "path/to/functions_avx512.cpp": (X86_64, AVX512),
    "path/to/functions_neon.cpp": (AARCH64, ARM_NEON),
    "path/to/functions_rvv.cpp": (RISCV64, RISCV_RVV),
}
# Also add headers to header_files()
```

두 빌드 시스템은 동기화되어 있어야 합니다. 양쪽 모두에 서로를 참조하는
`# Keep in sync` 주석이 있습니다.

## 흔한 패턴

### ISA 수준 간의 공유 커널 코드

같은 커널 코드가 여러 ISA 수준에서 동작하면 ISA별 `.cpp` 파일 간에
공유할 수 있습니다. 때로는 공유 `-inl.h` 헤더로
이를 구현합니다. 핵심은 각 ISA별 TU가 공유 코드를 자신의 SIMD 플래그로
컴파일한다는 점입니다.
공유 `-inl.h`를 사용할 때는 각 ISA별 `.cpp`가 `-inl.h`를 포함하고, 어떤 템플릿을
인스턴스화할지 나타내는 매크로 `THE_SIMD_LEVEL`을 설정합니다.


### 템플릿 인스턴스화를 일으키는 두 가지 방법

ISA별 `.cpp` 파일은 컴파일러가 SIMD 전용 코드를 내보내게 해야 합니다.
코드베이스에서는 두 가지 패턴을 사용합니다.

**명시적 템플릿 인스턴스화**: 인스턴스화할 구체적인 타입/함수를 나열합니다.
알려진 템플릿 인수의 집합이 작을 때 사용합니다. 예는
[`approx_topk/avx2.cpp`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/approx_topk/avx2.cpp#L19-L23)를
참고하세요.

```cpp
// avx2.cpp
template struct HeapWithBucketsCMaxFloat<8, 3, SIMDLevel::AVX2>;
template struct HeapWithBucketsCMaxFloat<16, 2, SIMDLevel::AVX2>;
// ...
```

**매크로 기반 정의**: 수준 상수를 `#define`한 다음, 그 수준의 특수화를 찍어 내는
디스패치 헤더를 `#include`합니다. 서로 의존하는 많은 타입을 함께
인스턴스화해야 할 때 사용합니다. 예는
[`sq-avx2.cpp`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/scalar_quantizer/sq-avx2.cpp#L456-L457)와
[`distances_avx2.cpp`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/utils/simd_impl/distances_avx2.cpp#L12)를
참고하세요.

```cpp
// sq-avx2.cpp
#define THE_LEVEL_TO_DISPATCH SIMDLevel::AVX2
#include <faiss/impl/scalar_quantizer/sq-dispatch.h>

// distances_avx2.cpp
#define THE_SIMD_LEVEL SIMDLevel::AVX2
#include <faiss/utils/simd_impl/distances_autovec-inl.h>
```

### 공유 인라인 헤더를 통한 자동 벡터화

컴파일러의 자동 벡터화로 충분한 함수에서는, 공유 `-inl.h`의 스칼라 루프를
서로 다른 ISA 수준으로 컴파일할 수 있습니다.
`FAISS_PRAGMA_IMPRECISE_LOOP` 매크로는 표시된 루프에 fast-math 방식의 최적화를
활성화하여 자동 벡터화의 품질을 높입니다.

```cpp
// autovec-inl.h
template <SIMDLevel SL>
float fvec_L2sqr_autovec(const float* x, const float* y, size_t d) {
    float result = 0;
    FAISS_PRAGMA_IMPRECISE_LOOP
    for (size_t i = 0; i < d; i++) {
        float diff = x[i] - y[i];
        result += diff * diff;
    }
    return result;
}

// distances_avx2.cpp — compiled with -mavx2, auto-vectorizer uses AVX2
template <>
float fvec_L2sqr<SIMDLevel::AVX2>(...) {
    return fvec_L2sqr_autovec<SIMDLevel::AVX2>(...);
}
```

### simdlib 지원 범위

`simdlib` 래퍼(`simd8float32_tpl`,
`simd8uint32_tpl`)는 AVX2, AVX512, NEON에서 이식 가능한 256비트 연산과
512비트 연산을 제공합니다(128비트 NEON 레지스터 두 개를 256비트로
묶습니다).
**SVE나 RVV를 위한 simdlib는 없습니다**(`simdlib_sve.h`와 `simdlib_rvv.h`는
존재하지 않습니다). SVE(`svcntw()`를 통한 가변 길이 벡터)나
RVV(`__riscv_vsetvl*`를 통한 가변 길이 벡터)가 필요하면 원시 내장 함수를 사용하세요.
사용 예로는 `-inl.h` 파일이 있습니다

**포함 순서가 중요합니다.**
`-inl.h`에서 `simd8float32_tpl<SL>`의 ISA별 특수화가
보여야 합니다.

```cpp
// kernel-inl.h — shared kernel using simd8float32_tpl<SL>
template <size_t DIM, SIMDLevel SL>
void my_kernel(...) {
    using simd_float = simd8float32_tpl<SL>;
    // ... kernel using simd_float ...
}

// avx2.cpp
#include <faiss/impl/simdlib/simdlib_avx2.h>  // must come first
#include "kernel-inl.h"   // sees AVX2 specialization of simd8float32_tpl
// trigger instantiation here (see below)

// neon.cpp
#include <faiss/impl/simdlib/simdlib_neon.h>   // must come first
#include "kernel-inl.h"   // sees NEON specialization of simd8float32_tpl
// trigger instantiation here (see below)
```


## SIMD 가드 규칙

두 종류의 매크로가 SIMD 코드를 선택하며, `utils/simd_levels.h`가 이를 결합합니다.

| 매크로 | 정의하는 곳 | 의미 | 정의되는 범위 |
|---|---|---|---|
| `COMPILE_SIMD_<L>`(`COMPILE_SIMD_AVX2`, `COMPILE_SIMD_ARM_NEON`, ...) | Faiss 빌드 파일 | 라이브러리에 수준 L의 코드가 들어 있습니다. | `faiss` 타깃의 모든 파일. Faiss 밖의 코드에는 정의되지 않습니다. |
| `__AVX2__`, `__AVX512F__`, `__F16C__`, `__aarch64__`, `__ARM_FEATURE_SVE`, ... | 컴파일러 | 현재 파일에서 이 명령어를 사용할 수 있습니다. | 해당하는 플래그가 있는 파일만. |
| `FAISS_SIMD_TU(L)` | `utils/simd_levels.h` | 위의 두 가지가 모두 참입니다. | `simd_levels.h`를 포함하는 모든 파일. |

예: AVX512를 포함하는 x86 DD 빌드.

| 파일 | `COMPILE_SIMD_AVX512` | `__AVX512F__` | `FAISS_SIMD_TU(AVX512)` |
|---|---|---|---|
| `utils/distances.cpp`(공통 파일, 기준 플래그) | 정의됨 | 정의되지 않음 | 0 |
| `utils/simd_impl/distances_avx512.cpp`(수준별 파일) | 정의됨 | 정의됨 | 1 |
| Faiss 밖의 프로그램 | 정의되지 않음 | 정의되지 않음 | 0 |

규칙:

1. **수준별 코드**는 수준별 `.cpp` 파일(`*_avx512.cpp`,
    `*-neon.cpp`)에 두거나, 수준별 파일만 포함하고 이름에 수준이 들어 있는
    헤더(`hamming_computer-avx2.h`)에 둡니다. 이런 헤더에는
    가드가 없습니다. `.cpp` 파일은 `CMakeLists.txt`의 `FAISS_SIMD_<L>_SRC`와
    `xplat.bzl`의 `SIMD_FILES`에 등록하세요(RVV 파일: CMake만). `.cpp` 파일에는
    파일 전체 가드가 없습니다. 빌드는 이 파일을 L의 플래그로만, 그리고
    `COMPILE_SIMD_<L>`을 정의하는 빌드에서만 컴파일하므로 그런 가드는 항상
    참이기 때문입니다. 수준의 컴파일러 플래그는 런타임 감지가 확인하는
    범위를 넘어서는 안 됩니다.
2. **공통 코드**는 `COMPILE_SIMD_<L>`을 수준별 코드를 선언, 참조, 디스패치하는 데에만
    사용하며, 내장 함수를 감싸는 데에는 절대 사용하지 않습니다. 모든 수준별
    특수화는 `COMPILE_SIMD_<L>` 아래 헤더에 선언하세요. 예:
    `fp16_kernels.h`는 `fp16_madd<SIMDLevel::AVX512>`를
    `COMPILE_SIMD_AVX512` 아래에서만 선언합니다. 이 가드가 없으면
    `fp16_kernels_avx512.cpp`가 없는 빌드는 링크되지 않습니다. `__AVX512F__`를 사용하면 공통 파일은
    선언을 전혀 보지 못하므로 디스패치가 AVX512 커널을 절대 사용하지 않습니다.
    `tests/test_simd_registry.py`의 `COMPILE_SIMD_FILES`에 있는 공통 파일만
    `COMPILE_SIMD_<L>`을 검사합니다. 파일은 검토를 거친 뒤에만 거기에 추가하세요.
3. **대체**는 디스패치 마스크로만 합니다. AVX512 컴퓨터가 AVX2 버전을 사용하게 하려면
    마스크에서 AVX512를 빼세요(예:
    `AVAILABLE_SIMD_LEVELS_BASE_NO_AVX512`). 전달용 특수화를
    작성하지 마세요. 공통 코드는 `foo<SINGLE_SIMD_LEVEL>`이 아니라
    `with_simd_level`과 `with_selected_simd_levels`를 통해서만 수준별 코드에
    도달합니다.
4. **공통 파일이 포함하는 헤더의 수준 코드**는 `#if FAISS_SIMD_TU(L)`을
    사용합니다. 예를 들어 `kernels_simd512.h`의
    `#if FAISS_SIMD_TU(AVX512)`가 있습니다. SIMD 기능에 대한 원시 컴파일러 매크로는
    `tests/test_simd_registry.py`에 나열된 헤더에서만 허용됩니다. 예: `fp16.h`는
    `__F16C__`를 사용하므로 AVX2 파일(`-mf16c`)은 F16C 명령어를, 공통
    파일은 일반 C를 얻습니다.
5. **링키지.** 링커는 인라인 함수나 템플릿 함수의 사본을 하나만 유지합니다.
    플래그가 다른 파일이 한 이름으로 서로 다른 코드를 컴파일하면, 기준
    호출자가 AVX2나 AVX-512 명령어를 실행할 수 있습니다. 따라서 파일마다 코드가 다른
    함수는 내부 링키지(`static inline`이나 익명
    네임스페이스)를 갖거나, 그 수준의 파일만 인스턴스화하는 `SIMDLevel` 템플릿 매개변수를
    가져야 합니다. 이는 그런 코드를 인라인하는 모든 외부 링키지 함수와
    다음 경우에도 적용됩니다.

    - 기본 가상 함수는 헤더가 아니라 공통 `.cpp` 파일에
        정의합니다. 예: `DistanceComputer::distances_batch_4`.
    - 수준별 코드의 표준 컨테이너에는 수준마다 다른 요소 타입이나
        해시 타입을 사용합니다. 예: `ReservoirHandler::Reservoir`.
6. SIMD 수준이 아닌 **아키텍처 코드**(프리페치, CPU 감지)는
    `__x86_64__`/`_M_X64` 또는 `__aarch64__`를 사용합니다. 분기는 그 코드가 다른 분기와
    다를 때에만 유지하세요. 내장 함수가 없는 코드를 감싼 `__aarch64__`는
    이 규칙에서 아키텍처 코드입니다.
7. **더 높은 수준에는 전체 대체 사슬이** 같은 빌드에 있어야 합니다:
    AVX512_SPR → AVX512_VPOPCNT → AVX512 → AVX2, 그리고 ARM_SVE → ARM_NEON. 빌드
    파일이 이를 처리합니다. 사용자는 `FAISS_OPT_LEVEL`이나 Buck의 동적
    디스패치 설정만 선택합니다.

`tests/test_simd_registry.py`는 규칙 1, 2, 4와, CMake와 Buck이 같은 수준별 파일을
나열하는지 확인합니다.

## 핵심 원칙

1. **정적 디스패치에는 오버헤드가 없습니다.** 정적 모드에서 `with_simd_level`은
    직접 호출로 컴파일됩니다. 스위치도 간접 참조도 없습니다.

2. **파일별 SIMD 플래그.** SIMD TU에만 `-mavx2` 등을 사용합니다. 공통 파일에는
    SIGILL을 일으킬 수 있는 자동 벡터화를 막기 위해 기준 플래그를 사용합니다.

3. **컴파일러 매크로보다 `COMPILE_SIMD_*`.** 디스패치 가드에는
    `__AVX2__`(컴파일러 기능 감지) 대신 `COMPILE_SIMD_AVX2`(빌드 시스템 제어)를
    사용하고, 공유 헤더의 수준 코드에는 `FAISS_SIMD_TU(L)`을 사용하세요.
    [SIMD 가드 규칙](#simd-guard-rules)을 참고하세요.

4. **루프 바깥에서 한 번만 디스패치하세요.** 팩토리/생성자 경계에서
    `with_simd_level`을 호출하세요. 생성된 객체는 `SIMDLevel`을 컴파일 시점
    템플릿 매개변수로 지닙니다.

5. **가변 너비 SIMD는 고정 너비 simdlib가 아닙니다.** SVE와 RVV는
    가변 너비 아키텍처입니다. 명시적 선택자가 지원되는 고정 너비 대체 구현으로
    매핑하지 않는 한 `with_simd_level_256bit`, `with_simd_level_512bit`,
    `simd8float32_tpl` 같은 고정 너비 도우미를 거치게 하지
    마세요.

6. **비공개 디스패치 장치.** `simd_dispatch.h`는 내부용입니다. 공개 헤더에
    포함하지 마세요. 공개 API는 `utils/simd_levels.h`의 `SIMDConfig`와
    `SIMDLevel`입니다.

7. **빌드 시스템 일치.** 모든 변경은 CMakeLists.txt와 Buck의 xplat.bzl
    양쪽에 반영해야 합니다. `tests/test_simd_registry.py`가 수준별 파일
    목록을 확인합니다.

## 변환 방식

동적 디스패치로의 변환은 몇 달에 걸쳐 점진적으로 진행됩니다. 그 과정에서
정적 디스패치는 계속 동작해야 하며 성능 저하가 없어야 합니다.

`SINGLE_SIMD_LEVEL`은
[`simd_levels.h`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/utils/simd_levels.h#L33-L48)의
컴파일 시점 상수로, 정적 모드에서는 컴파일되어 들어간 SIMD 수준과 같고, DD 모드에서는
x86에서 `NONE`, ARM에서 `ARM_NEON`과 같습니다. DD 이전 코드가 DD 모드에서 그대로
컴파일되게 하는 이전용 임시 장치로 존재합니다. 변환된 DD 코드는 기본 템플릿 매개변수에
의존하지 말고 `with_simd_level` 디스패치를 사용해야 합니다.


## 변환된 모듈

| 모듈 | SIMD별 파일 | 핵심 패턴 |
|---|---|---|
| 거리 함수 | [`distances_avx2.cpp#L12`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/utils/simd_impl/distances_avx2.cpp#L12-L14) | `THE_SIMD_LEVEL` + 공유 `-inl.h`를 통한 자동 벡터화 |
| PQ 코드 거리 | [`pq_code_distance-avx2.cpp#L164`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/pq_code_distance/pq_code_distance-avx2.cpp#L164-L165) | 디스패치 단위로서의 구조체 템플릿 |
| ScalarQuantizer | [`sq-avx2.cpp#L456`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/scalar_quantizer/sq-avx2.cpp#L456-L457) | X 매크로 디스패치 헤더(`sq-dispatch.h`) |
| PQ4 고속 스캔 | [`impl-avx2.cpp#L10`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/fast_scan/impl-avx2.cpp#L10-L12) | `THE_LEVEL_TO_DISPATCH` + 스캐너 디스패치 |
| 근사 상위 k개 | [`approx_topk/avx2.cpp#L19`](https://github.com/facebookresearch/faiss/blob/645a742b5/faiss/impl/approx_topk/avx2.cpp#L19-L23) | `simdlib` 기반 클래스의 명시적 템플릿 인스턴스화 |

## 테스트

DD 문제를 잡아내려면 여러 모드로 빌드하고 테스트하세요.

### CMake

```bash
# Build with dynamic dispatch
cmake -B build_dd -DFAISS_OPT_LEVEL=dd -DBUILD_TESTING=ON .
cmake --build build_dd -j$(nproc)

# Run C++ tests
cd build_dd && ctest --output-on-failure

# Verify dispatch at different levels (DD mode only)
FAISS_SIMD_LEVEL=NONE ctest --output-on-failure
FAISS_SIMD_LEVEL=AVX2 ctest --output-on-failure
FAISS_SIMD_LEVEL=RISCV_RVV ctest --output-on-failure

# Also build/test static modes for comparison
cmake -B build_avx2 -DFAISS_OPT_LEVEL=avx2 -DBUILD_TESTING=ON .
cmake --build build_avx2 -j$(nproc) && cd build_avx2 && ctest --output-on-failure
```

RVV의 경우 `riscv64`에서 빌드하거나 RISC-V 플래그로 크로스 빌드하고, 그 결과로 나온
테스트를 하드웨어나 벡터 지원이 활성화된 QEMU에서 실행하세요. 예:
`QEMU_CPU=rv64,v=true`.

### Buck(내부용)

```bash
# Static (default AVX2)
buck2 build fbcode//faiss:faiss
buck2 test fbcode//faiss/tests:test_your_module

# Dynamic Dispatch
buck2 build -c faiss.dynamic_dispatch=true fbcode//faiss:faiss
buck2 test -c faiss.dynamic_dispatch=true fbcode//faiss/tests:test_your_module
```

### 흔한 함정

- SIMD 파일을 한 소스 목록에 추가하고 다른 목록에는 추가하는 것을 잊음(예:
    `FAISS_SIMD_AVX2_SRC`에는 추가하고 ARM용 `FAISS_SIMD_NEON_SRC`에는 추가하지 않음). 빠진
    아키텍처에서 링커 오류가 발생합니다.
- 디스패치 가드에 `#ifdef COMPILE_SIMD_AVX2` 대신 `#ifdef __AVX2__`를
    사용함. `__AVX2__`는 공통 TU가 아니라 `-mavx2`로 컴파일되는 TU에서만
    정의되므로 DD 모드에서 SIMD 코드가 조용히 사라집니다.
- `NONE` 특수화를 잊음. 스칼라/일반 빌드에서 링커 오류가
    발생합니다.
- 경계에서 한 번이 아니라 핫 루프 안에서 디스패치함. `SIMDConfig::level`에 대한 스위치에서
    측정 가능한 오버헤드가 생깁니다.
- CMake의 기본값 `FAISS_OPT_LEVEL=generic`으로 빌드하고 DD가 활성화되었다고
    생각함. generic 모드에는 SIMD도 디스패치도 없습니다.
    `FAISS_OPT_LEVEL=dd`를 명시적으로 사용하세요.
- SVE나 RVV를 고정 너비 `simdlib` 백엔드로 취급함. 이들은
    가변 너비 ISA이며, 고정 너비 도우미 경로에는 원시 내장 함수 구현이나 명시적 스칼라
    대체 구현이 필요합니다.

<!-- 원문: https://numpy.org/doc/stable/reference/simd/how-it-works.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# CPU 디스패처는 어떻게 동작하나요?

NumPy 디스패처는 다중 소스 컴파일에 기반합니다. 즉 특정 소스를 서로 다른 컴파일러 플래그와, 코드 경로에 영향을 주는 서로 다른 **C** 정의로 여러 번 컴파일합니다. 이를 통해 필요한 최적화에 따라 컴파일된 각 오브젝트에 특정 명령어 집합을 활성화하고, 마지막으로 반환된 오브젝트들을 함께 링크합니다.

![../../../../../numpy/_images/opt-infra.png.webp](../../../../numpy/_images/opt-infra.png.webp)

이 메커니즘은 모든 컴파일러를 지원하며 컴파일러별 확장이 필요하지 않지만, 동시에 일반적인 컴파일에 몇 가지 단계를 추가합니다. 이 단계는 다음과 같이 설명할 수 있습니다.

## 1- 구성

위에서 설명한 대로, 사용자가 소스 파일 빌드를 시작하기 전에 두 가지 명령 인수로 필요한 최적화를 구성합니다.

- `--cpu-baseline`: 필요한 최적화의 최소 집합입니다.
- `--cpu-dispatch`: 디스패치되는 추가 최적화 집합입니다.

## 2- 환경 탐색

이 부분에서는 컴파일러와 플랫폼 아키텍처를 확인하고, 재빌드 속도를 높이기 위해 일부 중간 결과를 캐시합니다.

## 3- 요청된 최적화 검증

요청된 최적화를 컴파일러로 시험해, 그중 컴파일러가 무엇을 지원할 수 있는지 확인합니다.

## 4- 기본 구성 헤더 생성

생성된 헤더 `_cpu_dispatch.h`에는 이전 단계에서 검증된 필요한 최적화에 대한 명령어 집합의 모든 정의와 헤더가 들어 있습니다.

또한 NumPy의 Python 수준 모듈 어트리뷰트 `__cpu_baseline__`과 `__cpu_dispatch__`를 정의하는 데 사용되는 추가 C 정의도 들어 있습니다.

**이 헤더에는 무엇이 들어 있나요?**

이 예제 헤더는 X86 머신에서 gcc로 동적으로 생성된 것입니다. 컴파일러는 `--cpu-baseline="sse sse2 sse3"`와 `--cpu-dispatch="ssse3 sse41"`을 지원하며, 결과는 아래와 같습니다.

```c
// The header should be located at numpy/numpy/_core/src/common/_cpu_dispatch.h
/**NOTE
 ** C definitions prefixed with "NPY_HAVE_" represent
 ** the required optimizations.
 **
 ** C definitions prefixed with 'NPY__CPU_TARGET_' are protected and
 ** shouldn't be used by any NumPy C sources.
 */
/******* baseline features *******/
/** SSE **/
#define NPY_HAVE_SSE 1
#include <xmmintrin.h>
/** SSE2 **/
#define NPY_HAVE_SSE2 1
#include <emmintrin.h>
/** SSE3 **/
#define NPY_HAVE_SSE3 1
#include <pmmintrin.h>

/******* dispatch-able features *******/
#ifdef NPY__CPU_TARGET_SSSE3
  /** SSSE3 **/
  #define NPY_HAVE_SSSE3 1
  #include <tmmintrin.h>
#endif
#ifdef NPY__CPU_TARGET_SSE41
  /** SSE41 **/
  #define NPY_HAVE_SSE41 1
  #include <smmintrin.h>
#endif
```

**기준 기능**은 `--cpu-baseline`으로 구성한 필요한 최적화의 최소 집합입니다. 전처리기 가드가 없고 항상 켜져 있으므로 어떤 소스에서든 사용할 수 있습니다.

그렇다면 NumPy의 인프라가 기준 기능의 컴파일러 플래그를 모든 소스에 전달한다는 뜻인가요?

물론 그렇습니다. 그러나 [디스패치 가능한 소스](#dispatchable-sources)는 다르게 처리됩니다.

사용자가 빌드할 때 특정 **기준 기능**을 지정했지만 런타임에 머신이 그 기능조차 지원하지 않으면 어떻게 되나요? 컴파일된 코드가 이 정의들 중 하나를 통해 호출되거나, 제공된 명령줄 컴파일러 플래그에 따라 컴파일러 자체가 특정 코드 조각을 자동 생성/벡터화했을 수도 있을까요?

NumPy 모듈을 로드하는 동안 이러한 동작을 감지하는 검증 단계가 있습니다. 이 단계는 사용자에게 알리기 위해 Python 런타임 오류를 발생시킵니다. 이는 CPU가 잘못된 명령어 오류에 이르러 세그멘테이션 오류를 일으키는 것을 막기 위한 것입니다.

**디스패치 가능한 기능**은 `--cpu-dispatch`로 구성한, 디스패치되는 추가 최적화 집합입니다. 이 기능은 기본적으로 활성화되지 않으며, 항상 `NPY__CPU_TARGET_` 접두사가 붙은 다른 C 정의로 보호됩니다. C 정의 `NPY__CPU_TARGET_`은 **디스패치 가능한 소스** 안에서만 활성화됩니다.

## 5- 디스패치 가능한 소스와 구성 문

디스패치 가능한 소스는 서로 다른 컴파일러 플래그와 서로 다른 **C** 정의로 여러 번 컴파일할 수 있는 특수한 **C** 파일입니다. 이들은 코드 경로에 영향을 주어, “**구성 문**”에 따라 컴파일된 각 오브젝트에 특정 명령어 집합을 활성화합니다. 구성 문은 각 디스패치 가능한 소스의 맨 위에 **C** 주석`(/**/)` 사이에 선언해야 하며 특수 표시 **@targets**로 시작해야 합니다. 동시에, 명령 인수 `--disable-optimization`으로 최적화가 비활성화된 경우 디스패치 가능한 소스는 일반 **C** 소스로 취급됩니다.

**구성 문이란 무엇인가요?**

구성 문은 디스패치 가능한 소스에 필요한 최적화를 결정하기 위해 함께 결합된 일종의 키워드입니다.

예:

```c
/*@targets avx2 avx512f vsx2 vsx3 asimd asimdhp */
// C code
```

키워드는 주로 `--cpu-dispatch`로 구성한 추가 최적화를 나타내지만, 다음과 같은 다른 옵션을 나타낼 수도 있습니다.

- 대상 그룹: 디스패치 가능한 소스 외부에서 필요한 최적화를 관리하는 데 사용하는, 미리 구성된 구성 문입니다.
- 정책: 기본 동작을 바꾸거나 컴파일러가 특정 작업을 수행하도록 강제하는 데 사용하는 옵션 모음입니다.
- “baseline”: `--cpu-baseline`으로 구성한 최소 최적화를 나타내는 고유한 키워드입니다

**Numpy의 인프라는 디스패치 가능한 소스를 네 단계로 처리합니다**:

- **(A) 인식**: 소스 템플릿이나 F2PY와 마찬가지로, 디스패치 가능한 소스에는 C 디스패치 가능 소스 파일임을 표시하는 특수 확장자 `*.dispatch.c`가 필요하며, C++의 경우 `*.dispatch.cpp` 또는 `*.dispatch.cxx`가 필요합니다. **참고**: C++는 아직 지원되지 않습니다.
- **(B) 파싱과 검증**: 이 단계에서는 이전 단계에서 걸러진 디스패치 가능한 소스를 하나씩 각각의 구성 문에 따라 파싱하고 검증해 필요한 최적화를 결정합니다.
- **(C) 래핑**: 이것은 NumPy의 인프라가 취하는 접근 방식으로, 코드 경로에 영향을 주는 서로 다른 **C** 정의와 플래그로 단일 소스를 여러 번 컴파일하기에 충분히 유연하다는 것이 입증되었습니다. 이 과정은 추가 최적화와 관련된 필요한 최적화마다 임시 **C** 소스를 생성하는 방식으로 이루어집니다. 이 임시 소스에는 **C** 정의의 선언이 들어 있으며, **C** 지시문 **#include**를 통해 해당 소스를 포함합니다. 더 명확히 이해하려면 AVX512F에 대한 다음 코드를 살펴보세요.

  ```c
  /*
   * this definition is used by NumPy utilities as suffixes for the
   * exported symbols
   */
  #define NPY__CPU_TARGET_CURRENT AVX512F
  /*
   * The following definitions enable
   * definitions of the dispatch-able features that are defined within the main
   * configuration header. These are definitions for the implied features.
   */
  #define NPY__CPU_TARGET_SSE
  #define NPY__CPU_TARGET_SSE2
  #define NPY__CPU_TARGET_SSE3
  #define NPY__CPU_TARGET_SSSE3
  #define NPY__CPU_TARGET_SSE41
  #define NPY__CPU_TARGET_POPCNT
  #define NPY__CPU_TARGET_SSE42
  #define NPY__CPU_TARGET_AVX
  #define NPY__CPU_TARGET_F16C
  #define NPY__CPU_TARGET_FMA3
  #define NPY__CPU_TARGET_AVX2
  #define NPY__CPU_TARGET_AVX512F
  // our dispatch-able source
  #include "/the/absolute/path/of/hello.dispatch.c"
  ```
- **(D) 디스패치 가능한 구성 헤더**: 인프라는 디스패치 가능한 각 소스에 대해 구성 헤더를 생성합니다. 이 헤더에는 주로 생성된 오브젝트를 식별하는 데 사용되는 두 개의 추상 **C** 매크로가 들어 있으며, 이를 통해 어떤 **C** 소스에서든 생성된 오브젝트의 특정 심볼을 런타임에 디스패치할 수 있습니다. 전방 선언에도 사용됩니다.

  생성된 헤더의 이름은 디스패치 가능한 소스의 이름에서 확장자를 제외하고 `.h`로 바꾼 것입니다. 예를 들어 `hello.dispatch.c`라는 디스패치 가능한 소스가 있고 그 내용이 다음과 같다고 가정해 봅시다.

  ```c
  // hello.dispatch.c
  /*@targets baseline sse42 avx512f */
  #include <stdio.h>
  #include "numpy/utils.h" // NPY_CAT, NPY_TOSTR

  #ifndef NPY__CPU_TARGET_CURRENT
    // wrapping the dispatch-able source only happens to the additional optimizations
    // but if the keyword 'baseline' provided within the configuration statements,
    // the infrastructure will add extra compiling for the dispatch-able source by
    // passing it as-is to the compiler without any changes.
    #define CURRENT_TARGET(X) X
    #define NPY__CPU_TARGET_CURRENT baseline // for printing only
  #else
    // since we reach to this point, that's mean we're dealing with
      // the additional optimizations, so it could be SSE42 or AVX512F
    #define CURRENT_TARGET(X) NPY_CAT(NPY_CAT(X, _), NPY__CPU_TARGET_CURRENT)
  #endif
  // Macro 'CURRENT_TARGET' adding the current target as suffix to the exported symbols,
  // to avoid linking duplications, NumPy already has a macro called
  // 'NPY_CPU_DISPATCH_CURFX' similar to it, located at
  // numpy/numpy/_core/src/common/npy_cpu_dispatch.h
  // NOTE: we tend to not adding suffixes to the baseline exported symbols
  void CURRENT_TARGET(simd_whoami)(const char *extra_info)
  {
      printf("I'm " NPY_TOSTR(NPY__CPU_TARGET_CURRENT) ", %s\n", extra_info);
  }
  ```

  이제 **hello.dispatch.c**를 소스 트리에 추가했다고 가정하면, 인프라는 소스 트리의 모든 소스에서 접근할 수 있는 **hello.dispatch.h**라는 임시 구성 헤더를 생성하며, 그 내용은 다음과 같아야 합니다.

  ```c
  #ifndef NPY__CPU_DISPATCH_EXPAND_
    // To expand the macro calls in this header
      #define NPY__CPU_DISPATCH_EXPAND_(X) X
  #endif
  // Undefining the following macros, due to the possibility of including config headers
  // multiple times within the same source and since each config header represents
  // different required optimizations according to the specified configuration
  // statements in the dispatch-able source that derived from it.
  #undef NPY__CPU_DISPATCH_BASELINE_CALL
  #undef NPY__CPU_DISPATCH_CALL
  // nothing strange here, just a normal preprocessor callback
  // enabled only if 'baseline' specified within the configuration statements
  #define NPY__CPU_DISPATCH_BASELINE_CALL(CB, ...) \
    NPY__CPU_DISPATCH_EXPAND_(CB(__VA_ARGS__))
  // 'NPY__CPU_DISPATCH_CALL' is an abstract macro is used for dispatching
  // the required optimizations that specified within the configuration statements.
  //
  // @param CHK, Expected a macro that can be used to detect CPU features
  // in runtime, which takes a CPU feature name without string quotes and
  // returns the testing result in a shape of boolean value.
  // NumPy already has macro called "NPY_CPU_HAVE", which fits this requirement.
  //
  // @param CB, a callback macro that expected to be called multiple times depending
  // on the required optimizations, the callback should receive the following arguments:
  //  1- The pending calls of @param CHK filled up with the required CPU features,
  //     that need to be tested first in runtime before executing call belong to
  //     the compiled object.
  //  2- The required optimization name, same as in 'NPY__CPU_TARGET_CURRENT'
  //  3- Extra arguments in the macro itself
  //
  // By default the callback calls are sorted depending on the highest interest
  // unless the policy "$keep_sort" was in place within the configuration statements
  // see "Dive into the CPU dispatcher" for more clarification.
  #define NPY__CPU_DISPATCH_CALL(CHK, CB, ...) \
    NPY__CPU_DISPATCH_EXPAND_(CB((CHK(AVX512F)), AVX512F, __VA_ARGS__)) \
    NPY__CPU_DISPATCH_EXPAND_(CB((CHK(SSE)&&CHK(SSE2)&&CHK(SSE3)&&CHK(SSSE3)&&CHK(SSE41)), SSE41, __VA_ARGS__))
  ```

  위 내용을 바탕으로 구성 헤더를 사용하는 예는 다음과 같습니다.

  ```c
  // NOTE: The following macros are only defined for demonstration purposes only.
  // NumPy already has a collections of macros located at
  // numpy/numpy/_core/src/common/npy_cpu_dispatch.h, that covers all dispatching
  // and declarations scenarios.

  #include "numpy/npy_cpu_features.h" // NPY_CPU_HAVE
  #include "numpy/utils.h" // NPY_CAT, NPY_EXPAND

  // An example for setting a macro that calls all the exported symbols at once
  // after checking if they're supported by the running machine.
  #define DISPATCH_CALL_ALL(FN, ARGS) \
      NPY__CPU_DISPATCH_CALL(NPY_CPU_HAVE, DISPATCH_CALL_ALL_CB, FN, ARGS) \
      NPY__CPU_DISPATCH_BASELINE_CALL(DISPATCH_CALL_BASELINE_ALL_CB, FN, ARGS)
  // The preprocessor callbacks.
  // The same suffixes as we define it in the dispatch-able source.
  #define DISPATCH_CALL_ALL_CB(CHECK, TARGET_NAME, FN, ARGS) \
    if (CHECK) { NPY_CAT(NPY_CAT(FN, _), TARGET_NAME) ARGS; }
  #define DISPATCH_CALL_BASELINE_ALL_CB(FN, ARGS) \
    FN NPY_EXPAND(ARGS);

  // An example for setting a macro that calls the exported symbols of highest
  // interest optimization, after checking if they're supported by the running machine.
  #define DISPATCH_CALL_HIGH(FN, ARGS) \
    if (0) {} \
      NPY__CPU_DISPATCH_CALL(NPY_CPU_HAVE, DISPATCH_CALL_HIGH_CB, FN, ARGS) \
      NPY__CPU_DISPATCH_BASELINE_CALL(DISPATCH_CALL_BASELINE_HIGH_CB, FN, ARGS)
  // The preprocessor callbacks
  // The same suffixes as we define it in the dispatch-able source.
  #define DISPATCH_CALL_HIGH_CB(CHECK, TARGET_NAME, FN, ARGS) \
    else if (CHECK) { NPY_CAT(NPY_CAT(FN, _), TARGET_NAME) ARGS; }
  #define DISPATCH_CALL_BASELINE_HIGH_CB(FN, ARGS) \
    else { FN NPY_EXPAND(ARGS); }

  // NumPy has a macro called 'NPY_CPU_DISPATCH_DECLARE' can be used
  // for forward declarations any kind of prototypes based on
  // 'NPY__CPU_DISPATCH_CALL' and 'NPY__CPU_DISPATCH_BASELINE_CALL'.
  // However in this example, we just handle it manually.
  void simd_whoami(const char *extra_info);
  void simd_whoami_AVX512F(const char *extra_info);
  void simd_whoami_SSE41(const char *extra_info);

  void trigger_me(void)
  {
      // bring the auto-generated config header
      // which contains config macros 'NPY__CPU_DISPATCH_CALL' and
      // 'NPY__CPU_DISPATCH_BASELINE_CALL'.
      // it is highly recommended to include the config header before executing
    // the dispatching macros in case if there's another header in the scope.
      #include "hello.dispatch.h"
      DISPATCH_CALL_ALL(simd_whoami, ("all"))
      DISPATCH_CALL_HIGH(simd_whoami, ("the highest interest"))
      // An example of including multiple config headers in the same source
      // #include "hello2.dispatch.h"
      // DISPATCH_CALL_HIGH(another_function, ("the highest interest"))
  }
  ```

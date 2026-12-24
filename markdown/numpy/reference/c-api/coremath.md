<!-- 원문: https://numpy.org/doc/stable/reference/c-api/coremath.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 핵심 수학 라이브러리

이 라이브러리에는 수학 관련 C99 기능이 대부분 들어 있으며, C99가 잘 지원되지 않는 플랫폼에서 사용할 수 있습니다. 핵심 수학 함수는 `npy_*` 접두사를 제외하면 C99 함수와 API가 같습니다.

사용할 수 있는 함수는 `<numpy/npy_math.h>`에 정의되어 있습니다. 확실하지 않으면 이 헤더를 참고하세요.

참고

(시간이 지나면서 컴파일러의 C99 호환성이 개선되었으므로) `npymath`를 더 작게 만들고, 더 쉽게 자신의 소스에 포함하거나(vendor) 헤더 전용 의존성으로 사용할 수 있게 하려는 노력이 진행 중입니다. 그렇게 되면 다운스트림 패키지나 최종 사용자가 사용하는 컴파일러와 일치하지 않을 수 있는 컴파일러로 빌드한 정적 라이브러리를 배포할 때 생기는 문제를 피할 수 있습니다. 자세한 내용은 [gh-20880](https://github.com/numpy/numpy/issues/20880)을 참고하세요.

## 부동 소수점 분류

**NPY_NAN**
  이 매크로는 NaN(Not a Number)으로 정의되며, 부호 비트가 설정되지 않은 것(‘양의’ NaN)이 보장됩니다. 대응하는 단정밀도 및 확장 정밀도 매크로는 접미사 F와 L을 붙여 사용할 수 있습니다.

**NPY_INFINITY**
  이 매크로는 양의 무한대로 정의됩니다. 대응하는 단정밀도 및 확장 정밀도 매크로는 접미사 F와 L을 붙여 사용할 수 있습니다.

**NPY_PZERO**
  이 매크로는 양의 0으로 정의됩니다. 대응하는 단정밀도 및 확장 정밀도 매크로는 접미사 F와 L을 붙여 사용할 수 있습니다.

**NPY_NZERO**
  이 매크로는 음의 0(즉 부호 비트가 설정된 0)으로 정의됩니다. 대응하는 단정밀도 및 확장 정밀도 매크로는 접미사 F와 L을 붙여 사용할 수 있습니다.

**npy_isnan(x)**
  C99 isnan의 별칭입니다. 단정밀도, 배정밀도, 확장 정밀도에서 동작하며, x가 NaN이면 0이 아닌 값을 반환합니다.

**npy_isfinite(x)**
  C99 isfinite의 별칭입니다. 단정밀도, 배정밀도, 확장 정밀도에서 동작하며, x가 NaN도 무한대도 아니면 0이 아닌 값을 반환합니다.

**npy_isinf(x)**
  C99 isinf의 별칭입니다. 단정밀도, 배정밀도, 확장 정밀도에서 동작하며, x가 무한대(양 또는 음)이면 0이 아닌 값을 반환합니다.

**npy_signbit(x)**
  C99 signbit의 별칭입니다. 단정밀도, 배정밀도, 확장 정밀도에서 동작하며, x의 부호 비트가 설정되어 있으면(즉 음수이면) 0이 아닌 값을 반환합니다.

**npy_copysign(x, y)**
  C99 copysign의 별칭입니다. y와 부호가 같은 x를 반환합니다. inf와 nan을 포함한 모든 값에서 동작합니다. 단정밀도와 확장 정밀도는 접미사 f와 l을 붙여 사용할 수 있습니다.

## 유용한 수학 상수

다음 수학 상수는 `npy_math.h`에서 사용할 수 있습니다. 단정밀도와 확장 정밀도도 각각 접미사 `f`와 `l`을 붙여 사용할 수 있습니다.

**NPY_E**
  자연로그의 밑(\(e\))입니다.

**NPY_LOG2E**
  밑이 2인 오일러 상수의 로그(\(\frac{\ln(e)}{\ln(2)}\))입니다.

**NPY_LOG10E**
  밑이 10인 오일러 상수의 로그(\(\frac{\ln(e)}{\ln(10)}\))입니다.

**NPY_LOGE2**
  2의 자연로그(\(\ln(2)\))입니다.

**NPY_LOGE10**
  10의 자연로그(\(\ln(10)\))입니다.

**NPY_PI**
  파이(\(\pi\))입니다.

**NPY_PI_2**
  파이를 2로 나눈 값(\(\frac{\pi}{2}\))입니다.

**NPY_PI_4**
  파이를 4로 나눈 값(\(\frac{\pi}{4}\))입니다.

**NPY_1_PI**
  파이의 역수(\(\frac{1}{\pi}\))입니다.

**NPY_2_PI**
  파이의 역수에 2를 곱한 값(\(\frac{2}{\pi}\))입니다.

**NPY_EULER**
  **오일러 상수입니다.**
    \(\lim_{n\rightarrow\infty}({\sum_{k=1}^n{\frac{1}{k}}-\ln n})\)

## 저수준 부동 소수점 조작

정밀한 부동 소수점 비교에 유용할 수 있습니다.

**double npy_nextafter(double x, double y)**
  C99 nextafter의 별칭입니다. x에서 y 방향으로 다음에 표현할 수 있는 부동 소수점 값을 반환합니다. 단정밀도와 확장 정밀도는 접미사 f와 l을 붙여 사용할 수 있습니다.

**double npy_spacing(double x)**
  Fortran 내장 함수와 동등한 함수입니다. x와, x 다음에 표현할 수 있는 부동 소수점 값 사이의 거리를 반환합니다. 예를 들어 spacing(1) == eps입니다. nan과 +/- inf의 spacing은 nan을 반환합니다. 단정밀도와 확장 정밀도는 접미사 f와 l을 붙여 사용할 수 있습니다.

**void npy_set_floatstatus_divbyzero()**
  0으로 나누기 부동 소수점 예외를 설정합니다.

**void npy_set_floatstatus_overflow()**
  오버플로 부동 소수점 예외를 설정합니다.

**void npy_set_floatstatus_underflow()**
  언더플로 부동 소수점 예외를 설정합니다.

**void npy_set_floatstatus_invalid()**
  유효하지 않은 연산(invalid) 부동 소수점 예외를 설정합니다.

**int npy_get_floatstatus()**
  부동 소수점 상태를 가져옵니다. 다음 플래그로 이루어질 수 있는 비트마스크를 반환합니다.

  - NPY_FPE_DIVIDEBYZERO
  - NPY_FPE_OVERFLOW
  - NPY_FPE_UNDERFLOW
  - NPY_FPE_INVALID

  [`npy_get_floatstatus_barrier`](#c.npy_get_floatstatus_barrier "npy_get_floatstatus_barrier")를 사용하는 것이 더 좋습니다. 이 함수는 컴파일러의 공격적인 최적화가 상태를 설정하는 코드에 대한 호출 순서를 바꾸어 잘못된 결과를 낳는 것을 방지합니다.

**int npy_get_floatstatus_barrier(char*)**
  부동 소수점 상태를 가져옵니다. 컴파일러의 공격적인 최적화가 상태를 설정하는 코드에 대한 이 함수 호출의 순서를 바꾸어 잘못된 결과를 낳는 것을 방지하기 위해 지역 변수에 대한 포인터를 전달받습니다.

  다음 플래그로 이루어질 수 있는 비트마스크를 반환합니다.

  - NPY_FPE_DIVIDEBYZERO
  - NPY_FPE_OVERFLOW
  - NPY_FPE_UNDERFLOW
  - NPY_FPE_INVALID

**int npy_clear_floatstatus()**
  부동 소수점 상태를 지웁니다. 이전 상태 마스크를 반환합니다.

  [`npy_clear_floatstatus_barrier`](#c.npy_clear_floatstatus_barrier "npy_clear_floatstatus_barrier")를 사용하는 것이 더 좋습니다. 이 함수는 컴파일러의 공격적인 최적화가 상태를 설정하는 코드에 대한 호출 순서를 바꾸어 잘못된 결과를 낳는 것을 방지합니다.

**int npy_clear_floatstatus_barrier(char*)**
  부동 소수점 상태를 지웁니다. 컴파일러의 공격적인 최적화가 이 함수 호출의 순서를 바꾸는 것을 방지하기 위해 지역 변수에 대한 포인터를 전달받습니다. 이전 상태 마스크를 반환합니다.

## 복소수 지원

C99와 비슷한 복소수 함수가 추가되었습니다. 이식 가능한 C 확장을 구현하려는 경우 사용할 수 있습니다. NumPy 2.0부터는 C99 복소수 타입을 하위 타입으로 사용합니다.

```c
typedef double _Complex npy_cdouble;
typedef float _Complex npy_cfloat;
typedef long double _Complex npy_clongdouble;
```

MSVC는 `_Complex` 타입 자체를 지원하지 않지만, 자체 구현을 제공하여 C99 `complex.h` 헤더에 대한 지원을 추가했습니다. 따라서 MSVC에서는 동등한 MSVC 타입이 사용됩니다.

```c
typedef _Dcomplex npy_cdouble;
typedef _Fcomplex npy_cfloat;
typedef _Lcomplex npy_clongdouble;
```

MSVC는 여전히 복소수를 초기화하는 C99 문법을 지원하지 않으므로, 다음과 같이 C90과 호환되는 문법만 사용해야 합니다.

```c
/* a = 1 + 2i \*/
npy_complex a = npy_cpack(1, 2);
npy_complex b;

b = npy_log(a);
```

복소수의 실수부나 허수부를 가져오거나 설정하는 몇 가지 유틸리티도 `numpy/npy_math.h`에 추가되었습니다.

```c
npy_cdouble c;
npy_csetreal(&c, 1.0);
npy_csetimag(&c, 0.0);
printf("%d + %di\n", npy_creal(c), npy_cimag(c));
```

버전 2.0.0에서 변경: numpy의 모든 복소수 타입의 하위 C 타입이 C99 복소수 타입을 사용하도록 변경되었습니다. 지금까지는 복소수 타입을 표현하는 데 다음을 사용했습니다.

```c
typedef struct { double real, imag; } npy_cdouble;
typedef struct { float real, imag; } npy_cfloat;
typedef struct {npy_longdouble real, imag;} npy_clongdouble;
```

`struct` 표현을 사용하면 내장 복소수 타입을 지원하지 않는 플랫폼까지 포함해 모든 플랫폼에서 복소수를 사용할 수 있었습니다. 이는 또한 다운스트림 패키지가 사용할 C99 호환 계층을 제공하기 위해 NumPy와 함께 정적 라이브러리를 배포해야 한다는 뜻이기도 했습니다. 그러나 최근 몇 년 동안 네이티브 복소수 타입에 대한 지원이 크게 개선되었으며, MSVC는 2019년에 `complex.h` 헤더에 대한 내장 지원을 추가했습니다.

버전 간 호환성을 쉽게 유지할 수 있도록 새로운 설정(set) API를 사용하는 매크로가 추가되었습니다.

```c
#define NPY_CSETREAL(z, r) npy_csetreal(z, r)
#define NPY_CSETIMAG(z, i) npy_csetimag(z, i)
```

호환성 계층도 `numpy/npy_2_complexcompat.h`에서 제공됩니다. 이 계층은 매크로가 있는지 확인하고, 없으면 1.x 문법으로 대체합니다.

```c
#include <numpy/npy_math.h>

#ifndef NPY_CSETREALF
#define NPY_CSETREALF(c, r) (c)->real = (r)
#endif
#ifndef NPY_CSETIMAGF
#define NPY_CSETIMAGF(c, i) (c)->imag = (i)
#endif
```

이 기능이 필요한 모든 다운스트림 패키지는 호환성 계층 코드를 자신의 소스에 복사해 붙여 넣어 사용할 것을 권합니다. 그러면 문제 없이 NumPy 1.x와 2.x를 계속 모두 지원할 수 있습니다. `complex.h` 헤더는 `numpy/npy_common.h`에 포함되므로 `complex`가 예약된 키워드가 된다는 점에도 유의하세요.

## 확장에서 핵심 수학 라이브러리 링크하기

NumPy가 정적 라이브러리로 제공하는 핵심 수학 라이브러리를 자신의 Python 확장에서 사용하려면 확장에 `npymath` 컴파일 및 링크 옵션을 추가해야 합니다. 정확한 단계는 사용하는 빌드 시스템에 따라 다릅니다. 일반적인 단계는 다음과 같습니다.

1. numpy include 디렉터리(= `np.get_include()`의 값)를 include 디렉터리에 추가합니다.
2. `npymath` 정적 라이브러리는 numpy의 include 디렉터리 바로 옆에 있는 `lib` 디렉터리(즉 `pathlib.Path(np.get_include()) / '..' / 'lib'`)에 있습니다. 이를 라이브러리 검색 디렉터리에 추가합니다.
3. `libnpymath`와 `libm`을 링크합니다.

참고

교차 컴파일할 때는 빌드 머신의 네이티브 `numpy`가 아니라 빌드 대상 플랫폼의 것을 사용해야 한다는 점을 명심하세요. 그렇지 않으면 잘못된 아키텍처용으로 빌드된 정적 라이브러리를 가져오게 됩니다.

[Meson](https://mesonbuild.com)으로 빌드할 때는 다음을 사용합니다:

```python
# Note that this will get easier in the future, when Meson has
# support for numpy built in; most of this can then be replaced
# by `dependency('numpy')`.
incdir_numpy = run_command(py3,
  [
    '-c',
    'import os; os.chdir(".."); import numpy; print(numpy.get_include())'
  ],
  check: true
).stdout().strip()

inc_np = include_directories(incdir_numpy)

cc = meson.get_compiler('c')
npymath_path = incdir_numpy / '..' / 'lib'
npymath_lib = cc.find_library('npymath', dirs: npymath_path)

py3.extension_module('module_name',
  ...
  include_directories: inc_np,
  dependencies: [npymath_lib],
```

## 반정밀도 함수

헤더 파일 `<numpy/halffloat.h>`는 IEEE 754-2008 16비트 부동 소수점 값을 다루는 함수를 제공합니다. 이 형식은 보통 수치 계산에 사용되지 않지만, 부동 소수점이 필요하면서도 정밀도는 그리 필요하지 않은 값을 저장하는 데 유용합니다. 부동 소수점 반올림 오차의 특성을 이해하기 위한 교육용 도구로도 사용할 수 있습니다.

다른 타입과 마찬가지로 NumPy에는 16비트 부동 소수점의 typedef인 npy_half가 있습니다. 대부분의 다른 타입과 달리 이 타입은 npy_uint16의 typedef이므로 C에서 일반적인 타입으로 사용할 수 없습니다. 예를 들어 C에서 1.0은 0x3c00으로 보이며, 부호가 다른 두 0을 등호로 비교하면 -0.0 != 0.0(0x8000 != 0x0000)이 되는데, 이는 올바르지 않습니다.

이러한 이유로 NumPy는 `<numpy/halffloat.h>`를 포함하고 `npymath`를 링크하여 사용할 수 있는, npy_half 값을 다루는 API를 제공합니다. 산술 연산처럼 직접 제공되지 않는 함수의 경우, 다음 예와 같이 float나 double로 변환했다가 다시 되돌리는 방법을 권장합니다.

```c
npy_half sum(int n, npy_half *array) {
    float ret = 0;
    while(n--) {
        ret += npy_half_to_float(*array++);
    }
    return npy_float_to_half(ret);
}
```

외부 링크:

- [754-2008 IEEE Standard for Floating-Point Arithmetic](https://ieeexplore.ieee.org/document/4610935/)
- [Half-precision Float Wikipedia Article](https://en.wikipedia.org/wiki/Half-precision_floating-point_format).
- [OpenGL Half Float Pixel Support](https://www.khronos.org/registry/OpenGL/extensions/ARB/ARB_half_float_pixel.txt)
- [The OpenEXR image format](https://www.openexr.com/about.html).

**NPY_HALF_ZERO**
  이 매크로는 양의 0으로 정의됩니다.

**NPY_HALF_PZERO**
  이 매크로는 양의 0으로 정의됩니다.

**NPY_HALF_NZERO**
  이 매크로는 음의 0으로 정의됩니다.

**NPY_HALF_ONE**
  이 매크로는 1.0으로 정의됩니다.

**NPY_HALF_NEGONE**
  이 매크로는 -1.0으로 정의됩니다.

**NPY_HALF_PINF**
  이 매크로는 +inf로 정의됩니다.

**NPY_HALF_NINF**
  이 매크로는 -inf로 정의됩니다.

**NPY_HALF_NAN**
  이 매크로는 부호 비트가 설정되지 않은 것이 보장되는 NaN 값으로 정의됩니다.

**float npy_half_to_float([npy_half](dtype.md#c.npy_half "npy_half") h)**
  반정밀도 부동 소수점 수를 단정밀도 부동 소수점 수로 변환합니다.

**double npy_half_to_double([npy_half](dtype.md#c.npy_half "npy_half") h)**
  반정밀도 부동 소수점 수를 배정밀도 부동 소수점 수로 변환합니다.

**[npy_half](dtype.md#c.npy_half "npy_half") npy_float_to_half(float f)**
  단정밀도 부동 소수점 수를 반정밀도 부동 소수점 수로 변환합니다. 값은 표현할 수 있는 가장 가까운 반정밀도 값으로 반올림되며, 정확히 중간이면 가장 가까운 짝수로 반올림됩니다. 값이 너무 작거나 너무 크면 시스템의 부동 소수점 언더플로 또는 오버플로 비트가 설정됩니다.

**[npy_half](dtype.md#c.npy_half "npy_half") npy_double_to_half(double d)**
  배정밀도 부동 소수점 수를 반정밀도 부동 소수점 수로 변환합니다. 값은 표현할 수 있는 가장 가까운 반정밀도 값으로 반올림되며, 정확히 중간이면 가장 가까운 짝수로 반올림됩니다. 값이 너무 작거나 너무 크면 시스템의 부동 소수점 언더플로 또는 오버플로 비트가 설정됩니다.

**int npy_half_eq([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  두 반정밀도 부동 소수점 수를 비교합니다(h1 == h2).

**int npy_half_ne([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  두 반정밀도 부동 소수점 수를 비교합니다(h1 != h2).

**int npy_half_le([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  두 반정밀도 부동 소수점 수를 비교합니다(h1 <= h2).

**int npy_half_lt([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  두 반정밀도 부동 소수점 수를 비교합니다(h1 < h2).

**int npy_half_ge([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  두 반정밀도 부동 소수점 수를 비교합니다(h1 >= h2).

**int npy_half_gt([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  두 반정밀도 부동 소수점 수를 비교합니다(h1 > h2).

**int npy_half_eq_nonan([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  NaN이 아닌 것으로 알려진 두 반정밀도 부동 소수점 수를 비교합니다(h1 == h2). 값이 NaN이면 결과는 정의되지 않습니다.

**int npy_half_lt_nonan([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  NaN이 아닌 것으로 알려진 두 반정밀도 부동 소수점 수를 비교합니다(h1 < h2). 값이 NaN이면 결과는 정의되지 않습니다.

**int npy_half_le_nonan([npy_half](dtype.md#c.npy_half "npy_half") h1, [npy_half](dtype.md#c.npy_half "npy_half") h2)**
  NaN이 아닌 것으로 알려진 두 반정밀도 부동 소수점 수를 비교합니다(h1 <= h2). 값이 NaN이면 결과는 정의되지 않습니다.

**int npy_half_iszero([npy_half](dtype.md#c.npy_half "npy_half") h)**
  반정밀도 부동 소수점 수의 값이 0과 같은지 검사합니다. npy_half_eq(h, NPY_ZERO)를 호출하는 것보다 약간 빠를 수 있습니다.

**int npy_half_isnan([npy_half](dtype.md#c.npy_half "npy_half") h)**
  반정밀도 부동 소수점 수가 NaN인지 검사합니다.

**int npy_half_isinf([npy_half](dtype.md#c.npy_half "npy_half") h)**
  반정밀도 부동 소수점 수가 양 또는 음의 Inf인지 검사합니다.

**int npy_half_isfinite([npy_half](dtype.md#c.npy_half "npy_half") h)**
  반정밀도 부동 소수점 수가 유한한지(NaN이나 Inf가 아닌지) 검사합니다.

**int npy_half_signbit([npy_half](dtype.md#c.npy_half "npy_half") h)**
  h가 음수이면 1을, 그렇지 않으면 0을 반환합니다.

**[npy_half](dtype.md#c.npy_half "npy_half") npy_half_copysign([npy_half](dtype.md#c.npy_half "npy_half") x, [npy_half](dtype.md#c.npy_half "npy_half") y)**
  y의 부호 비트를 복사한 x의 값을 반환합니다. Inf와 NaN을 포함한 모든 값에서 동작합니다.

**[npy_half](dtype.md#c.npy_half "npy_half") npy_half_spacing([npy_half](dtype.md#c.npy_half "npy_half") h)**
  저수준 부동 소수점 절에서 설명한 npy_spacing 및 npy_spacingf의 반정밀도 부동 소수점 버전입니다.

**[npy_half](dtype.md#c.npy_half "npy_half") npy_half_nextafter([npy_half](dtype.md#c.npy_half "npy_half") x, [npy_half](dtype.md#c.npy_half "npy_half") y)**
  저수준 부동 소수점 절에서 설명한 npy_nextafter 및 npy_nextafterf의 반정밀도 부동 소수점 버전입니다.

**[npy_uint16](dtype.md#c.npy_uint16 "npy_uint16") npy_floatbits_to_halfbits([npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") f)**
  uint32로 저장된 32비트 단정밀도 부동 소수점 수를 16비트 반정밀도 부동 소수점 수로 변환하는 저수준 함수입니다.

**[npy_uint16](dtype.md#c.npy_uint16 "npy_uint16") npy_doublebits_to_halfbits([npy_uint64](dtype.md#c.npy_uint64 "npy_uint64") d)**
  uint64로 저장된 64비트 배정밀도 부동 소수점 수를 16비트 반정밀도 부동 소수점 수로 변환하는 저수준 함수입니다.

**[npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") npy_halfbits_to_floatbits([npy_uint16](dtype.md#c.npy_uint16 "npy_uint16") h)**
  16비트 반정밀도 부동 소수점 수를 uint32로 저장되는 32비트 단정밀도 부동 소수점 수로 변환하는 저수준 함수입니다.

**[npy_uint64](dtype.md#c.npy_uint64 "npy_uint64") npy_halfbits_to_doublebits([npy_uint16](dtype.md#c.npy_uint16 "npy_uint16") h)**
  16비트 반정밀도 부동 소수점 수를 uint64로 저장되는 64비트 배정밀도 부동 소수점 수로 변환하는 저수준 함수입니다.

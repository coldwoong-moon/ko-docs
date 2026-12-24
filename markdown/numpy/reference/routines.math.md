<!-- 원문: https://numpy.org/doc/stable/reference/routines.math.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 수학 함수

## 삼각 함수

|  |  |
| --- | --- |
| [`sin`](https://numpy.org/doc/2.5/reference/generated/numpy.sin.html#numpy.sin "(numpyref에서)") |  |
| [`cos`](https://numpy.org/doc/2.5/reference/generated/numpy.cos.html#numpy.cos "(numpyref에서)") |  |
| [`tan`](https://numpy.org/doc/2.5/reference/generated/numpy.tan.html#numpy.tan "(numpyref에서)") |  |
| [`arcsin`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsin.html#numpy.arcsin "(numpyref에서)") |  |
| [`asin`](https://numpy.org/doc/2.5/reference/generated/numpy.asin.html#numpy.asin "(numpyref에서)") |  |
| [`arccos`](https://numpy.org/doc/2.5/reference/generated/numpy.arccos.html#numpy.arccos "(numpyref에서)") |  |
| [`acos`](https://numpy.org/doc/2.5/reference/generated/numpy.acos.html#numpy.acos "(numpyref에서)") |  |
| [`arctan`](https://numpy.org/doc/2.5/reference/generated/numpy.arctan.html#numpy.arctan "(numpyref에서)") |  |
| [`atan`](https://numpy.org/doc/2.5/reference/generated/numpy.atan.html#numpy.atan "(numpyref에서)") |  |
| [`hypot`](https://numpy.org/doc/2.5/reference/generated/numpy.hypot.html#numpy.hypot "(numpyref에서)") |  |
| [`arctan2`](https://numpy.org/doc/2.5/reference/generated/numpy.arctan2.html#numpy.arctan2 "(numpyref에서)") |  |
| [`atan2`](https://numpy.org/doc/2.5/reference/generated/numpy.atan2.html#numpy.atan2 "(numpyref에서)") |  |
| [`degrees`](https://numpy.org/doc/2.5/reference/generated/numpy.degrees.html#numpy.degrees "(numpyref에서)") |  |
| [`radians`](https://numpy.org/doc/2.5/reference/generated/numpy.radians.html#numpy.radians "(numpyref에서)") |  |
| [`unwrap`](https://numpy.org/doc/2.5/reference/generated/numpy.unwrap.html#numpy.unwrap "(numpyref에서)")(p[, discont, axis, period]) | 주기를 기준으로 큰 차이의 보수를 취하여 언래핑합니다. |
| [`deg2rad`](https://numpy.org/doc/2.5/reference/generated/numpy.deg2rad.html#numpy.deg2rad "(numpyref에서)") |  |
| [`rad2deg`](https://numpy.org/doc/2.5/reference/generated/numpy.rad2deg.html#numpy.rad2deg "(numpyref에서)") |  |

## 쌍곡선 함수

|  |  |
| --- | --- |
| [`sinh`](https://numpy.org/doc/2.5/reference/generated/numpy.sinh.html#numpy.sinh "(numpyref에서)") |  |
| [`cosh`](https://numpy.org/doc/2.5/reference/generated/numpy.cosh.html#numpy.cosh "(numpyref에서)") |  |
| [`tanh`](https://numpy.org/doc/2.5/reference/generated/numpy.tanh.html#numpy.tanh "(numpyref에서)") |  |
| [`arcsinh`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsinh.html#numpy.arcsinh "(numpyref에서)") |  |
| [`asinh`](https://numpy.org/doc/2.5/reference/generated/numpy.asinh.html#numpy.asinh "(numpyref에서)") |  |
| [`arccosh`](https://numpy.org/doc/2.5/reference/generated/numpy.arccosh.html#numpy.arccosh "(numpyref에서)") |  |
| [`acosh`](https://numpy.org/doc/2.5/reference/generated/numpy.acosh.html#numpy.acosh "(numpyref에서)") |  |
| [`arctanh`](https://numpy.org/doc/2.5/reference/generated/numpy.arctanh.html#numpy.arctanh "(numpyref에서)") |  |
| [`atanh`](https://numpy.org/doc/2.5/reference/generated/numpy.atanh.html#numpy.atanh "(numpyref에서)") |  |

## 반올림

|  |  |
| --- | --- |
| [`round`](https://numpy.org/doc/2.5/reference/generated/numpy.round.html#numpy.round "(numpyref에서)")(a[, decimals, out]) | 주어진 소수 자릿수로 균등하게(짝수 쪽으로) 반올림합니다. |
| [`around`](https://numpy.org/doc/2.5/reference/generated/numpy.around.html#numpy.around "(numpyref에서)")(a[, decimals, out]) | 배열을 주어진 소수 자릿수로 반올림합니다. |
| [`rint`](https://numpy.org/doc/2.5/reference/generated/numpy.rint.html#numpy.rint "(numpyref에서)") |  |
| [`fix`](https://numpy.org/doc/2.5/reference/generated/numpy.fix.html#numpy.fix "(numpyref에서)")(x[, out]) | 0에 가까운 방향으로 가장 가까운 정수로 반올림합니다. |
| [`floor`](https://numpy.org/doc/2.5/reference/generated/numpy.floor.html#numpy.floor "(numpyref에서)") |  |
| [`ceil`](https://numpy.org/doc/2.5/reference/generated/numpy.ceil.html#numpy.ceil "(numpyref에서)") |  |
| [`trunc`](https://numpy.org/doc/2.5/reference/generated/numpy.trunc.html#numpy.trunc "(numpyref에서)") |  |

## 합, 곱, 차분

|  |  |
| --- | --- |
| [`prod`](https://numpy.org/doc/2.5/reference/generated/numpy.prod.html#numpy.prod "(numpyref에서)")(a[, axis, dtype, out, keepdims, ...]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`sum`](https://numpy.org/doc/2.5/reference/generated/numpy.sum.html#numpy.sum "(numpyref에서)")(a[, axis, dtype, out, keepdims, ...]) | 주어진 축에 대한 배열 요소의 합입니다. |
| [`nanprod`](https://numpy.org/doc/2.5/reference/generated/numpy.nanprod.html#numpy.nanprod "(numpyref에서)")(a[, axis, dtype, out, keepdims, ...]) | NaN(Not a Number)을 1로 취급하여 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`nansum`](https://numpy.org/doc/2.5/reference/generated/numpy.nansum.html#numpy.nansum "(numpyref에서)")(a[, axis, dtype, out, keepdims, ...]) | NaN(Not a Number)을 0으로 취급하여 주어진 축에 대한 배열 요소의 합을 반환합니다. |
| [`cumulative_sum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumulative_sum.html#numpy.cumulative_sum "(numpyref에서)")(x, /, *[, axis, dtype, out, ...]) | 주어진 축을 따라 요소의 누적 합을 반환합니다. |
| [`cumulative_prod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumulative_prod.html#numpy.cumulative_prod "(numpyref에서)")(x, /, *[, axis, dtype, out, ...]) | 주어진 축을 따라 요소의 누적 곱을 반환합니다. |
| [`cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumprod.html#numpy.cumprod "(numpyref에서)")(a[, axis, dtype, out]) | 주어진 축을 따라 요소의 누적 곱을 반환합니다. |
| [`cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumsum.html#numpy.cumsum "(numpyref에서)")(a[, axis, dtype, out]) | 주어진 축을 따라 요소의 누적 합을 반환합니다. |
| [`nancumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.nancumprod.html#numpy.nancumprod "(numpyref에서)")(a[, axis, dtype, out]) | NaN(Not a Number)을 1로 취급하여 주어진 축에 대한 배열 요소의 누적 곱을 반환합니다. |
| [`nancumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.nancumsum.html#numpy.nancumsum "(numpyref에서)")(a[, axis, dtype, out]) | NaN(Not a Number)을 0으로 취급하여 주어진 축에 대한 배열 요소의 누적 합을 반환합니다. |
| [`diff`](https://numpy.org/doc/2.5/reference/generated/numpy.diff.html#numpy.diff "(numpyref에서)")(a[, n, axis, prepend, append]) | 주어진 축을 따라 n차 이산 차분을 계산합니다. |
| [`ediff1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ediff1d.html#numpy.ediff1d "(numpyref에서)")(ary[, to_end, to_begin]) | 배열의 연속한 요소 간 차이입니다. |
| [`gradient`](https://numpy.org/doc/2.5/reference/generated/numpy.gradient.html#numpy.gradient "(numpyref에서)")(f, *varargs[, axis, edge_order]) | N차원 배열의 기울기를 반환합니다. |
| [`cross`](https://numpy.org/doc/2.5/reference/generated/numpy.cross.html#numpy.cross "(numpyref에서)")(a, b[, axisa, axisb, axisc, axis]) | 두 벡터(의 배열)의 벡터곱(cross product)을 반환합니다. |
| [`trapezoid`](https://numpy.org/doc/2.5/reference/generated/numpy.trapezoid.html#numpy.trapezoid "(numpyref에서)")(y[, x, dx, axis]) | 합성 사다리꼴 공식을 사용하여 주어진 축을 따라 적분합니다. |

## 지수와 로그

|  |  |
| --- | --- |
| [`exp`](https://numpy.org/doc/2.5/reference/generated/numpy.exp.html#numpy.exp "(numpyref에서)") |  |
| [`expm1`](https://numpy.org/doc/2.5/reference/generated/numpy.expm1.html#numpy.expm1 "(numpyref에서)") |  |
| [`exp2`](https://numpy.org/doc/2.5/reference/generated/numpy.exp2.html#numpy.exp2 "(numpyref에서)") |  |
| [`log`](https://numpy.org/doc/2.5/reference/generated/numpy.log.html#numpy.log "(numpyref에서)") |  |
| [`log10`](https://numpy.org/doc/2.5/reference/generated/numpy.log10.html#numpy.log10 "(numpyref에서)") |  |
| [`log2`](https://numpy.org/doc/2.5/reference/generated/numpy.log2.html#numpy.log2 "(numpyref에서)") |  |
| [`log1p`](https://numpy.org/doc/2.5/reference/generated/numpy.log1p.html#numpy.log1p "(numpyref에서)") |  |
| [`logaddexp`](https://numpy.org/doc/2.5/reference/generated/numpy.logaddexp.html#numpy.logaddexp "(numpyref에서)") |  |
| [`logaddexp2`](https://numpy.org/doc/2.5/reference/generated/numpy.logaddexp2.html#numpy.logaddexp2 "(numpyref에서)") |  |

## 기타 특수 함수

|  |  |
| --- | --- |
| [`i0`](https://numpy.org/doc/2.5/reference/generated/numpy.i0.html#numpy.i0 "(numpyref에서)")(x) | 제1종 0차 변형 베셀 함수입니다. |
| [`sinc`](https://numpy.org/doc/2.5/reference/generated/numpy.sinc.html#numpy.sinc "(numpyref에서)")(x) | 정규화된 sinc 함수를 반환합니다. |

## 부동소수점 루틴

|  |  |
| --- | --- |
| [`signbit`](https://numpy.org/doc/2.5/reference/generated/numpy.signbit.html#numpy.signbit "(numpyref에서)") |  |
| [`copysign`](https://numpy.org/doc/2.5/reference/generated/numpy.copysign.html#numpy.copysign "(numpyref에서)") |  |
| [`frexp`](https://numpy.org/doc/2.5/reference/generated/numpy.frexp.html#numpy.frexp "(numpyref에서)") |  |
| [`ldexp`](https://numpy.org/doc/2.5/reference/generated/numpy.ldexp.html#numpy.ldexp "(numpyref에서)") |  |
| [`nextafter`](https://numpy.org/doc/2.5/reference/generated/numpy.nextafter.html#numpy.nextafter "(numpyref에서)") |  |
| [`spacing`](https://numpy.org/doc/2.5/reference/generated/numpy.spacing.html#numpy.spacing "(numpyref에서)") |  |

## 유리수 루틴

|  |  |
| --- | --- |
| [`lcm`](https://numpy.org/doc/2.5/reference/generated/numpy.lcm.html#numpy.lcm "(numpyref에서)") |  |
| [`gcd`](https://numpy.org/doc/2.5/reference/generated/numpy.gcd.html#numpy.gcd "(numpyref에서)") |  |

## 산술 연산

|  |  |
| --- | --- |
| [`add`](https://numpy.org/doc/2.5/reference/generated/numpy.add.html#numpy.add "(numpyref에서)") |  |
| [`reciprocal`](https://numpy.org/doc/2.5/reference/generated/numpy.reciprocal.html#numpy.reciprocal "(numpyref에서)") |  |
| [`positive`](https://numpy.org/doc/2.5/reference/generated/numpy.positive.html#numpy.positive "(numpyref에서)") |  |
| [`negative`](https://numpy.org/doc/2.5/reference/generated/numpy.negative.html#numpy.negative "(numpyref에서)") |  |
| [`multiply`](https://numpy.org/doc/2.5/reference/generated/numpy.multiply.html#numpy.multiply "(numpyref에서)") |  |
| [`divide`](https://numpy.org/doc/2.5/reference/generated/numpy.divide.html#numpy.divide "(numpyref에서)") |  |
| [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.power.html#numpy.power "(numpyref에서)") |  |
| [`pow`](https://numpy.org/doc/2.5/reference/generated/numpy.pow.html#numpy.pow "(numpyref에서)") |  |
| [`subtract`](https://numpy.org/doc/2.5/reference/generated/numpy.subtract.html#numpy.subtract "(numpyref에서)") |  |
| [`true_divide`](https://numpy.org/doc/2.5/reference/generated/numpy.true_divide.html#numpy.true_divide "(numpyref에서)") |  |
| [`floor_divide`](https://numpy.org/doc/2.5/reference/generated/numpy.floor_divide.html#numpy.floor_divide "(numpyref에서)") |  |
| [`float_power`](https://numpy.org/doc/2.5/reference/generated/numpy.float_power.html#numpy.float_power "(numpyref에서)") |  |
| [`fmod`](https://numpy.org/doc/2.5/reference/generated/numpy.fmod.html#numpy.fmod "(numpyref에서)") |  |
| [`mod`](https://numpy.org/doc/2.5/reference/generated/numpy.mod.html#numpy.mod "(numpyref에서)") |  |
| [`modf`](https://numpy.org/doc/2.5/reference/generated/numpy.modf.html#numpy.modf "(numpyref에서)") |  |
| [`remainder`](https://numpy.org/doc/2.5/reference/generated/numpy.remainder.html#numpy.remainder "(numpyref에서)") |  |
| [`divmod`](https://numpy.org/doc/2.5/reference/generated/numpy.divmod.html#numpy.divmod "(numpyref에서)") |  |

## 복소수 처리

|  |  |
| --- | --- |
| [`angle`](https://numpy.org/doc/2.5/reference/generated/numpy.angle.html#numpy.angle "(numpyref에서)")(z[, deg]) | 복소수 인수의 각도를 반환합니다. |
| [`real`](https://numpy.org/doc/2.5/reference/generated/numpy.real.html#numpy.real "(numpyref에서)")(val) | 복소수 인수의 실수부를 반환합니다. |
| [`imag`](https://numpy.org/doc/2.5/reference/generated/numpy.imag.html#numpy.imag "(numpyref에서)")(val) | 복소수 인수의 허수부를 반환합니다. |
| [`conj`](https://numpy.org/doc/2.5/reference/generated/numpy.conj.html#numpy.conj "(numpyref에서)") |  |
| [`conjugate`](https://numpy.org/doc/2.5/reference/generated/numpy.conjugate.html#numpy.conjugate "(numpyref에서)") |  |

## 극값 찾기

|  |  |
| --- | --- |
| [`maximum`](https://numpy.org/doc/2.5/reference/generated/numpy.maximum.html#numpy.maximum "(numpyref에서)") |  |
| [`max`](https://numpy.org/doc/2.5/reference/generated/numpy.max.html#numpy.max "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`amax`](https://numpy.org/doc/2.5/reference/generated/numpy.amax.html#numpy.amax "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`fmax`](https://numpy.org/doc/2.5/reference/generated/numpy.fmax.html#numpy.fmax "(numpyref에서)") |  |
| [`nanmax`](https://numpy.org/doc/2.5/reference/generated/numpy.nanmax.html#numpy.nanmax "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | NaN을 무시하고 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`minimum`](https://numpy.org/doc/2.5/reference/generated/numpy.minimum.html#numpy.minimum "(numpyref에서)") |  |
| [`min`](https://numpy.org/doc/2.5/reference/generated/numpy.min.html#numpy.min "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |
| [`amin`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |
| [`fmin`](https://numpy.org/doc/2.5/reference/generated/numpy.fmin.html#numpy.fmin "(numpyref에서)") |  |
| [`nanmin`](https://numpy.org/doc/2.5/reference/generated/numpy.nanmin.html#numpy.nanmin "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | NaN을 무시하고 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |

## 기타

|  |  |
| --- | --- |
| [`convolve`](https://numpy.org/doc/2.5/reference/generated/numpy.convolve.html#numpy.convolve "(numpyref에서)")(a, v[, mode]) | 두 1차원 시퀀스의 이산 선형 합성곱을 반환합니다. |
| [`clip`](https://numpy.org/doc/2.5/reference/generated/numpy.clip.html#numpy.clip "(numpyref에서)")(a[, a_min, a_max, out, min, max]) | 배열의 값을 클리핑(제한)합니다. |
| [`sqrt`](https://numpy.org/doc/2.5/reference/generated/numpy.sqrt.html#numpy.sqrt "(numpyref에서)") |  |
| [`cbrt`](https://numpy.org/doc/2.5/reference/generated/numpy.cbrt.html#numpy.cbrt "(numpyref에서)") |  |
| [`square`](https://numpy.org/doc/2.5/reference/generated/numpy.square.html#numpy.square "(numpyref에서)") |  |
| [`absolute`](https://numpy.org/doc/2.5/reference/generated/numpy.absolute.html#numpy.absolute "(numpyref에서)") |  |
| [`fabs`](https://numpy.org/doc/2.5/reference/generated/numpy.fabs.html#numpy.fabs "(numpyref에서)") |  |
| [`sign`](https://numpy.org/doc/2.5/reference/generated/numpy.sign.html#numpy.sign "(numpyref에서)") |  |
| [`heaviside`](https://numpy.org/doc/2.5/reference/generated/numpy.heaviside.html#numpy.heaviside "(numpyref에서)") |  |
| [`nan_to_num`](https://numpy.org/doc/2.5/reference/generated/numpy.nan_to_num.html#numpy.nan_to_num "(numpyref에서)")(x[, copy, nan, posinf, neginf]) | NaN은 0으로, 무한대는 큰 유한한 숫자로 바꾸거나(기본 동작), 사용자가 [`nan`](constants.md#numpy.nan "numpy.nan"), *posinf*, *neginf* 키워드로 정의한 숫자로 바꿉니다. |
| [`real_if_close`](https://numpy.org/doc/2.5/reference/generated/numpy.real_if_close.html#numpy.real_if_close "(numpyref에서)")(a[, tol]) | 입력이 복소수이고 모든 허수부가 0에 가까우면 실수부를 반환합니다. |
| [`interp`](https://numpy.org/doc/2.5/reference/generated/numpy.interp.html#numpy.interp "(numpyref에서)")(x, xp, fp[, left, right, period]) | 단조 증가하는 샘플 점에 대한 1차원 선형 보간입니다. |

<!-- 원문: https://numpy.org/doc/stable/reference/routines.math.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 수학 함수

## 삼각 함수

|  |  |
| --- | --- |
| [`sin`](generated/numpy.sin.md#numpy.sin "numpy.sin") |  |
| [`cos`](generated/numpy.cos.md#numpy.cos "numpy.cos") |  |
| [`tan`](generated/numpy.tan.md#numpy.tan "numpy.tan") |  |
| [`arcsin`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsin.html#numpy.arcsin "(numpyref에서)") |  |
| [`asin`](https://numpy.org/doc/2.5/reference/generated/numpy.asin.html#numpy.asin "(numpyref에서)") |  |
| [`arccos`](https://numpy.org/doc/2.5/reference/generated/numpy.arccos.html#numpy.arccos "(numpyref에서)") |  |
| [`acos`](https://numpy.org/doc/2.5/reference/generated/numpy.acos.html#numpy.acos "(numpyref에서)") |  |
| [`arctan`](https://numpy.org/doc/2.5/reference/generated/numpy.arctan.html#numpy.arctan "(numpyref에서)") |  |
| [`atan`](https://numpy.org/doc/2.5/reference/generated/numpy.atan.html#numpy.atan "(numpyref에서)") |  |
| [`hypot`](https://numpy.org/doc/2.5/reference/generated/numpy.hypot.html#numpy.hypot "(numpyref에서)") |  |
| [`arctan2`](generated/numpy.arctan2.md#numpy.arctan2 "numpy.arctan2") |  |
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
| [`tanh`](generated/numpy.tanh.md#numpy.tanh "numpy.tanh") |  |
| [`arcsinh`](https://numpy.org/doc/2.5/reference/generated/numpy.arcsinh.html#numpy.arcsinh "(numpyref에서)") |  |
| [`asinh`](https://numpy.org/doc/2.5/reference/generated/numpy.asinh.html#numpy.asinh "(numpyref에서)") |  |
| [`arccosh`](https://numpy.org/doc/2.5/reference/generated/numpy.arccosh.html#numpy.arccosh "(numpyref에서)") |  |
| [`acosh`](https://numpy.org/doc/2.5/reference/generated/numpy.acosh.html#numpy.acosh "(numpyref에서)") |  |
| [`arctanh`](https://numpy.org/doc/2.5/reference/generated/numpy.arctanh.html#numpy.arctanh "(numpyref에서)") |  |
| [`atanh`](https://numpy.org/doc/2.5/reference/generated/numpy.atanh.html#numpy.atanh "(numpyref에서)") |  |

## 반올림

|  |  |
| --- | --- |
| [`round`](generated/numpy.round.md#numpy.round "numpy.round")(a[, decimals, out]) | 주어진 소수 자릿수로 균등하게(짝수 쪽으로) 반올림합니다. |
| [`around`](https://numpy.org/doc/2.5/reference/generated/numpy.around.html#numpy.around "(numpyref에서)")(a[, decimals, out]) | 배열을 주어진 소수 자릿수로 반올림합니다. |
| [`rint`](https://numpy.org/doc/2.5/reference/generated/numpy.rint.html#numpy.rint "(numpyref에서)") |  |
| [`fix`](https://numpy.org/doc/2.5/reference/generated/numpy.fix.html#numpy.fix "(numpyref에서)")(x[, out]) | 0에 가까운 방향으로 가장 가까운 정수로 반올림합니다. |
| [`floor`](generated/numpy.floor.md#numpy.floor "numpy.floor") |  |
| [`ceil`](generated/numpy.ceil.md#numpy.ceil "numpy.ceil") |  |
| [`trunc`](https://numpy.org/doc/2.5/reference/generated/numpy.trunc.html#numpy.trunc "(numpyref에서)") |  |

## 합, 곱, 차분

|  |  |
| --- | --- |
| [`prod`](generated/numpy.prod.md#numpy.prod "numpy.prod")(a[, axis, dtype, out, keepdims, ...]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`sum`](generated/numpy.sum.md#numpy.sum "numpy.sum")(a[, axis, dtype, out, keepdims, ...]) | 주어진 축에 대한 배열 요소의 합입니다. |
| [`nanprod`](generated/numpy.nanprod.md#numpy.nanprod "numpy.nanprod")(a[, axis, dtype, out, keepdims, ...]) | NaN(Not a Number)을 1로 취급하여 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`nansum`](generated/numpy.nansum.md#numpy.nansum "numpy.nansum")(a[, axis, dtype, out, keepdims, ...]) | NaN(Not a Number)을 0으로 취급하여 주어진 축에 대한 배열 요소의 합을 반환합니다. |
| [`cumulative_sum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumulative_sum.html#numpy.cumulative_sum "(numpyref에서)")(x, /, *[, axis, dtype, out, ...]) | 주어진 축을 따라 요소의 누적 합을 반환합니다. |
| [`cumulative_prod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumulative_prod.html#numpy.cumulative_prod "(numpyref에서)")(x, /, *[, axis, dtype, out, ...]) | 주어진 축을 따라 요소의 누적 곱을 반환합니다. |
| [`cumprod`](generated/numpy.cumprod.md#numpy.cumprod "numpy.cumprod")(a[, axis, dtype, out]) | 주어진 축을 따라 요소의 누적 곱을 반환합니다. |
| [`cumsum`](generated/numpy.cumsum.md#numpy.cumsum "numpy.cumsum")(a[, axis, dtype, out]) | 주어진 축을 따라 요소의 누적 합을 반환합니다. |
| [`nancumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.nancumprod.html#numpy.nancumprod "(numpyref에서)")(a[, axis, dtype, out]) | NaN(Not a Number)을 1로 취급하여 주어진 축에 대한 배열 요소의 누적 곱을 반환합니다. |
| [`nancumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.nancumsum.html#numpy.nancumsum "(numpyref에서)")(a[, axis, dtype, out]) | NaN(Not a Number)을 0으로 취급하여 주어진 축에 대한 배열 요소의 누적 합을 반환합니다. |
| [`diff`](generated/numpy.diff.md#numpy.diff "numpy.diff")(a[, n, axis, prepend, append]) | 주어진 축을 따라 n차 이산 차분을 계산합니다. |
| [`ediff1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ediff1d.html#numpy.ediff1d "(numpyref에서)")(ary[, to_end, to_begin]) | 배열의 연속한 요소 간 차이입니다. |
| [`gradient`](generated/numpy.gradient.md#numpy.gradient "numpy.gradient")(f, *varargs[, axis, edge_order]) | N차원 배열의 기울기를 반환합니다. |
| [`cross`](generated/numpy.cross.md#numpy.cross "numpy.cross")(a, b[, axisa, axisb, axisc, axis]) | 두 벡터(의 배열)의 벡터곱(cross product)을 반환합니다. |
| [`trapezoid`](generated/numpy.trapezoid.md#numpy.trapezoid "numpy.trapezoid")(y[, x, dx, axis]) | 합성 사다리꼴 공식을 사용하여 주어진 축을 따라 적분합니다. |

## 지수와 로그

|  |  |
| --- | --- |
| [`exp`](generated/numpy.exp.md#numpy.exp "numpy.exp") |  |
| [`expm1`](https://numpy.org/doc/2.5/reference/generated/numpy.expm1.html#numpy.expm1 "(numpyref에서)") |  |
| [`exp2`](https://numpy.org/doc/2.5/reference/generated/numpy.exp2.html#numpy.exp2 "(numpyref에서)") |  |
| [`log`](generated/numpy.log.md#numpy.log "numpy.log") |  |
| [`log10`](generated/numpy.log10.md#numpy.log10 "numpy.log10") |  |
| [`log2`](generated/numpy.log2.md#numpy.log2 "numpy.log2") |  |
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
| [`add`](generated/numpy.add.md#numpy.add "numpy.add") |  |
| [`reciprocal`](https://numpy.org/doc/2.5/reference/generated/numpy.reciprocal.html#numpy.reciprocal "(numpyref에서)") |  |
| [`positive`](https://numpy.org/doc/2.5/reference/generated/numpy.positive.html#numpy.positive "(numpyref에서)") |  |
| [`negative`](generated/numpy.negative.md#numpy.negative "numpy.negative") |  |
| [`multiply`](generated/numpy.multiply.md#numpy.multiply "numpy.multiply") |  |
| [`divide`](generated/numpy.divide.md#numpy.divide "numpy.divide") |  |
| [`power`](generated/numpy.power.md#numpy.power "numpy.power") |  |
| [`pow`](https://numpy.org/doc/2.5/reference/generated/numpy.pow.html#numpy.pow "(numpyref에서)") |  |
| [`subtract`](generated/numpy.subtract.md#numpy.subtract "numpy.subtract") |  |
| [`true_divide`](https://numpy.org/doc/2.5/reference/generated/numpy.true_divide.html#numpy.true_divide "(numpyref에서)") |  |
| [`floor_divide`](generated/numpy.floor_divide.md#numpy.floor_divide "numpy.floor_divide") |  |
| [`float_power`](https://numpy.org/doc/2.5/reference/generated/numpy.float_power.html#numpy.float_power "(numpyref에서)") |  |
| [`fmod`](https://numpy.org/doc/2.5/reference/generated/numpy.fmod.html#numpy.fmod "(numpyref에서)") |  |
| [`mod`](generated/numpy.mod.md#numpy.mod "numpy.mod") |  |
| [`modf`](https://numpy.org/doc/2.5/reference/generated/numpy.modf.html#numpy.modf "(numpyref에서)") |  |
| [`remainder`](generated/numpy.remainder.md#numpy.remainder "numpy.remainder") |  |
| [`divmod`](generated/numpy.divmod.md#numpy.divmod "numpy.divmod") |  |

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
| [`maximum`](generated/numpy.maximum.md#numpy.maximum "numpy.maximum") |  |
| [`max`](generated/numpy.max.md#numpy.max "numpy.max")(a[, axis, out, keepdims, initial, where]) | 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`amax`](https://numpy.org/doc/2.5/reference/generated/numpy.amax.html#numpy.amax "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`fmax`](https://numpy.org/doc/2.5/reference/generated/numpy.fmax.html#numpy.fmax "(numpyref에서)") |  |
| [`nanmax`](generated/numpy.nanmax.md#numpy.nanmax "numpy.nanmax")(a[, axis, out, keepdims, initial, where]) | NaN을 무시하고 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`minimum`](generated/numpy.minimum.md#numpy.minimum "numpy.minimum") |  |
| [`min`](generated/numpy.min.md#numpy.min "numpy.min")(a[, axis, out, keepdims, initial, where]) | 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |
| [`amin`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |
| [`fmin`](https://numpy.org/doc/2.5/reference/generated/numpy.fmin.html#numpy.fmin "(numpyref에서)") |  |
| [`nanmin`](generated/numpy.nanmin.md#numpy.nanmin "numpy.nanmin")(a[, axis, out, keepdims, initial, where]) | NaN을 무시하고 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |

## 기타

|  |  |
| --- | --- |
| [`convolve`](generated/numpy.convolve.md#numpy.convolve "numpy.convolve")(a, v[, mode]) | 두 1차원 시퀀스의 이산 선형 합성곱을 반환합니다. |
| [`clip`](generated/numpy.clip.md#numpy.clip "numpy.clip")(a[, a_min, a_max, out, min, max]) | 배열의 값을 클리핑(제한)합니다. |
| [`sqrt`](generated/numpy.sqrt.md#numpy.sqrt "numpy.sqrt") |  |
| [`cbrt`](https://numpy.org/doc/2.5/reference/generated/numpy.cbrt.html#numpy.cbrt "(numpyref에서)") |  |
| [`square`](generated/numpy.square.md#numpy.square "numpy.square") |  |
| [`absolute`](generated/numpy.absolute.md#numpy.absolute "numpy.absolute") |  |
| [`fabs`](https://numpy.org/doc/2.5/reference/generated/numpy.fabs.html#numpy.fabs "(numpyref에서)") |  |
| [`sign`](generated/numpy.sign.md#numpy.sign "numpy.sign") |  |
| [`heaviside`](https://numpy.org/doc/2.5/reference/generated/numpy.heaviside.html#numpy.heaviside "(numpyref에서)") |  |
| [`nan_to_num`](generated/numpy.nan_to_num.md#numpy.nan_to_num "numpy.nan_to_num")(x[, copy, nan, posinf, neginf]) | NaN은 0으로, 무한대는 큰 유한한 숫자로 바꾸거나(기본 동작), 사용자가 [`nan`](constants.md#numpy.nan "numpy.nan"), *posinf*, *neginf* 키워드로 정의한 숫자로 바꿉니다. |
| [`real_if_close`](https://numpy.org/doc/2.5/reference/generated/numpy.real_if_close.html#numpy.real_if_close "(numpyref에서)")(a[, tol]) | 입력이 복소수이고 모든 허수부가 0에 가까우면 실수부를 반환합니다. |
| [`interp`](generated/numpy.interp.md#numpy.interp "numpy.interp")(x, xp, fp[, left, right, period]) | 단조 증가하는 샘플 점에 대한 1차원 선형 보간입니다. |

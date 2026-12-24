<!-- 원문: https://docs.astral.sh/ruff/rules/float-equality-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# float-equality-comparison (RUF069)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.1">0.15.1</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27float-equality-comparison%27%20OR%20RUF069)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Ffloat_equality_comparison.rs#L103" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`==` 또는 `!=`를 사용한 부동소수점 값 비교를 검사합니다.

## 왜 나쁜가요?

부동소수점 수가 정확히 같은지 또는 다른지를 직접 비교하면 부정확하고 비결정적인 결과가 나올 수 있습니다. 부동소수점 값은 실수를 유한한 이진수로 근사한 것이기 때문입니다. `0.1`과 같은 많은 십진수 값은 이진수로 정확히 표현할 수 없어 작은 반올림 오차가 생깁니다. 게다가 산술 연산의 결과는 단계마다 반올림되며, 연산 순서가 최종 결과에 영향을 줄 수 있습니다. 따라서 수학적으로 동등한 두 계산이 아주 작은 차이가 나는 이진 부동소수점 값을 산출할 수 있습니다. 정확한 비교에 의존하면 의미상 같은 이 값들을 다른 것으로 취급하게 되어 논리적 정확성이 깨집니다.

## 수정 방법

일반적인 Python 코드에서는 표준 라이브러리의 허용 오차 기반 비교 함수를 사용하세요.

- 스칼라 비교에는 `math.isclose()`를 사용합니다
- 복소수 비교에는 `cmath.isclose()`를 사용합니다
- `unittest`를 사용하는 테스트에서는 `unittest.assertAlmostEqual()`을 사용합니다

`math.isclose()`와 `cmath.isclose()`의 기본 절대 허용 오차는 0이므로, 0에 가까운 값을 비교할 때는 `abs_tol` 매개변수를 명시적으로 지정해야 합니다.

많은 프레임워크와 라이브러리가 부동소수점 비교를 위한 자체 전용 함수를 제공하며, 특정 사용 사례에 최적화된 서로 다른 기본 허용 오차를 사용하는 경우가 많습니다.

- `NumPy` 배열: `numpy.isclose()` 또는 `numpy.allclose()`를 사용합니다
- `PyTorch` 텐서: `torch.isclose()`를 사용합니다
- 사용하는 프레임워크나 라이브러리의 문서에서 동등한 함수를 확인합니다

정확한 십진 산술이 필요한 경우에는 부동소수점 수 대신 `decimal` 모듈의 `Decimal` 클래스를 사용하는 것을 고려하세요.

## 예제

```python
assert 0.1 + 0.2 == 0.3  # AssertionError

assert complex(0.3, 0.1) == complex(0.1 + 0.2, 0.1)  # AssertionError
```

다음과 같이 고칩니다.

```python
import cmath
import math

# Scalar comparison
assert math.isclose(0.1 + 0.2, 0.3, abs_tol=1e-9)
# Complex numbers comparison
assert cmath.isclose(complex(0.3, 0.1), complex(0.1 + 0.2, 0.1), abs_tol=1e-9)
```

## 생태계별 대안

```python
import numpy as np

arr1 = np.sum(np.array([0.1, 0.2]))

assert np.all(arr1 == 0.3)  # AssertionError
```

다음과 같이 고칩니다.

```python
import numpy as np

arr1 = np.sum(np.array([0.1, 0.2]))

assert np.all(np.isclose(arr1, 0.3, rtol=1e-9, atol=1e-9))
# or
assert np.allclose(arr1, 0.3, rtol=1e-9, atol=1e-9)
```

## 참고 자료

- [Python 문서: Floating Point Arithmetic: Issues and Limitations](https://docs.python.org/3/tutorial/floatingpoint.html#floating-point-arithmetic-issues-and-limitations)
- [십진 고정소수점 및 부동소수점 산술](https://docs.python.org/3/library/decimal.html#module-decimal)
- [Python 문서: `math.isclose`](https://docs.python.org/3/library/math.html#math.isclose)
- [Python 문서: `cmath.isclose`](https://docs.python.org/3/library/cmath.html#cmath.isclose)
- [Python 문서: `unittest.assertAlmostEqual`](https://docs.python.org/3/library/unittest.html#unittest.TestCase.assertAlmostEqual)
- [NumPy 문서: `numpy.isclose`](https://numpy.org/doc/stable/reference/generated/numpy.isclose.html#numpy-isclose)
- [NumPy 문서: `numpy.allclose`](https://numpy.org/doc/stable/reference/generated/numpy.allclose.html#numpy-allclose)
- [PyTorch 문서: `torch.isclose`](https://docs.pytorch.org/docs/stable/generated/torch.isclose.html#torch-isclose)

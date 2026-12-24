<!-- 원문: https://docs.astral.sh/ruff/rules/numpy2-deprecation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# numpy2-deprecation (NPY201)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27numpy2-deprecation%27%20OR%20NPY201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fnumpy%2Frules%2Fnumpy_2_0_deprecation.rs#L53" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

NumPy 2.0에서 주 네임스페이스로부터 제거된 NumPy 함수와 상수의 사용을 검사합니다.

## 왜 나쁜가요?

NumPy 2.0에는 NumPy의 Python API에 대한 전면적인 개편이 포함되어 있으며, 이는 중복된 별칭과 루틴을 제거하고 상수, dtype, 함수에 접근하는 모호하지 않은 메커니즘을 확립하기 위한 것입니다.

이 개편의 일환으로 사용 중단된 여러 NumPy 함수와 상수가 주 네임스페이스에서 제거되었습니다.

이 함수와 상수의 대부분은 NumPy API의 다른 멤버나 Python 표준 라이브러리의 동등한 항목으로 자동으로 바꿀 수 있습니다. `numpy.byte_bounds`의 이름을 `numpy.lib.array_utils.byte_bounds`로 바꾸는 것을 제외하면, 이런 교체는 모두 이전 버전의 NumPy와 하위 호환됩니다.

이 규칙은 제거된 멤버의 모든 사용을 표시하며, 하위 호환되는 교체에 대해서는 자동 수정도 함께 제공합니다.

## 예제

```python
import numpy as np

arr1 = [np.Infinity, np.NaN, np.nan, np.PINF, np.inf]
arr2 = [np.float_(1.5), np.float64(5.1)]
np.round_(arr2)
```

다음과 같이 고칩니다.

```python
import numpy as np

arr1 = [np.inf, np.nan, np.nan, np.inf, np.inf]
arr2 = [np.float64(1.5), np.float64(5.1)]
np.round(arr2)
```

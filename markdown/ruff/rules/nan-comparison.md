<!-- 원문: https://docs.astral.sh/ruff/rules/nan-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# nan-comparison (PLW0177)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27nan-comparison%27%20OR%20PLW0177)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnan_comparison.rs#L36" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

NaN 값과의 비교를 검사합니다.

## 왜 나쁜가요?

NaN 값과 비교하면 예상치 못한 결과가 나올 수 있습니다. 예를 들어 `float("NaN") == float("NaN")`은 `False`를 반환하며, 일반적으로 `x`가 `NaN`이더라도 `x == float("NaN")`은 항상 `False`를 반환합니다.

값이 `NaN`인지 판단하려면 `NaN`과 직접 비교하는 대신 `math.isnan`이나 `np.isnan`을 사용하세요.

## 예제

```python
if x == float("NaN"):
    pass
```

다음과 같이 고칩니다.

```python
import math

if math.isnan(x):
    pass
```

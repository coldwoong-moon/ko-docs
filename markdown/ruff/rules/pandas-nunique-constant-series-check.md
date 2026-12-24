<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-nunique-constant-series-check/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-nunique-constant-series-check (PD101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-nunique-constant-series-check%27%20OR%20PD101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fnunique_constant_series_check.rs#L54" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas Series가 상수인지(즉 고유한 값을 하나만 포함하는지) 확인하는 데 `.nunique()`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

Series가 상수인지 확인하는 데 `.nunique()`를 사용하는 것은 계산상 비효율적입니다.

예를 들어 증가하는 정수 값(예: 1, 2, 3, 4)으로 이루어진 길이 `n`의 Series를 생각해 보세요. `.nunique()` 메서드는 고유한 값의 개수를 세기 위해 Series 전체를 순회합니다. 하지만 이 경우에는 서로 같지 않은 처음 두 값만 방문하고도 Series가 상수가 아님을 탐지할 수 있습니다.

일반적으로 `.nunique()`는 Series 전체를 순회해야 하지만, 더 효율적인 방법을 사용하면 같지 않은 값이 발견되는 즉시 연산을 단락시킬 수 있습니다.

`.nunique()`를 호출하는 대신, Series를 NumPy 배열로 변환하고 배열의 모든 값이 처음 관찰된 값과 같은지 확인하세요.

## 예제

```python
import pandas as pd

data = pd.Series(range(1000))
if data.nunique() <= 1:
    print("Series is constant")
```

다음과 같이 고칩니다.

```python
import pandas as pd

data = pd.Series(range(1000))
array = data.to_numpy()
if array.shape[0] == 0 or (array[0] == array).all():
    print("Series is constant")
```

## 참고 자료

- [Pandas Cookbook: "Constant Series"](https://pandas.pydata.org/docs/user_guide/cookbook.html#constant-series)
- [Pandas 문서: `nunique`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nunique.html)

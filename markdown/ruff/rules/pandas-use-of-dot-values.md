<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-values/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-values (PD011)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-values%27%20OR%20PD011)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fattr.rs#L37" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas Series와 Index 객체에 `.values`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`.values` 어트리뷰트는 반환 타입이 불분명하므로 모호합니다. 따라서 Pandas 문서에서 더 이상 권장하지 않습니다.

대신 NumPy 배열을 반환하려면 `.to_numpy()`를, Pandas `ExtensionArray`를 반환하려면 `.array`를 사용하세요.

## 예제

```python
import pandas as pd

animals = pd.read_csv("animals.csv").values  # Ambiguous.
```

다음과 같이 고칩니다.

```python
import pandas as pd

animals = pd.read_csv("animals.csv").to_numpy()  # Explicit.
```

## 참고 자료

- [Pandas 문서: Accessing the values in a Series or Index](https://pandas.pydata.org/pandas-docs/stable/whatsnew/v0.24.0.html#accessing-the-values-in-a-series-or-index)

<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-pivot-or-unstack/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-pivot-or-unstack (PD010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-pivot-or-unstack%27%20OR%20PD010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fcall.rs#L121" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas 객체에 `.pivot` 또는 `.unstack`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`.pivot`이나 `.unstack`보다 `.pivot_table`을 사용하세요. `.pivot_table`이 더 일반적이며 `.pivot` 및 `.unstack`과 같은 동작을 구현하는 데 사용할 수 있습니다.

## 예제

```python
import pandas as pd

df = pd.read_csv("cities.csv")
df.pivot(index="city", columns="year", values="population")
```

다음과 같이 고칩니다.

```python
import pandas as pd

df = pd.read_csv("cities.csv")
df.pivot_table(index="city", columns="year", values="population")
```

## 참고 자료

- [Pandas 문서: Reshaping and pivot tables](https://pandas.pydata.org/docs/user_guide/reshaping.html)
- [Pandas 문서: `pivot_table`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table)

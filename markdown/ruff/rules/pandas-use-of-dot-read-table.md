<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-read-table/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-read-table (PD012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-read-table%27%20OR%20PD012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fread_table.rs#L40" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

CSV 파일을 읽는 데 `pd.read_table`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

Pandas API에서 `pd.read_csv`와 `pd.read_table`은 기본 구분자를 제외하면 동등합니다. 기본 구분자로 `pd.read_csv`는 쉼표(`,`)를, `pd.read_table`은 탭(`\t`)을 사용합니다.

쉼표로 구분된 데이터(예: CSV 파일)를 읽을 때는 `pd.read_table`보다 더 관용적인 `pd.read_csv`를 사용하세요.

## 예제

```python
import pandas as pd

cities_df = pd.read_table("cities.csv", sep=",")
```

다음과 같이 고칩니다.

```python
import pandas as pd

cities_df = pd.read_csv("cities.csv")
```

## 참고 자료

- [Pandas 문서: `read_csv`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv)
- [Pandas 문서: `read_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_table.html#pandas.read_table)

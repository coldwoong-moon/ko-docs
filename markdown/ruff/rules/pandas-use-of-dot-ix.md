<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-ix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-ix (PD007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-ix%27%20OR%20PD007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fsubscript.rs#L43" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas 객체에 `.ix`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`.ix` 메서드는 동작이 모호하므로 사용 중단되었습니다. 구체적으로, `.ix`가 레이블로 인덱싱하는지 순서 위치로 인덱싱하는지 불분명한 경우가 많습니다.

대신 레이블 기반 인덱싱에는 `.loc` 메서드를, 순서 인덱싱에는 `.iloc`을 사용하세요.

## 예제

```python
import pandas as pd

students_df = pd.read_csv("students.csv")
students_df.ix[0]  # 0th row or row with label 0?
```

다음과 같이 고칩니다.

```python
import pandas as pd

students_df = pd.read_csv("students.csv")
students_df.iloc[0]  # 0th row.
```

## 참고 자료

- [Pandas 릴리스 노트: Deprecate `.ix`](https://pandas.pydata.org/pandas-docs/version/0.20/whatsnew.html#deprecate-ix)
- [Pandas 문서: `loc`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html)
- [Pandas 문서: `iloc`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iloc.html)

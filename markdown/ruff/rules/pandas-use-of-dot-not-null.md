<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-not-null/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-not-null (PD004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-not-null%27%20OR%20PD004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fcall.rs#L84" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas 객체에 `.notnull`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

Pandas API에서 `.notna`와 `.notnull`은 동등합니다. 일관성을 위해 `.notnull`보다 `.notna`를 사용하세요.

이 메서드들은 `None` 값뿐 아니라 `NaN`과 `NaT` 값도 확인하므로, 이름으로는 `.notna`가 메서드의 동작을 더 정확하게 반영합니다.

## 예제

```python
import pandas as pd

animals_df = pd.read_csv("animals.csv")
pd.notnull(animals_df)
```

다음과 같이 고칩니다.

```python
import pandas as pd

animals_df = pd.read_csv("animals.csv")
pd.notna(animals_df)
```

## 참고 자료

- [Pandas 문서: `notnull`](https://pandas.pydata.org/docs/reference/api/pandas.notnull.html#pandas.notnull)
- [Pandas 문서: `notna`](https://pandas.pydata.org/docs/reference/api/pandas.notna.html#pandas.notna)

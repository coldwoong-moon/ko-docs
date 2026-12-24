<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-at/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-at (PD008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-at%27%20OR%20PD008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fsubscript.rs#L86" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas 객체에 `.at`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`.at` 메서드는 레이블 인덱스를 기준으로 `DataFrame`이나 Series에서 단일 값을 선택하며, `.loc`을 사용하는 것보다 약간 빠릅니다. 하지만 `.loc`은 한 번에 여러 값을 선택하는 데 사용할 수 있으므로 더 관용적이고 활용 범위가 넓습니다.

성능이 중요한 고려 사항이라면 객체를 NumPy 배열로 변환하세요. `.loc` 대신 `.at`을 사용하는 것보다 성능이 훨씬 크게 향상됩니다.

## 예제

```python
import pandas as pd

students_df = pd.read_csv("students.csv")
students_df.at["Maria"]
```

다음과 같이 고칩니다.

```python
import pandas as pd

students_df = pd.read_csv("students.csv")
students_df.loc["Maria"]
```

## 참고 자료

- [Pandas 문서: `loc`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html)
- [Pandas 문서: `at`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at.html)

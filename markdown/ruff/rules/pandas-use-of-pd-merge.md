<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-pd-merge/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-pd-merge (PD015)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-pd-merge%27%20OR%20PD015)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fpd_merge.rs#L47" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas 객체에 `pd.merge`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

Pandas에서 (예를 들어 `DataFrame` 객체에 노출된) `.merge` 메서드와 (Pandas 모듈에 노출된) `pd.merge` 함수는 동등합니다.

일관성을 위해 Pandas 모듈의 `pd.merge`를 호출하는 것보다 더 관용적인 객체의 `.merge`를 호출하세요.

또한 `pd.merge`는 메서드가 아니라 함수이므로, Pandas 코드에서 흔한 패턴인 메서드 체인에 사용할 수 없습니다.

## 예제

```python
import pandas as pd

cats_df = pd.read_csv("cats.csv")
dogs_df = pd.read_csv("dogs.csv")
rabbits_df = pd.read_csv("rabbits.csv")
pets_df = pd.merge(pd.merge(cats_df, dogs_df), rabbits_df)  # Hard to read.
```

다음과 같이 고칩니다.

```python
import pandas as pd

cats_df = pd.read_csv("cats.csv")
dogs_df = pd.read_csv("dogs.csv")
rabbits_df = pd.read_csv("rabbits.csv")
pets_df = cats_df.merge(dogs_df).merge(rabbits_df)
```

## 참고 자료

- [Pandas 문서: `merge`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html#pandas.DataFrame.merge)
- [Pandas 문서: `pd.merge`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge)

<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-dot-stack/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-dot-stack (PD013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-dot-stack%27%20OR%20PD013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fcall.rs#L159" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

## 하는 일

Pandas 객체에 `.stack`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`.stack`보다 `.melt`를 사용하세요. 기능이 같으면서도 열 이름을 직접 바꾸는 기능을 지원하고 `MultiIndex`에 의존하지 않습니다.

## 예제

```python
import pandas as pd

cities_df = pd.read_csv("cities.csv")
cities_df.set_index("city").stack()
```

다음과 같이 고칩니다.

```python
import pandas as pd

cities_df = pd.read_csv("cities.csv")
cities_df.melt(id_vars="city")
```

## 참고 자료

- [Pandas 문서: `melt`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html)
- [Pandas 문서: `stack`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html)

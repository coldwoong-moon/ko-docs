<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-use-of-inplace-argument/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-use-of-inplace-argument (PD002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-use-of-inplace-argument%27%20OR%20PD002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Finplace_argument.rs#L43" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`pandas` 함수와 메서드 호출에서 `inplace=True`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`inplace=True`를 사용하면 불변 데이터가 아니라 변경을 조장하게 되는데, 이는 추론하기가 더 어렵고 버그를 일으킬 수 있습니다. 또한 `pandas` 연산에 메서드 체이닝 스타일을 사용할 수 없게 됩니다.

게다가 `pandas`는 백그라운드에서 `DataFrames`를 복사하는 경우가 많으므로, 많은 경우 `inplace=True`는 성능상의 이점을 제공하지 않습니다.

## 예제

```python
import pandas as pd

students = pd.read_csv("students.csv")
students.sort_values("name", inplace=True)
```

다음과 같이 고칩니다.

```python
import pandas as pd

students = pd.read_csv("students.csv").sort_values("name")
```

## 참고 자료

- [*Why You Should Probably Never Use pandas `inplace=True`*](https://towardsdatascience.com/why-you-should-probably-never-use-pandas-inplace-true-9f9f211849e4)

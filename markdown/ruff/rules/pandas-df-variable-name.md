<!-- 원문: https://docs.astral.sh/ruff/rules/pandas-df-variable-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pandas-df-variable-name (PD901)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pandas-df-variable-name%27%20OR%20PD901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpandas_vet%2Frules%2Fassignment_to_df.rs#L34" target="_blank">소스 보기</a>
</small>

**[pandas-vet](../rules.md#pandas-vet-pd)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 매우 주관적이고 대부분의 경우 지나치게 엄격하므로 제거되었습니다.

## 하는 일

변수 `df`에 대한 할당을 검사합니다.

## 왜 나쁜가요?

`df`는 Pandas `DataFrame`에 흔히 쓰이는 변수 이름이지만, 설명적이지 않고 이름 충돌이 일어나기 쉬우므로 프로덕션 코드에는 좋은 변수 이름이 아닙니다.

대신 더 설명적인 변수 이름을 사용하세요.

## 예제

```python
import pandas as pd

df = pd.read_csv("animals.csv")
```

다음과 같이 고칩니다.

```python
import pandas as pd

animals = pd.read_csv("animals.csv")
```

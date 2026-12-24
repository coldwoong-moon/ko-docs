<!-- 원문: https://docs.astral.sh/ruff/rules/trailing-comma-on-bare-tuple/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# trailing-comma-on-bare-tuple (COM818)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.223">v0.0.223</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27trailing-comma-on-bare-tuple%27%20OR%20COM818)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_commas%2Frules%2Ftrailing_commas.rs#L202" target="_blank">소스 보기</a>
</small>

**[flake8-commas](../rules.md#flake8-commas-com)** 린터에서 가져온 규칙입니다.

## 하는 일

괄호로 감싸지 않은 튜플에 후행 쉼표가 있는지 검사합니다.

## 왜 나쁜가요?

쉼표를 잘못 넣으면 Python이 값을 튜플로 해석하여 예기치 않은 동작이 발생할 수 있습니다.

## 예제

```python
import json


foo = json.dumps({"bar": 1}),
```

다음과 같이 고칩니다.

```python
import json


foo = json.dumps({"bar": 1})
```

튜플을 의도한 경우에는 대신 다음과 같이 사용하세요.

```python
import json


foo = (json.dumps({"bar": 1}),)
```

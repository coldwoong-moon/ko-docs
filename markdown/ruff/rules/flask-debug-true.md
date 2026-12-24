<!-- 원문: https://docs.astral.sh/ruff/rules/flask-debug-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# flask-debug-true (S201)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27flask-debug-true%27%20OR%20S201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fflask_debug_true.rs#L42" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

Flask에서 `debug=True`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

디버그 모드를 활성화하면 오류가 발생했을 때 브라우저에 대화형 디버거가 표시되며, 브라우저에서 임의의 Python 코드를 실행할 수 있습니다. 이로 인해 민감한 정보가 유출되거나 공격자가 임의의 코드를 실행할 수 있습니다.

## 예제

```python
from flask import Flask

app = Flask()

app.run(debug=True)
```

다음과 같이 고칩니다.

```python
import os

from flask import Flask

app = Flask()

app.run(debug=os.environ["ENV"] == "dev")
```

## 참고 자료

- [Flask 문서: Debug Mode](https://flask.palletsprojects.com/en/latest/quickstart/#debug-mode)

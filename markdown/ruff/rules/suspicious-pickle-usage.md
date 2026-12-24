<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-pickle-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-pickle-usage (S301)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-pickle-usage%27%20OR%20S301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L56" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`pickle` 함수 또는 이를 감싸는 모듈의 호출을 검사합니다.

## 왜 나쁜가요?

신뢰할 수 없는 데이터를 `pickle`이나 다른 역직렬화 모듈로 역직렬화하면 임의의 객체가 생성될 수 있고, 이를 이용해 임의 코드 실행이나 그 밖의 예기치 않은 동작을 일으킬 수 있으므로 안전하지 않습니다.

신뢰할 수 없는 데이터를 `pickle`이나 다른 역직렬화 모듈로 역직렬화하지 마세요. 대신 JSON 같은 더 안전한 형식을 고려하세요.

신뢰할 수 없는 데이터를 `pickle`로 역직렬화해야만 한다면, 비밀 키로 데이터에 서명하고 페이로드를 역직렬화하기 전에 서명을 검증하는 것을 고려하세요. 그러면 공격자가 직렬화된 데이터에 임의의 객체를 주입하는 것을 막을 수 있습니다.

[미리 보기][preview]에서 이 규칙은 `pickle` 함수에 대한 참조도 지적합니다.

## 예제

```python
import pickle

with open("foo.pickle", "rb") as file:
    foo = pickle.load(file)
```

다음과 같이 고칩니다.

```python
import json

with open("foo.json", "rb") as file:
    foo = json.load(file)
```

## 참고 자료

- [Python 문서: `pickle` - Python 객체 직렬화](https://docs.python.org/3/library/pickle.html)
- [Common Weakness Enumeration: CWE-502](https://cwe.mitre.org/data/definitions/502.html)

[preview]: https://docs.astral.sh/ruff/preview/

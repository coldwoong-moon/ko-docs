<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-url-open-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-url-open-usage (S310)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-url-open-usage%27%20OR%20S310)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L445" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

URL 열기 함수를 예상하지 못한 스킴과 함께 사용하는 경우를 검사합니다.

## 왜 나쁜가요?

일부 URL 열기 함수는 `http:`나 `https:` 대신 `file:` 또는 사용자 정의 스킴을 사용할 수 있게 허용합니다. 공격자는 이러한 스킴을 사용하여 권한이 없는 리소스에 접근하거나 이를 수정하고 예기치 않은 동작을 일으킬 수 있습니다.

이러한 위험을 줄이려면 URL 열기 함수의 모든 사용을 점검하고 허용된 스킴만 사용하도록 하세요(예: `http:`와 `https:`는 허용하고 `file:`과 `ftp:`는 금지).

[미리 보기][preview]에서 이 규칙은 URL 열기 함수에 대한 참조도 지적합니다.

## 예제

```python
from urllib.request import urlopen

url = input("Enter a URL: ")

with urlopen(url) as response:
    ...
```

다음과 같이 고칩니다.

```python
from urllib.request import urlopen

url = input("Enter a URL: ")

if not url.startswith(("http:", "https:")):
    raise ValueError("URL must start with 'http:' or 'https:'")

with urlopen(url) as response:
    ...
```

## 참고 자료

- [Python 문서: `urlopen`](https://docs.python.org/3/library/urllib.request.html#urllib.request.urlopen)

[preview]: https://docs.astral.sh/ruff/preview/

<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-envvar-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-envvar-default (PLW1508)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.255">v0.0.255</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-envvar-default%27%20OR%20PLW1508)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Finvalid_envvar_default.rs#L37" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

유효하지 않은 기본값을 사용하는 `os.getenv` 호출을 검사합니다.

## 왜 나쁜가요?

환경 변수가 설정되어 있으면 `os.getenv`는 그 값을 문자열로 반환합니다. 환경 변수가 설정되어 있지 *않으면* `os.getenv`는 `None`을 반환하거나, 기본값이 제공된 경우 그 기본값을 반환합니다.

기본값이 문자열이나 `None`이 아니면 `os.getenv`의 반환 타입과 일치하지 않아 혼란스러운 동작으로 이어질 수 있습니다.

## 예제

```python
import os

int(os.getenv("FOO", 1))
```

다음과 같이 고칩니다.

```python
import os

int(os.getenv("FOO", "1"))
```

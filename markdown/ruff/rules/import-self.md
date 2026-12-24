<!-- 원문: https://docs.astral.sh/ruff/rules/import-self/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# import-self (PLW0406)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.265">v0.0.265</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27import-self%27%20OR%20PLW0406)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fimport_self.rs#L25" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

현재 모듈을 임포트하는 임포트 문을 검사합니다.

## 왜 나쁜가요?

모듈을 자기 자신에서 임포트하는 것은 순환 의존성이며 `ImportError` 예외가 발생합니다.

## 예제

```python
# file: this_file.py
from this_file import foo


def foo(): ...
```

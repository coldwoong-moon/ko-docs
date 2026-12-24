<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-getenv-key/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-getenv-key (PLE1507)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.255">v0.0.255</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-getenv-key%27%20OR%20PLE1507)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Finvalid_getenv_key.rs#L34" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

유효하지 않은 `key` 인수를 사용하는 `os.getenv` 호출을 검사합니다.

## 왜 나쁜가요?

`os.getenv`는 첫 번째 인수(`key`)로 문자열만 지원합니다.

제공된 인수가 문자열이 아니면 `os.getenv`는 런타임에 `TypeError`를 발생시킵니다.

## 예제

```python
import os

os.getenv(1)
```

다음과 같이 고칩니다.

```python
import os

os.getenv("1")
```

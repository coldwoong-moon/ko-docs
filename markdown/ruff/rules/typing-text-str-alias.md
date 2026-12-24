<!-- 원문: https://docs.astral.sh/ruff/rules/typing-text-str-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# typing-text-str-alias (UP019)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.195">v0.0.195</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27typing-text-str-alias%27%20OR%20UP019)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Ftyping_text_str_alias.rs#L34" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`typing.Text`와 `typing_extensions.Text`의 사용을 검사합니다.

## 왜 나쁜가요?

`typing.Text`는 `str`의 별칭이며 Python 2 호환성을 위해서만 존재합니다. Python 3.11부터 `typing.Text`는 사용 중단되었습니다. 대신 `str`을 사용하세요.

## 예제

```python
from typing import Text

foo: Text = "bar"
```

다음과 같이 고칩니다.

```python
foo: str = "bar"
```

## 참고 자료

- [Python 문서: `typing.Text`](https://docs.python.org/3/library/typing.html#typing.Text)

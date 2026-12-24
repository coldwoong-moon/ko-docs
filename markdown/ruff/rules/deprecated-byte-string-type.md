<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-byte-string-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-byte-string-type (PYI057)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-byte-string-type%27%20OR%20PYI057)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fdeprecated_byte_string_type.rs#L31" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`typing.ByteString` 또는 `collections.abc.ByteString`의 사용을 검사합니다.

## 왜 나쁜가요?

`ByteString`은 Python 3.9부터 사용 중단되었으며 Python 3.17에서 제거될 예정입니다. Python 문서는 대신 `collections.abc.Buffer`(또는 Python \<3.12의 경우 `typing_extensions` 백포트)나 `bytes | bytearray | memoryview` 같은 유니온을 사용할 것을 권장합니다.

## 예제

```python
from typing import ByteString
```

다음과 같이 고칩니다.

```python
from collections.abc import Buffer
```

## 참고 자료

- [Python 문서: `ByteString` 타입](https://docs.python.org/3/library/typing.html#typing.ByteString)

<!-- 원문: https://docs.astral.sh/ruff/rules/quoted-annotation-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# quoted-annotation-in-stub (PYI020)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.265">v0.0.265</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27quoted-annotation-in-stub%27%20OR%20PYI020)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fquoted_annotation_in_stub.rs#L32" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁(`.pyi`) 파일에서 피해야 하는, 따옴표로 감싼 타입 어노테이션을 검사합니다.

## 왜 나쁜가요?

스텁은 런타임에 실행되지 않으므로 스텁 파일은 모든 컨텍스트에서 전방 참조를 기본적으로 지원합니다. (스텁 파일은 타입 검사기와 IDE를 위한 "데이터 파일"로 생각해야 합니다.) 따라서 스텁 파일의 타입 어노테이션에는 따옴표가 전혀 필요하지 않으며 생략해야 합니다.

## 예제

```pyi
def function() -> "int": ...
```

다음과 같이 고칩니다.

```pyi
def function() -> int: ...
```

## 참고 자료

- [Typing 문서 - Writing and Maintaining Stub Files](https://typing.python.org/en/latest/guides/writing_stubs.html)

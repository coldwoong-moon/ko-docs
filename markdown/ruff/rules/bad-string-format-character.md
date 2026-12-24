<!-- 원문: https://docs.astral.sh/ruff/rules/bad-string-format-character/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-string-format-character (PLE1300)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.283">v0.0.283</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-string-format-character%27%20OR%20PLE1300)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbad_string_format_character.rs#L26" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

포맷 문자열에서 지원되지 않는 포맷 타입을 검사합니다.

## 왜 나쁜가요?

유효하지 않은 포맷 문자열 문자는 런타임에 오류를 일으킵니다.

## 예제

```python
# `z` is not a valid format type.
print("%z" % "1")

print("{:z}".format("1"))
```

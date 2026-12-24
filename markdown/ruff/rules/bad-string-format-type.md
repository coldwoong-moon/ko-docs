<!-- 원문: https://docs.astral.sh/ruff/rules/bad-string-format-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-string-format-type (PLE1307)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.245">v0.0.245</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-string-format-type%27%20OR%20PLE1307)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbad_string_format_type.rs#L31" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

"구식" 포맷 문자열에서 일치하지 않는 인수 타입을 검사합니다.

## 왜 나쁜가요?

포맷 문자열은 컴파일 시점에 검사되지 않으므로 포맷 문자열을 잘못 입력하여 버그가 생기기 쉽습니다.

## 예제

```python
print("%d" % "1")
```

다음과 같이 고칩니다.

```python
print("%d" % 1)
```

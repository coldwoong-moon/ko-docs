<!-- 원문: https://docs.astral.sh/ruff/rules/unescaped-zero-width-space-character/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unescaped-zero-width-space-character (PLE2515)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.257">v0.0.257</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unescaped-zero-width-space-character%27%20OR%20PLE2515)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funescaped_string_characters.rs#L173" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

너비 없는 공백 문자가 포함된 문자열을 검사합니다.

## 왜 나쁜가요?

이 문자는 일부 텍스트 편집기와 터미널에서 보이지 않게 렌더링됩니다.

`\u200B` 시퀀스를 사용하면 문자열의 값은 같으면서 모든 편집기에서 눈에 보이게 표시됩니다.

## 예제

```python
x = "Dear Sir/Madam"
```

다음과 같이 고칩니다.

```python
x = "Dear Sir\u200b/\u200bMadam"  # zero width space
```

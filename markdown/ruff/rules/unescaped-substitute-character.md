<!-- 원문: https://docs.astral.sh/ruff/rules/unescaped-substitute-character/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unescaped-substitute-character (PLE2512)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.257">v0.0.257</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unescaped-substitute-character%27%20OR%20PLE2512)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funescaped_string_characters.rs#L66" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

원시 제어 문자 `SUB`가 포함된 문자열을 검사합니다.

## 왜 나쁜가요?

제어 문자는 텍스트 편집기와 터미널에 따라 다르게 표시됩니다.

`SUB` 제어 문자 대신 `\x1a` 시퀀스를 사용하면 문자열의 값은 같으면서 모든 편집기에서 눈에 보이게 표시됩니다.

## 예제

```python
x = ""
```

다음과 같이 고칩니다.

```python
x = "\x1a"
```

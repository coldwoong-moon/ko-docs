<!-- 원문: https://docs.astral.sh/ruff/rules/regex-flag-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# regex-flag-alias (FURB167)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27regex-flag-alias%27%20OR%20FURB167)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fregex_flag_alias.rs#L35" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

정규 표현식 플래그에 축약 별칭을 사용하는지 검사합니다(예: `re.IGNORECASE` 대신 `re.I`).

## 왜 나쁜가요?

정규 표현식 모듈은 각 플래그에 대해 설명적인 이름과 한 글자 별칭을 함께 제공합니다. 설명적인 이름이 더 읽기 쉽고 그 자체로 의미가 드러나므로 이를 사용하는 것이 좋습니다.

## 예제

```python
import re

if re.search("^hello", "hello world", re.I):
    ...
```

다음과 같이 고칩니다.

```python
import re

if re.search("^hello", "hello world", re.IGNORECASE):
    ...
```

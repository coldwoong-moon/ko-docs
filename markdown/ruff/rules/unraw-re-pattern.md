<!-- 원문: https://docs.astral.sh/ruff/rules/unraw-re-pattern/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unraw-re-pattern (RUF039)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unraw-re-pattern%27%20OR%20RUF039)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funraw_re_pattern.rs#L66" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

첫 번째 인수가 원시 문자열이 아닌 경우 다음 `re` 및 `regex` 호출을 보고합니다.

- `regex` 및 `re`: `compile`, `findall`, `finditer`, `fullmatch`, `match`, `prefixmatch`, `search`, `split`, `sub`, `subn`.
- `regex` 전용: `splititer`, `subf`, `subfn`, `template`.

## 왜 나쁜가요?

이중 이스케이프를 피하려면 정규 표현식을 원시 문자열로 작성해야 합니다.

## 수정 안전성

문자열/바이트 리터럴에 이스케이프 시퀀스가 포함되어 있으면, 수정이 정규 표현식의 의미는 유지하면서 리터럴의 런타임 값을 바꾸므로 안전하지 않습니다.

예를 들면 다음과 같습니다.

```python
# Literal is `1\n2`.
re.compile("1\n2")

# Literal is `1\\n2`, but the regex library will interpret `\\n` and will still match a newline
# character as before.
re.compile(r"1\n2")
```

## 수정 제공 여부

다음 중 하나에 해당하면 수정을 사용할 수 없습니다.

- 인수가 (아무 효과가 없는) `u` 접두사가 붙은 문자열(예: `u"foo"`)인 경우. 이 접두사는 원시 접두사 `r`과 호환되지 않습니다.
- 인수가 정규 표현식의 컨텍스트에서 다른 의미를 가지는 이스케이프 시퀀스가 있는 문자열 또는 바이트 리터럴인 경우. 예를 들어 `\b`는 정규 표현식에서 컨텍스트에 따라 단어 경계 또는 백스페이스이지만, 문자열과 바이트 리터럴에서는 항상 백스페이스입니다.

## 예제

```python
import re

re.compile("foo\\bar")
```

다음과 같이 고칩니다.

```python
import re

re.compile(r"foo\bar")
```

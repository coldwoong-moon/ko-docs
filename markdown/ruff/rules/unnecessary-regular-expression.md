<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-regular-expression/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-regular-expression (RUF055)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.1">0.8.1</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-regular-expression%27%20OR%20RUF055)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_regular_expression.rs#L62" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

내장 `str` 메서드로 바꿀 수 있는 `re` 모듈의 사용을 검사합니다.

## 왜 나쁜가요?

문자열에 대해 직접 검사를 수행하면 코드가 더 단순해지고, 이스케이프가 덜 필요할 수 있으며, 대개 더 빠릅니다.

## 예제

```python
import re

re.sub("abc", "", s)
```

다음과 같이 고칩니다.

```python
s.replace("abc", "")
```

## 세부 사항

이 규칙은 호출의 첫 번째 인수가 일반 문자열 리터럴이고 추가 플래그가 전달되지 않은 경우 다음 호출을 보고합니다.

- `re.sub`
- `re.match`
- `re.prefixmatch`
- `re.search`
- `re.fullmatch`
- `re.split`

`re.sub`의 경우 `repl`(대체) 인수도 함수가 아니라 문자열 리터럴이어야 합니다. `re.match`, `re.prefixmatch`, `re.search`, `re.fullmatch`의 경우 반환값도 진릿값으로만 사용해야 합니다.

## 수정 안전성

영향을 받는 표현식에 주석이 포함되어 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그렇지 않으면 수정을 안전하게 적용할 수 있습니다.

## 참고 자료

- [Python 정규식 HOWTO: 흔한 문제 - 문자열 메서드 사용하기](https://docs.python.org/3/howto/regex.html#use-string-methods)

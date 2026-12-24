<!-- 원문: https://docs.astral.sh/ruff/rules/ambiguous-unicode-character-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ambiguous-unicode-character-string (RUF001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.102">v0.0.102</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ambiguous-unicode-character-string%27%20OR%20RUF001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fambiguous_unicode_character.rs#L49" target="_blank">소스 보기</a>
</small>

## 하는 일

문자열에 있는 모호한 유니코드 문자를 검사합니다.

## 왜 나쁜가요?

일부 유니코드 문자는 ASCII 문자와 시각적으로 비슷하지만 코드 포인트가 다릅니다. 예를 들어 `GREEK CAPITAL LETTER ALPHA`(`U+0391`)는 ASCII 문자 `A`와 시각적으로 비슷하지만 동일하지는 않습니다.

모호한 유니코드 문자를 사용하면 읽는 사람이 혼동할 수 있고, 미묘한 버그가 생기거나, 악성 코드가 무해해 보일 수도 있습니다.

[미리 보기][preview]에서 이 규칙은 선호되지 않는 다른 유니코드 문자와 혼동하기 쉬운 유니코드 문자도 표시합니다. 예를 들어 명세는 `OHM SIGN`보다 `GREEK CAPITAL LETTER OMEGA`를 권장합니다.

[`lint.allowed-confusables`][lint.allowed-confusables] 설정으로 특정 문자가 모호한 것으로 표시되지 않게 할 수 있습니다.

## 예제

```python
print("Ηello, world!")  # "Η" is the Greek eta (`U+0397`).
```

다음과 같이 고칩니다.

```python
print("Hello, world!")  # "H" is the Latin capital H (`U+0048`).
```

## 옵션

- [`lint.allowed-confusables`][lint.allowed-confusables]

[lint.allowed-confusables]: ../settings.md#lint_allowed-confusables
[preview]: https://docs.astral.sh/ruff/preview/

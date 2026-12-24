<!-- 원문: https://docs.astral.sh/ruff/rules/implicit-string-concatenation-in-collection-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# implicit-string-concatenation-in-collection-literal (ISC004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27implicit-string-concatenation-in-collection-literal%27%20OR%20ISC004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_implicit_str_concat%2Frules%2Fcollection_literal.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-implicit-str-concat](../rules.md#flake8-implicit-str-concat-isc)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

리스트, 튜플, 집합 리터럴 안에서 암시적으로 연결된 문자열을 검사합니다.

## 왜 나쁜가요?

컬렉션 리터럴에서 암시적 문자열 연결은 흔히 요소 사이에 쉼표가 빠져서 생긴 결과이며, 이로 인해 항목들이 아무 경고 없이 합쳐질 수 있습니다.

## 예제

```python
facts = (
    "Lobsters have blue blood.",
    "The liver is the only human organ that can fully regenerate itself.",
    "Clarinets are made almost entirely out of wood from the mpingo tree."
    "In 1971, astronaut Alan Shepard played golf on the moon.",
)
```

아마도 의도한 것은 다음과 같을 것입니다.

```python
facts = (
    "Lobsters have blue blood.",
    "The liver is the only human organ that can fully regenerate itself.",
    "Clarinets are made almost entirely out of wood from the mpingo tree.",
    "In 1971, astronaut Alan Shepard played golf on the moon.",
)
```

의도적으로 연결한 것이라면 괄호로 감싸서 명시적으로 나타내세요.

```python
facts = (
    "Lobsters have blue blood.",
    "The liver is the only human organ that can fully regenerate itself.",
    (
        "Clarinets are made almost entirely out of wood from the mpingo tree."
        "In 1971, astronaut Alan Shepard played golf on the moon."
    ),
)
```

## 수정 안전성

이 수정은 코드의 의미를 바꾸지 않는다는 점에서는 안전합니다. 하지만 누락된 쉼표를 추가하여 의미를 바꾸고 싶은 경우가 많다는 것이 문제입니다. 따라서 이 수정은 항상 안전하지 않은 것으로 표시됩니다.

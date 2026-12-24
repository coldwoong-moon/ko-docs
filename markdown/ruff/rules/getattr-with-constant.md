<!-- 원문: https://docs.astral.sh/ruff/rules/getattr-with-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# getattr-with-constant (B009)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.110">v0.0.110</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27getattr-with-constant%27%20OR%20B009)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fgetattr_with_constant.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

상수 어트리뷰트 값을 인수로 받는 `getattr` 사용(예: `getattr(obj, "foo")`)을 검사합니다.

## 왜 나쁜가요?

`getattr`은 어트리뷰트에 동적으로 접근하는 데 사용합니다. 어트리뷰트가 상수로 정의되어 있다면 일반적인 속성 접근보다 더 안전하지 않습니다. 가능하면 `getattr` 호출보다 속성 접근을 사용하세요. 속성 접근이 더 간결하고 관용적입니다.

## 예제

```python
getattr(obj, "foo")
```

다음과 같이 고칩니다.

```python
obj.foo
```

## 수정 안전성

NFKC(Normalization Form KC) 정규화 형식이 아닌 어트리뷰트 이름에 대한 수정은 안전하지 않은 것으로 표시됩니다. Python은 어트리뷰트 접근 문법(예: `obj.attr`)을 사용할 때 NFKC로 식별자를 정규화하지만, `getattr`에 전달된 문자열 인수는 정규화하지 않습니다. `getattr(obj, "ſ")`를 `obj.ſ`로 다시 쓰면 런타임에 `obj.s`로 해석되어 동작이 바뀝니다.

또한 표현식에 주석이 포함되어 있으면, 교체할 때 원래 `getattr` 호출에 딸린 주석이 제거될 수 있으므로 수정이 안전하지 않은 것으로 표시됩니다.

예를 들어 긴 s 문자 `"ſ"`는 NFKC에서 `"s"`로 정규화되므로 다음과 같습니다.

```python
# This accesses an attribute with the exact name "ſ" (if it exists)
value = getattr(obj, "ſ")

# But this would normalize to "s" and access a different attribute
obj.ſ  # This is interpreted as obj.s, not obj.ſ
```

## 참고 자료

- [Python 문서: `getattr`](https://docs.python.org/3/library/functions.html#getattr)

<!-- 원문: https://docs.astral.sh/ruff/rules/setattr-with-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# setattr-with-constant (B010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.111">v0.0.111</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27setattr-with-constant%27%20OR%20B010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fsetattr_with_constant.rs#L61" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

상수 어트리뷰트 값을 인수로 받는 `setattr` 사용(예: `setattr(obj, "foo", 42)`)을 검사합니다.

## 왜 나쁜가요?

`setattr`은 어트리뷰트를 동적으로 설정하는 데 사용합니다. 어트리뷰트가 상수로 정의되어 있으면 일반적인 프로퍼티 접근보다 더 안전하지 않습니다. 프로퍼티 접근이 더 간결하고 관용적이므로 가능하면 `setattr` 호출보다 프로퍼티 접근을 사용하는 것이 좋습니다.

## 예제

```python
setattr(obj, "foo", 42)
```

다음과 같이 고칩니다.

```python
obj.foo = 42
```

## 수정 안전성

NFKC(Normalization Form KC) 정규화 형식이 아닌 어트리뷰트 이름에 대해서는 수정이 안전하지 않은 것으로 표시됩니다. Python은 어트리뷰트 접근 문법(예: `obj.attr = value`)을 사용할 때 식별자를 NFKC로 정규화하지만, `setattr`에 전달된 문자열 인수는 정규화하지 않습니다. `setattr(obj, "ſ", 1)`을 `obj.ſ = 1`로 다시 작성하면 런타임에 `obj.s = 1`로 해석되어 동작이 바뀝니다.

또한 표현식에 주석이 포함된 경우 원래 `setattr` 호출에 붙은 주석이 대체 과정에서 제거될 수 있으므로 수정이 안전하지 않은 것으로 표시됩니다.

예를 들어 긴 s 문자 `"ſ"`는 NFKC에서 `"s"`로 정규화되므로 다음과 같습니다.

```python
# This creates an attribute with the exact name "ſ"
setattr(obj, "ſ", 1)
getattr(obj, "ſ")  # Returns 1

# But this would normalize to "s" and set a different attribute
obj.ſ = 1  # This is interpreted as obj.s = 1, not obj.ſ = 1
```

## 알려진 문제

경우에 따라 타입 검사기는 `setattr` 호출보다 대입을 더 철저하게 분석할 수 있습니다. 이러한 경우 수정을 적용하면 코드의 런타임 동작이 바뀌지 않더라도 새로운 타입 검사 진단이 나타날 수 있습니다.

## 참고 자료

- [Python 문서: `setattr`](https://docs.python.org/3/library/functions.html#setattr)

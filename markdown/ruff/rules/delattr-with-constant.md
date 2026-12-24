<!-- 원문: https://docs.astral.sh/ruff/rules/delattr-with-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# delattr-with-constant (B043)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.6">0.15.6</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27delattr-with-constant%27%20OR%20B043)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fdelattr_with_constant.rs#L47" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

상수 어트리뷰트 값을 인수로 받는 `delattr`의 사용(예: `delattr(obj, "foo")`)을 검사합니다.

## 왜 나쁜가요?

`delattr`은 어트리뷰트를 동적으로 삭제하는 데 사용됩니다. 어트리뷰트가 상수로 정의되어 있으면 일반적인 프로퍼티 삭제보다 더 안전하지 않습니다. 가능하면 더 간결하고 관용적인 `del` 문을 `delattr` 호출보다 우선해서 사용하세요.

## 예제

```python
delattr(obj, "foo")
```

다음과 같이 고칩니다.

```python
del obj.foo
```

## 수정 안전성

NFKC(Normalization Form KC)로 정규화되지 않은 어트리뷰트 이름의 경우 이 수정은 안전하지 않은 것으로 표시됩니다. Python은 어트리뷰트 접근 구문(예: `del obj.attr`)을 사용할 때 NFKC로 식별자를 정규화하지만, `delattr`에 전달된 문자열 인수는 정규화하지 않습니다. `delattr(obj, "ſ")`를 `del obj.ſ`로 다시 쓰면 런타임에 `del obj.s`로 해석되어 동작이 바뀝니다.

또한 대체로 인해 원래 `delattr` 호출에 붙은 주석이 제거될 수 있으므로, 표현식에 주석이 포함되어 있으면 이 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `delattr`](https://docs.python.org/3/library/functions.html#delattr)

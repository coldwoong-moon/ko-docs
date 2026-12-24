<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-generator-list/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-generator-list (C400)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.61">v0.0.61</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-generator-list%27%20OR%20C400)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_generator_list.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

리스트 컴프리헨션으로(또는 직접 `list()`로) 다시 작성할 수 있는 불필요한 제너레이터를 검사합니다.

## 왜 나쁜가요?

이러한 타입에 대해 동등한 컴프리헨션이 있으므로 제너레이터 표현식을 `list()`로 감쌀 필요가 없습니다. 컴프리헨션을 사용하는 것이 더 명확하고 관용적입니다.

또한 `list(x for x in foo)`처럼 컴프리헨션을 완전히 제거할 수 있는 경우에는 훨씬 더 직접적인 `list(foo)`를 바로 사용하는 것이 좋습니다.

## 예제

```python
list(f(x) for x in foo)
list(x for x in foo)
list((x for x in foo))
```

다음과 같이 고칩니다.

```python
[f(x) for x in foo]
list(foo)
list(foo)
```

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.

<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-list-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-list-call (C411)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.73">v0.0.73</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-list-call%27%20OR%20C411)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_list_call.rs#L33" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

리스트 컴프리헨션을 감싸는 불필요한 `list()` 호출을 검사합니다.

## 왜 나쁜가요?

리스트 컴프리헨션을 `list()` 호출로 감싸는 것은 중복입니다. 추가 호출이 리스트 전체를 복사하므로 효율도 떨어집니다.

## 예제

```python
list([f(x) for x in foo])
```

다음과 같이 고칩니다.

```python
[f(x) for x in foo]
```

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.

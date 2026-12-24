<!-- 원문: https://docs.astral.sh/ruff/rules/unpacked-list-comprehension/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unpacked-list-comprehension (UP027)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unpacked-list-comprehension%27%20OR%20UP027)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funpacked_list_comprehension.rs#L31" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

언패킹과 함께 사용할 때 제너레이터가 리스트 컴프리헨션보다 의미 있게 빠르다는 [증거](https://github.com/astral-sh/ruff/issues/12754)는 없습니다.

## 하는 일

즉시 언패킹되는 리스트 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

결과를 즉시 언패킹한다면 리스트 컴프리헨션을 사용할 이유가 없습니다. 대신 중간 리스트를 할당하지 않는 제너레이터 표현식을 사용하세요.

## 예제

```python
a, b, c = [foo(x) for x in items]
```

다음과 같이 고칩니다.

```python
a, b, c = (foo(x) for x in items)
```

## 참고 자료

- [Python 문서: 제너레이터 표현식](https://docs.python.org/3/reference/expressions.html#generator-expressions)
- [Python 문서: 리스트 컴프리헨션](https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions)

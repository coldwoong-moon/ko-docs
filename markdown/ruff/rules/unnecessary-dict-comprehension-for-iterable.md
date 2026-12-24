<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-dict-comprehension-for-iterable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-dict-comprehension-for-iterable (C420)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-dict-comprehension-for-iterable%27%20OR%20C420)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_dict_comprehension_for_iterable.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

이터러블에서 딕셔너리를 만들 때 불필요한 딕셔너리 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

값이 정적인 경우 이터러블에서 딕셔너리를 만드는 데 딕셔너리 컴프리헨션을 사용할 필요가 없습니다.

`dict.fromkeys`가 더 읽기 쉽고 효율적이므로 `{value: None for value in iterable}`보다 `dict.fromkeys(iterable)`을 사용하는 것이 좋습니다.

## 예제

```python
{a: None for a in iterable}
{a: 1 for a in iterable}
```

다음과 같이 고칩니다.

```python
dict.fromkeys(iterable)
dict.fromkeys(iterable, 1)
```

## 수정 안전성

딕셔너리 컴프리헨션 안에 주석이 있으면 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
{  # comment 1
    a:  # comment 2
    None  # comment 3
    for a in iterable  # comment 4
}
```

## 참고 자료

- [Python 문서: `dict.fromkeys`](https://docs.python.org/3/library/stdtypes.html#dict.fromkeys)

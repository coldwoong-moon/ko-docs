<!-- 원문: https://docs.astral.sh/ruff/rules/multi-value-repeated-key-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multi-value-repeated-key-variable (F602)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.30">v0.0.30</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multi-value-repeated-key-variable%27%20OR%20F602)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Frepeated_keys.rs#L125" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

서로 다른 값으로 반복되는 딕셔너리 키를 검사합니다.

## 왜 나쁜가요?

딕셔너리의 키는 고유해야 합니다. 키가 다른 값으로 반복되면 앞의 값들은 덮어써지고 키는 마지막 값에 대응하게 됩니다. 이는 실수일 가능성이 높습니다.

## 예제

```python
foo = {
    bar: 1,
    baz: 2,
    baz: 3,
}
foo[baz]  # 3
```

다음과 같이 고칩니다.

```python
foo = {
    bar: 1,
    baz: 2,
}
foo[baz]  # 2
```

## 수정 안전성

반복된 딕셔너리 키를 제거하면 제거된 키-값 쌍에 딸린 주석이 삭제될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 값 표현식에 부작용이 있는 경우에는 프로그램의 동작도 바뀔 수 있습니다.

## 참고 자료

- [Python 문서: 딕셔너리](https://docs.python.org/3/tutorial/datastructures.html#dictionaries)

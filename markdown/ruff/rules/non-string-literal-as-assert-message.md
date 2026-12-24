<!-- 원문: https://docs.astral.sh/ruff/rules/non-string-literal-as-assert-message/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-string-literal-as-assert-message (RUF040)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-string-literal-as-assert-message%27%20OR%20RUF040)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fnon_string_literal_as_assert_message.rs#L29" target="_blank">소스 보기</a>
</small>

## 하는 일

`assert` 문의 메시지로 사용된 문자열이 아닌 리터럴을 검사합니다.

## 왜 나쁜가요?

문자열이 아닌 리터럴인 단언 메시지는 메시지가 아니라 비교 단언에 사용하려던 것일 가능성이 높습니다.

## 예제

```python
fruits = ["apples", "plums", "pears"]
fruits.filter(lambda fruit: fruit.startswith("p"))
assert len(fruits), 2  # True unless the list is empty
```

다음과 같이 고칩니다.

```python
fruits = ["apples", "plums", "pears"]
fruits.filter(lambda fruit: fruit.startswith("p"))
assert len(fruits) == 2
```

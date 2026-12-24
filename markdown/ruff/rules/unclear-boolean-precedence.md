<!-- 원문: https://docs.astral.sh/ruff/rules/unclear-boolean-precedence/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unclear-boolean-precedence (RUF021)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unclear-boolean-precedence%27%20OR%20RUF021)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funclear_boolean_precedence.rs#L37" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

괄호를 추가하면 코드의 명확성을 높일 수 있는 연쇄 연산자를 검사합니다.

## 왜 나쁜가요?

`and`와 `or`를 함께 연결하면 항상 전자가 후자보다 더 강하게 결합하지만, 이를 기억하기 어렵고 때로는 의외로 느껴질 수 있습니다. 이러한 상황에서 괄호를 추가하면 의미나 성능의 변화 없이 코드 가독성을 크게 높일 수 있습니다.

예를 들면 다음과 같습니다.

```python
a, b, c = 1, 0, 2
x = a or b and c

d, e, f = 0, 1, 2
y = d and e or f
```

다음과 같이 고칩니다.

```python
a, b, c = 1, 0, 2
x = a or (b and c)

d, e, f = 0, 1, 2
y = (d and e) or f
```

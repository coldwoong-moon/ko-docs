<!-- 원문: https://docs.astral.sh/ruff/rules/repeated-keyword-argument/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# repeated-keyword-argument (PLE1132)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27repeated-keyword-argument%27%20OR%20PLE1132)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Frepeated_keyword_argument.rs#L26" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 호출에서 반복된 키워드 인수를 검사합니다.

## 왜 나쁜가요?

Python은 함수 호출에서 키워드 인수의 반복을 허용하지 않습니다. 같은 키워드 인수를 여러 번 지정하여 함수를 호출하면 인터프리터에서 예외가 발생합니다.

## 예제

```python
func(1, 2, c=3, **{"c": 4})
```

## 참고 자료

- [Python 문서: 인수](https://docs.python.org/3/glossary.html#term-argument)

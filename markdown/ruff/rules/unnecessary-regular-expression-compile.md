<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-regular-expression-compile/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-regular-expression-compile

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.2">0.17.2</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-regular-expression-compile%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_regular_expression_compile.rs#L35" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`re.compile(pattern).match(string)`처럼 결과를 즉시 한 번만 사용하는 `re.compile()` 호출을 검사합니다.

## 왜 나쁜가요?

패턴을 인라인으로 컴파일하고 즉시 메서드를 호출하는 것은 `re.match`나 `re.sub` 같은 해당 최상위 `re` 함수를 호출하는 것과 동등합니다. 최상위 함수를 사용하는 쪽이 더 짧습니다.

## 예제

```python
import re

re.compile(pattern).match(string)
```

다음과 같이 고칩니다.

```python
import re

re.match(pattern, string)
```

## 참고 자료

- [Python 문서: `re.compile`](https://docs.python.org/3/library/re.html#re.compile)

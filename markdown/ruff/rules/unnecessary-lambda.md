<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-lambda/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-lambda (PLW0108)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-lambda%27%20OR%20PLW0108)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funnecessary_lambda.rs#L56" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`lambda` 자체와 같은 인수를 사용하는 단일 함수 호출로 이루어진 `lambda` 정의를 검사합니다.

## 왜 나쁜가요?

`lambda`로 함수 호출을 감싸고 `lambda`의 인수를 그 함수에 그대로 전달하기만 하는 경우에는 일반적으로 함수 자체로 바꿔 간접 단계를 하나 줄일 수 있습니다.

## 예제

```python
df.apply(lambda x: str(x))
```

다음과 같이 고칩니다.

```python
df.apply(str)
```

## 수정 안전성

이 규칙의 수정은 두 가지 주된 이유로 안전하지 않은 것으로 표시됩니다.

첫째, 람다 본문 자체에 효과가 포함될 수 있습니다.

예를 들어 `lambda x, y: (func()(x, y))`를 `func()`로 바꾸면 람다를 호출할 때가 아니라 람다를 정의할 때 `func()`가 즉시 평가되므로 동작이 바뀝니다.

그러나 람다 본문 자체가 순수하더라도 람다가 인수 이름을 변경할 수 있으며, 이 경우 호출자가 이름으로 인수를 전달하면 동작이 바뀔 수 있습니다.

예를 들면 다음과 같습니다.

```python
def func(a, b):
    return a + b


foo = lambda x, y: func(x, y)
```

`foo`에 대한 대입을 `foo = func`로 바꾸면 `foo(x=1, y=2)`처럼 이름으로 인수를 전달하여 람다를 실행하는 호출자에게는 호환성을 깨는 변경이 됩니다. `func`는 람다와 달리 인수 `x`와 `y`를 정의하지 않으므로 호출 시 `TypeError`가 발생합니다.

<!-- 원문: https://docs.astral.sh/ruff/rules/lambda-assignment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# lambda-assignment (E731)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27lambda-assignment%27%20OR%20E731)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flambda_assignment.rs#L48" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

변수에 할당된 lambda 표현식을 검사합니다.

## 왜 나쁜가요?

PEP 8에 따르면 "lambda 표현식을 식별자에 직접 바인딩하는 할당문 대신 항상 def 문을 사용"해야 합니다.

`def` 문을 사용하면 트레이스백이 더 좋아지며, 할당 자체가 `lambda` 표현식을 사용하는 주된 이점(즉 다른 표현식 안에 넣을 수 있다는 점)을 무효로 만듭니다.

## 예제

```python
f = lambda x: 2 * x
```

다음과 같이 고칩니다.

```python
def f(x):
    return 2 * x
```

## 수정 안전성

lambda 할당을 함수 정의로 변환하면 콜러블의 관찰 가능한 속성이 바뀌므로 이 수정은 안전하지 않은 것으로 표시됩니다.

구체적으로 lambda 함수의 이름은 `"<lambda>"`인 반면, 생성된 함수는 할당된 변수의 이름을 사용합니다. 따라서 로깅, 등록, 인트로스펙션 등 함수 메타데이터에 의존하는 코드는 수정 후 다르게 동작할 수 있습니다.

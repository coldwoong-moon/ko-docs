<!-- 원문: https://docs.astral.sh/ruff/rules/singledispatchmethod-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# singledispatchmethod-function (PLE1520)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27singledispatchmethod-function%27%20OR%20PLE1520)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fsingledispatchmethod_function.rs#L44" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`@singledispatchmethod`로 데코레이트된, 메서드가 아닌 함수를 검사합니다.

## 왜 나쁜가요?

`@singledispatchmethod` 데코레이터는 함수가 아니라 메서드에 사용하기 위한 것입니다.

대신 `@singledispatch` 데코레이터를 사용하세요.

## 예제

```python
from functools import singledispatchmethod


@singledispatchmethod
def func(arg): ...
```

다음과 같이 고칩니다.

```python
from functools import singledispatch


@singledispatch
def func(arg): ...
```

## 수정 안전성

`@singledispatchmethod`에서 `@singledispatch`로 옮기면 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

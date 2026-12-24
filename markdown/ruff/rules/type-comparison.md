<!-- 원문: https://docs.astral.sh/ruff/rules/type-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# type-comparison (E721)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.39">v0.0.39</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27type-comparison%27%20OR%20E721)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Ftype_comparison.rs#L51" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

`==`와 다른 비교 연산자를 사용하는 객체 타입 비교를 검사합니다.

## 왜 나쁜가요?

직접적인 타입 비교와 달리 `isinstance`는 객체가 클래스 또는 그 서브클래스의 인스턴스인지도 확인합니다.

정확한 타입 일치를 확인하려면 `is` 또는 `is not`을 사용하세요.

## 알려진 문제

NumPy, Pandas, SQLAlchemy처럼 `==`(`__eq__`) 연산자를 재정의하는 라이브러리를 사용하는 경우, `==`를 `is`나 `is not`으로 변환하면 코드의 동작이 바뀌므로 이 규칙에서 거짓 양성이 발생할 수 있습니다.

예를 들어 다음 연산은 동등하지 *않습니다*.

```python
import numpy as np

np.array([True, False]) == False
# array([False,  True])

np.array([True, False]) is False
# False
```

## 예제

```python
if type(obj) == type(1):
    pass

if type(obj) == int:
    pass
```

다음과 같이 고칩니다.

```python
if isinstance(obj, int):
    pass
```

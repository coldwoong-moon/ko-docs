<!-- 원문: https://docs.astral.sh/ruff/rules/useless-expression/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-expression (B018)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.100">v0.0.100</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-expression%27%20OR%20B018)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fuseless_expression.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

쓸모없는 표현식을 검사합니다.

## 왜 나쁜가요?

쓸모없는 표현식은 프로그램에 아무런 영향을 주지 않으며 실수로 포함되는 경우가 많습니다. 쓸모없는 표현식은 변수에 대입하거나 완전히 제거하세요.

## 예제

```python
1 + 1
```

다음과 같이 고칩니다.

```python
foo = 1 + 1
```

## 노트북 동작

Jupyter Notebook에서는 이 규칙이 셀의 마지막 최상위 표현식에 적용되지 않습니다. 노트북 셀이 표현식으로 끝나는 경우가 흔하며, 이때 평가된 표현식의 `repr`이 셀의 출력으로 표시되기 때문입니다.

## 알려진 문제

이 규칙은 함수 호출처럼 부수 효과를 위해 흔히 사용하는 표현식 타입을 무시합니다.

그러나 쓸모없어 보이는 표현식(어트리뷰트 접근 등)이 부수 효과를 일으키는 데 필요한 경우, 반환값을 의도적으로 무시한다는 것을 나타내기 위해 익명 변수에 대입하는 것을 고려하세요.

예를 들어 다음과 같은 구조가 있다고 합시다.

```python
with errors.ExceptionRaisedContext():
    obj.attribute
```

다음과 같이 고칩니다.

```python
with errors.ExceptionRaisedContext():
    _ = obj.attribute
```

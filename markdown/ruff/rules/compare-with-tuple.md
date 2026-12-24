<!-- 원문: https://docs.astral.sh/ruff/rules/compare-with-tuple/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# compare-with-tuple (SIM109)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.213">v0.0.213</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27compare-with-tuple%27%20OR%20SIM109)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_bool_op.rs#L105" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

같은 값에 대한 여러 동등 비교가 포함된 불리언 표현식을 검사합니다.

## 왜 나쁜가요?

객체가 여러 값 중 하나와 같은지 확인하려면 값의 튜플과 함께 `in` 연산자를 사용하는 편이 더 간결합니다.

## 예제

```python
if foo == x or foo == y:
    ...
```

다음과 같이 고칩니다.

```python
if foo in (x, y):
    ...
```

## 수정 안전성

이 수정은 항상 안전하지 않습니다. 비교 대상 중 하나에 부작용이 있으면 표현식의 값이 바뀔 수 있으며, 동등 비교와 다른 피연산자가 섞인 표현식에서는 피연산자가 평가되는 순서가 바뀔 수 있습니다. 피연산자가 병합된 비교 그룹의 앞이나 뒤에 있으면 Ruff는 원래 순서를 보존하지만, 일치하지 않는 피연산자가 병합된 두 비교 *사이*에 있으면(예: `foo == x or bar or foo == y`) 병합된 `in` 비교 뒤로 옮겨집니다.

## 참고 자료

- [Python 문서: 멤버십 테스트 연산](https://docs.python.org/3/reference/expressions.html#membership-test-operations)

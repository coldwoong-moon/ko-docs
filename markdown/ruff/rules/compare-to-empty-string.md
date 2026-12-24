<!-- 원문: https://docs.astral.sh/ruff/rules/compare-to-empty-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# compare-to-empty-string (PLC1901)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.255">v0.0.255</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27compare-to-empty-string%27%20OR%20PLC1901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fcompare_to_empty_string.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

빈 문자열과의 비교를 검사합니다.

## 왜 나쁜가요?

빈 문자열은 거짓으로 평가되므로 `""`와 비교할 필요가 없습니다. 값이 `None`, `0`, 다른 빈 컨테이너처럼 Python이 거짓으로 간주하는 다른 값일 수 있다면 두 코드는 동등하지 않습니다.

## 알려진 문제

이 검사는 문맥을 고려하지 않고 비교되는 변수의 타입도 고려하지 않으므로 거짓 양성 비율이 높습니다([#4282]).

## 예제

```python
x: str = ...

if x == "":
    print("x is empty")
```

다음과 같이 고칩니다.

```python
x: str = ...

if not x:
    print("x is empty")
```

## 참고 자료

- [Python 문서: 진릿값 검사](https://docs.python.org/3/library/stdtypes.html#truth-value-testing)

[#4282]: https://github.com/astral-sh/ruff/issues/4282

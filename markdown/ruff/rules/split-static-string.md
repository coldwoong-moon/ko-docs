<!-- 원문: https://docs.astral.sh/ruff/rules/split-static-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# split-static-string (SIM905)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27split-static-string%27%20OR%20SIM905)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fsplit_static_string.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

리스트 리터럴로 바꿀 수 있는 정적 `str.split` 호출을 검사합니다.

## 왜 나쁜가요?

리스트 리터럴이 더 읽기 쉽고 `str.split` 호출에 따른 오버헤드도 필요 없습니다.

## 예제

```python
"a,b,c,d".split(",")
```

다음과 같이 고칩니다.

```python
["a", "b", "c", "d"]
```

## 수정 안전성

조각 사이에 주석이 끼어 있는 암시적 문자열 연결의 경우 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
(
    "a"  # comment
    ","  # comment
    "b"  # comment
).split(",")
```

이 코드는 주석이 모두 빠진 `["a", "b"]`로 변환되기 때문입니다.

## 참고 자료

- [Python 문서: `str.split`](https://docs.python.org/3/library/stdtypes.html#str.split)

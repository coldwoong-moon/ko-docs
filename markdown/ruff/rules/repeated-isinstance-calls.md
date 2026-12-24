<!-- 원문: https://docs.astral.sh/ruff/rules/repeated-isinstance-calls/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# repeated-isinstance-calls (PLR1701)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27repeated-isinstance-calls%27%20OR%20PLR1701)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Frepeated_isinstance_calls.rs#L52" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

항상 자동으로 수정할 수 있습니다.

## 제거됨

이 규칙은 [SIM101]과 동일하며, 그 규칙을 대신 사용해야 합니다.

## 하는 일

같은 객체에 대한 반복된 `isinstance` 호출을 검사합니다.

## 왜 나쁜가요?

같은 객체에 대한 반복된 `isinstance` 호출은 하나의 호출로 합칠 수 있습니다.

## 수정 안전성

Python 3.10 이상에서 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 여러 `isinstance` 호출을 이항 연산자(`|`)로 결합할 때 피연산자 중 하나라도 튜플이면 런타임에 실패하기 때문입니다.

예를 들어 `TYPES = (dict, list)`일 때 `isinstance(None, TYPES | set | float)`는 런타임에 `TypeError`를 발생시키지만, `isinstance(None, set | float)`는 그렇지 않습니다.

## 예제

```python
def is_number(x):
    return isinstance(x, int) or isinstance(x, float) or isinstance(x, complex)
```

다음과 같이 고칩니다.

```python
def is_number(x):
    return isinstance(x, (int, float, complex))
```

또는 Python 3.10 이상에서는 다음과 같이 고칩니다.

```python
def is_number(x):
    return isinstance(x, int | float | complex)
```

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `isinstance`](https://docs.python.org/3/library/functions.html#isinstance)

[sim101]: https://docs.astral.sh/ruff/rules/duplicate-isinstance-call/
[target-version]: ../settings.md#target-version

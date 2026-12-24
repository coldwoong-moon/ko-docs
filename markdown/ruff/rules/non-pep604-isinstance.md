<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep604-isinstance/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep604-isinstance (UP038)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep604-isinstance%27%20OR%20UP038)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fuse_pep604_isinstance.rs#L75" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

항상 자동으로 수정할 수 있습니다.

## 제거됨

`isinstance`와 `issubclass` 호출에서 [PEP 604] 문법을 사용하는 것은 권장되는 방식이 아니며, [PEP 695]와 같은 다른 타입 지정 문법도 `isinstance`와 `issubclass`에서 지원된다는 잘못된 인상을 주므로 이 규칙은 제거되었습니다. [PEP 604] 문법을 사용하면 약간 더 느리기도 합니다.

## 하는 일

비교를 위해 타입의 튜플을 받는 `isinstance`와 `issubclass`의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.10부터 `isinstance`와 `issubclass`에 `|`로 구분된 타입의 유니온을 전달할 수 있으며, 이는 [PEP 604]에서 도입된 유니온 연산자와 일관됩니다.

이렇게 하면 코드가 더 느려진다는 점에 유의하세요. 핫 루프 등에서 `isinstance` 또는 `issubclass` 검사의 성능이 중요하다면 이 규칙을 무시하세요.

## 예제

```python
isinstance(x, (int, float))
```

다음과 같이 고칩니다.

```python
isinstance(x, int | float)
```

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `isinstance`](https://docs.python.org/3/library/functions.html#isinstance)
- [Python 문서: `issubclass`](https://docs.python.org/3/library/functions.html#issubclass)

[pep 604]: https://peps.python.org/pep-0604/
[pep 695]: https://peps.python.org/pep-0695/
[target-version]: ../settings.md#target-version

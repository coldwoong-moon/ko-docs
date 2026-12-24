<!-- 원문: https://docs.astral.sh/ruff/rules/none-not-at-end-of-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# none-not-at-end-of-union (RUF036)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27none-not-at-end-of-union%27%20OR%20RUF036)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fnone_not_at_end_of_union.rs#L36" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`None`이 유니온의 끝에 있지 않은 타입 어노테이션을 검사합니다.

## 왜 나쁜가요?

타입 어노테이션 유니온은 교환 법칙이 성립하므로 요소의 순서는 중요하지 않습니다. `None` 리터럴은 값이 없음을 나타냅니다. 가독성을 위해 정보가 더 많은 타입 표현식을 먼저 쓰는 것이 좋습니다.

## 예제

```python
def func(arg: None | int): ...
```

다음과 같이 고칩니다.

```python
def func(arg: int | None): ...
```

## 참고 자료

- [Python 문서: 유니온 타입](https://docs.python.org/3/library/stdtypes.html#types-union)
- [Python 문서: `typing.Optional`](https://docs.python.org/3/library/typing.html#typing.Optional)
- [Python 문서: `None`](https://docs.python.org/3/library/constants.html#None)

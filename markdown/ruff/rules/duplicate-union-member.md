<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-union-member/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-union-member (PYI016)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-union-member%27%20OR%20PYI016)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fduplicate_union_member.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

중복된 유니온 멤버를 검사합니다.

## 왜 나쁜가요?

중복된 유니온 멤버는 불필요하므로 제거해야 합니다.

## 예제

```python
foo: str | str
```

다음과 같이 고칩니다.

```python
foo: str
```

## 수정 안전성

유니온에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

중첩된 유니온의 경우 수정은 타입 표현식을 하나의 최상위 유니온으로 평탄화합니다.

## 참고 자료

- [Python 문서: `typing.Union`](https://docs.python.org/3/library/typing.html#typing.Union)

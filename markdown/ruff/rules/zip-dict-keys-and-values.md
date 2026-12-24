<!-- 원문: https://docs.astral.sh/ruff/rules/zip-dict-keys-and-values/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# zip-dict-keys-and-values (SIM911)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27zip-dict-keys-and-values%27%20OR%20SIM911)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fzip_dict_keys_and_values.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

딕셔너리의 키와 값을 한꺼번에 순회하기 위해 `zip()`을 사용하는지 검사합니다.

## 왜 나쁜가요?

`dict` 타입은 더 빠르고 읽기 쉬운 `.items()` 메서드를 제공합니다.

## 예제

```python
flag_stars = {"USA": 50, "Slovenia": 3, "Panama": 2, "Australia": 6}

for country, stars in zip(flag_stars.keys(), flag_stars.values()):
    print(f"{country}'s flag has {stars} stars.")
```

다음과 같이 고칩니다.

```python
flag_stars = {"USA": 50, "Slovenia": 3, "Panama": 2, "Australia": 6}

for country, stars in flag_stars.items():
    print(f"{country}'s flag has {stars} stars.")
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `dict.items`](https://docs.python.org/3/library/stdtypes.html#dict.items)

<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-return-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-return-statements (PLR0911)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.242">v0.0.242</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-return-statements%27%20OR%20PLR0911)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_return_statements.rs#L55" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

return 문이 너무 많은 함수나 메서드를 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-returns`][lint.pylint.max-returns] 옵션의 구성에 따라 return 문을 최대 6개까지 허용합니다.

## 왜 나쁜가요?

return 문이 많은 함수나 메서드는 이해하고 유지 관리하기 어려우며, 로직이 복잡함을 나타내는 경우가 많습니다.

## 예제

```python
def capital(country: str) -> str | None:
    if country == "England":
        return "London"
    elif country == "France":
        return "Paris"
    elif country == "Poland":
        return "Warsaw"
    elif country == "Romania":
        return "Bucharest"
    elif country == "Spain":
        return "Madrid"
    elif country == "Thailand":
        return "Bangkok"
    else:
        return None
```

다음과 같이 고칩니다.

```python
def capital(country: str) -> str | None:
    capitals = {
        "England": "London",
        "France": "Paris",
        "Poland": "Warsaw",
        "Romania": "Bucharest",
        "Spain": "Madrid",
        "Thailand": "Bangkok",
    }
    return capitals.get(country)
```

## 옵션

- [`lint.pylint.max-returns`][lint.pylint.max-returns]

[lint.pylint.max-returns]: ../settings.md#lint_pylint_max-returns

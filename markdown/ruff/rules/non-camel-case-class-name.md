<!-- 원문: https://docs.astral.sh/ruff/rules/non-camel-case-class-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-camel-case-class-name (N801)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.77">v0.0.77</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-camel-case-class-name%27%20OR%20N801)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fnon_camel_case_class_name.rs#L44" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

`CamelCase` 규칙을 따르지 않는 클래스 이름을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 클래스 이름에 `CapWords`(또는 `CamelCase`) 규칙을 사용하도록 권장합니다.

> 클래스 이름에는 보통 `CapWords` 규칙을 사용해야 합니다.
>
> 인터페이스가 문서화되어 있고 주로 콜러블로 사용되는 경우에는
> 대신 함수의 이름 지정 규칙을 사용할 수 있습니다.
>
> 내장 이름에는 별도의 규칙이 있다는 점에 유의하세요. 대부분의 내장 이름은 한 단어(또는 두 단어를
> 붙여 쓴 것)이며, `CapWords` 규칙은 예외 이름과
> 내장 상수에만 사용합니다.

## 예제

```python
class my_class:
    pass
```

다음과 같이 고칩니다.

```python
class MyClass:
    pass
```

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/#class-names

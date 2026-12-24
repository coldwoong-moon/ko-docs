<!-- 원문: https://docs.astral.sh/ruff/rules/builtin-attribute-shadowing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# builtin-attribute-shadowing (A003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.48">v0.0.48</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27builtin-attribute-shadowing%27%20OR%20A003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_builtins%2Frules%2Fbuiltin_attribute_shadowing.rs#L59" target="_blank">소스 보기</a>
</small>

**[flake8-builtins](../rules.md#flake8-builtins-a)** 린터에서 가져온 규칙입니다.

## 하는 일

Python 내장 이름과 같은 이름을 사용하는 클래스 어트리뷰트와 메서드를 검사합니다.

## 왜 나쁜가요?

어트리뷰트 이름에 내장 이름을 재사용하면 코드를 읽고 유지 관리하기가 더 어려워지고, 읽는 사람이 어트리뷰트를 내장 이름으로 또는 그 반대로 착각할 수 있어 알아차리기 어려운 오류가 발생할 수 있습니다.

메서드와 클래스 어트리뷰트는 일반적으로 클래스 스코프 밖에서 직접 참조할 수 없으므로, 이 규칙은 내장 이름을 가리면서 *동시에* 클래스 스코프 안에서 참조되는 메서드와 어트리뷰트에만 적용됩니다. 다음 예제에서는 `list[int]` 반환 타입 어노테이션이 내장 타입이 아니라 `list` 메서드로 해석됩니다.

```python
class Class:
    @staticmethod
    def list() -> None:
        pass

    @staticmethod
    def repeat(value: int, times: int) -> list[int]:
        return [value] * times
```

[`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist] 구성 옵션을 통해 내장 이름을 이 규칙의 예외로 표시하거나, 적절한 던더 메서드로 변환할 수 있습니다. `@typing.override`나 `@typing_extensions.override`로 데코레이트된 메서드도 무시됩니다.

## 예제

```python
class Class:
    @staticmethod
    def list() -> None:
        pass

    @staticmethod
    def repeat(value: int, times: int) -> list[int]:
        return [value] * times
```

## 옵션

- [`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist]

[lint.flake8-builtins.ignorelist]: ../settings.md#lint_flake8-builtins_ignorelist

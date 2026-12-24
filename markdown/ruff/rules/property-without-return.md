<!-- 원문: https://docs.astral.sh/ruff/rules/property-without-return/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# property-without-return (RUF066)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.14.7">0.14.7</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27property-without-return%27%20OR%20RUF066)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fproperty_without_return.rs#L39" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`return` 문이 없는 클래스의 `@property` 메서드를 탐지합니다.

## 왜 나쁜가요?

프로퍼티 메서드는 계산된 값을 반환할 것으로 기대되므로, 프로퍼티에 return이 누락된 것은 보통 구현상의 실수를 나타냅니다.

## 예제

```python
class User:
    @property
    def full_name(self):
        f"{self.first_name} {self.last_name}"
```

다음과 같이 고칩니다.

```python
class User:
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"
```

## 옵션

- [`lint.pydocstyle.property-decorators`][lint.pydocstyle.property-decorators]

## 참고 자료

- [Python 문서: property 클래스](https://docs.python.org/3/library/functions.html#property)

[lint.pydocstyle.property-decorators]: ../settings.md#lint_pydocstyle_property-decorators

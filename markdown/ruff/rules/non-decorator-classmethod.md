<!-- 원문: https://docs.astral.sh/ruff/rules/non-decorator-classmethod/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-decorator-classmethod (PLR0202)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.7">v0.1.7</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-decorator-classmethod%27%20OR%20PLR0202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnon_decorator_methods.rs#L36" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

데코레이터 없이 클래스 메서드를 만드는 것을 검사합니다.

## 왜 나쁜가요?

일관성과 가독성 측면에서 데코레이터를 사용하는 것이 좋습니다.

## 예제

```python
class Foo:
    def bar(cls): ...

    bar = classmethod(bar)
```

다음과 같이 고칩니다.

```python
class Foo:
    @classmethod
    def bar(cls): ...
```

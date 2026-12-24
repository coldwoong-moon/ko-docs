<!-- 원문: https://docs.astral.sh/ruff/rules/missing-blank-line-before-method/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-blank-line-before-method (E301)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.2">v0.2.2</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-blank-line-before-method%27%20OR%20E301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fblank_lines.rs#L65" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

클래스의 메서드 사이에 빈 줄이 누락되었는지 검사합니다.

## 왜 나쁜가요?

PEP 8은 클래스의 메서드 사이에 정확히 빈 줄 하나를 두도록 권장합니다.

## 예제

```python
class MyClass(object):
    def func1():
        pass
    def func2():
        pass
```

다음과 같이 고칩니다.

```python
class MyClass(object):
    def func1():
        pass

    def func2():
        pass
```

## 타입 스텁 파일(`.pyi`)

타입 지정 스타일 가이드는 메서드를 묶기 위한 경우를 제외하고 메서드 사이에 빈 줄을 사용하지 않도록 권장합니다. 그래서 이 규칙은 타입 스텁 파일에서는 활성화되지 않습니다.

## 참고 자료

- [PEP 8: 빈 줄](https://peps.python.org/pep-0008/#blank-lines)
- [Flake 8 규칙](https://www.flake8rules.com/rules/E301.html)
- [Typing Style Guide](https://typing.python.org/en/latest/guides/writing_stubs.html#blank-lines)

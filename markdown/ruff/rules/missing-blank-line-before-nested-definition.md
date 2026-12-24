<!-- 원문: https://docs.astral.sh/ruff/rules/missing-blank-line-before-nested-definition/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-blank-line-before-nested-definition (E306)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.2">v0.2.2</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-blank-line-before-nested-definition%27%20OR%20E306)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fblank_lines.rs#L341" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

중첩된 함수나 클래스 정의 사이에 빈 줄 하나가 있는지 검사합니다.

## 왜 나쁜가요?

PEP 8은 빈 줄을 다음과 같이 사용하도록 권장합니다.

- 함수와 클래스 사이에는 빈 줄 두 개가 있어야 합니다
- 클래스의 메서드 사이에는 빈 줄 하나가 있어야 합니다.

## 예제

```python
def outer():
    def inner():
        pass
    def inner2():
        pass
```

다음과 같이 고칩니다.

```python
def outer():
    def inner():
        pass

    def inner2():
        pass
```

## 타입 스텁 파일(`.pyi`)

타입 지정 스타일 가이드는 클래스와 함수를 묶기 위한 경우를 제외하고 그 사이에 빈 줄을 사용하지 않도록 권장합니다. 그래서 이 규칙은 타입 스텁 파일에서는 활성화되지 않습니다.

## 참고 자료

- [PEP 8: 빈 줄](https://peps.python.org/pep-0008/#blank-lines)
- [Flake 8 규칙](https://www.flake8rules.com/rules/E306.html)
- [Typing Style Guide](https://typing.python.org/en/latest/guides/writing_stubs.html#blank-lines)

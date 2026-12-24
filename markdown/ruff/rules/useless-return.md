<!-- 원문: https://docs.astral.sh/ruff/rules/useless-return/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-return (PLR1711)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.257">v0.0.257</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-return%27%20OR%20PLR1711)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fuseless_return.rs#L38" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 `return` 또는 `return None`으로 끝나고 다른 `return` 문이 없는 함수를 검사합니다.

## 왜 나쁜가요?

Python은 함수의 끝에서 암시적으로 `None`을 반환하는 것으로 간주하므로 `return None`을 명시적으로 작성할 필요가 없습니다.

## 예제

```python
def f():
    print(5)
    return None
```

다음과 같이 고칩니다.

```python
def f():
    print(5)
```

## 수정 안전성

`return` 문과 같은 줄에 있는 후행 주석은 보존됩니다. 괄호로 감싼 반환값 안의 주석처럼 다른 주석을 삭제하게 되는 경우 수정은 안전하지 않은 것으로 표시됩니다.

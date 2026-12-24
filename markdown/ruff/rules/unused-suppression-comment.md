<!-- 원문: https://docs.astral.sh/ruff/rules/unused-suppression-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-suppression-comment (RUF100)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-suppression-comment%27%20OR%20RUF100)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funused_suppression_comment.rs#L93" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

사용되지 않는 `noqa`, `ruff: ignore`, `ruff: disable` 주석을 검사합니다.

파일을 파싱하지 못하면 Ruff는 이 검사를 건너뜁니다. 이 경우 구문 트리에 의존하는 규칙이 실행되지 않으므로 해당 규칙의 억제가 사용되지 않는 것처럼 보일 수 있습니다.

## 왜 나쁜가요?

더 이상 어떤 진단과도 일치하지 않는 억제는 같은 규칙의 향후 위반을 숨길 수 있습니다.

## 예제

```python
import foo  # noqa: F401


def bar():
    foo.bar()
```

다음과 같이 고칩니다.

```python
import foo


def bar():
    foo.bar()
```

## 다른 린터와의 충돌

`RUF100`을 `--fix` 옵션과 함께 사용하면 Ruff는 같은 줄에서 `# noqa` 지시문 뒤에 오는 후행 주석을 제거할 수 있습니다. 줄의 나머지 부분을 억제에 대한 설명으로 해석하기 때문입니다.

Ruff가 `pylint`나 `mypy` 같은 다른 도구의 억제를 제거하지 않게 하려면 두 번째 `#` 문자로 구분하세요.

```python
# Bad: Ruff --fix will remove the pylint comment
def visit_ImportFrom(self, node):  # noqa: N802, pylint: disable=invalid-name
    pass


# Good: Ruff will preserve the pylint comment
def visit_ImportFrom(self, node):  # noqa: N802 # pylint: disable=invalid-name
    pass
```

## 수정 안전성

억제 주석 전체가 제거되고 같은 줄에 다른 중첩된 주석이 있는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 이러한 주석을 제거하면 제거된 주석의 앞뒤에 있는 다른 억제 주석의 동작이 바뀔 수 있습니다.

## 함께 보기

Ruff는 자신이 알지 못하는 코드가 유효한지 또는 다른 도구에서 사용되는지 판단할 수 없으므로 이 규칙은 그러한 코드를 무시합니다. 알 수 없는 규칙 이름이나 코드를 지적하려면 [`unknown-rule-in-suppression-comment`][ruf102]를 활성화하세요.

## 참고 자료

- [Ruff 오류 억제](https://docs.astral.sh/ruff/linter/#error-suppression)

[ruf102]: https://docs.astral.sh/ruff/rules/unknown-rule-in-suppression-comment/

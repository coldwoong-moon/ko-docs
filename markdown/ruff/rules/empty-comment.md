<!-- 원문: https://docs.astral.sh/ruff/rules/empty-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# empty-comment (PLR2044)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27empty-comment%27%20OR%20PLR2044)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fempty_comment.rs#L33" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

뒤에 실제 주석이 없이 줄에 나타나는 # 기호를 검사합니다.

## 왜 나쁜가요?

빈 주석은 코드를 명확하게 해 주지 않고 어수선하게만 만듭니다. 주석을 추가하거나 빈 주석을 삭제하세요.

## 예제

```python
class Foo:  #
    pass
```

다음과 같이 고칩니다.

```python
class Foo:
    pass
```

## 참고 자료

- [Pylint 문서](https://pylint.pycqa.org/en/latest/user_guide/messages/refactor/empty-comment.html)

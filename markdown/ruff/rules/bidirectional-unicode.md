<!-- 원문: https://docs.astral.sh/ruff/rules/bidirectional-unicode/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bidirectional-unicode (PLE2502)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.244">v0.0.244</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bidirectional-unicode%27%20OR%20PLE2502)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbidirectional_unicode.rs#L53" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

양방향 서식 문자를 검사합니다.

## 왜 나쁜가요?

양방향 서식 문자와 주변 코드의 상호 작용은 오른쪽에서 왼쪽으로 쓰는 문자 체계에 익숙하지 않은 사람에게 뜻밖일 수 있습니다.

경우에 따라 양방향 서식 문자는 코드를 난독화하고 보안 취약점을 만들거나 숨기는 데에도 사용될 수 있습니다.

## 예제

```python
example = "x‏" * 100  #    "‏x" is assigned
```

이 예제는 두 개의 `RIGHT-TO-LEFT MARK`를 사용하여 `100 * `가 주석 안에 있는 것처럼 보이게 합니다. `RIGHT-TO-LEFT MARK`가 없으면 코드는 다음과 같습니다.

```py
example = "x" * 100  #    "x" is assigned
```

## 참고 자료

- [PEP 672: Bidirectional Marks, Embeddings, Overrides and Isolates](https://peps.python.org/pep-0672/#bidirectional-marks-embeddings-overrides-and-isolates)

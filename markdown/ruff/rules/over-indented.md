<!-- 원문: https://docs.astral.sh/ruff/rules/over-indented/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# over-indented (E117)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27over-indented%27%20OR%20E117)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Findentation.rs#L247" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

지나치게 들여쓴 코드를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 들여쓰기 수준마다 공백 4개를 사용하는 것이 좋습니다. 들여쓰기가 늘어나면 서식이 일관되지 않게 되어 가독성을 해칠 수 있습니다.

## 예제

```python
for item in items:
      pass
```

다음과 같이 고칩니다.

```python
for item in items:
    pass
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 일관된 들여쓰기를 강제하므로 이 규칙은 불필요해집니다.

[formatter]: https://docs.astral.sh/ruff/formatter/
[pep 8]: https://peps.python.org/pep-0008/#indentation

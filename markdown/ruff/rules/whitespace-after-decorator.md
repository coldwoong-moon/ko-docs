<!-- 원문: https://docs.astral.sh/ruff/rules/whitespace-after-decorator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# whitespace-after-decorator (E204)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.1">0.5.1</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27whitespace-after-decorator%27%20OR%20E204)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fwhitespace_after_decorator.rs#L33" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

데코레이터를 여는 `@` 뒤의 공백을 검사합니다.

## 왜 나쁜가요?

`@` 기호 뒤에 공백을 넣는 것은 [PEP 8]을 준수하지 않습니다.

## 예제

```python
@ decorator
def func():
   pass
```

다음과 같이 고칩니다.

```python
@decorator
def func():
  pass
```

[pep 8]: https://peps.python.org/pep-0008/#maximum-line-length

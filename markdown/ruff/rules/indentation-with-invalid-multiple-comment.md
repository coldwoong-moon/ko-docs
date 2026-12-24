<!-- 원문: https://docs.astral.sh/ruff/rules/indentation-with-invalid-multiple-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# indentation-with-invalid-multiple-comment (E114)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27indentation-with-invalid-multiple-comment%27%20OR%20E114)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Findentation.rs#L83" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

[`indent-width`][indent-width] 설정(기본값 4)의 배수가 아닌 주석 들여쓰기를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 들여쓰기 수준마다 공백 4개를 사용하는 것이 좋습니다.

## 예제

```python
if True:
   # a = 1
    ...
```

다음과 같이 고칩니다.

```python
if True:
    # a = 1
    ...
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 일관된 들여쓰기를 강제하므로 이 규칙은 불필요해집니다.

## 옵션

- [`indent-width`][indent-width]

[formatter]: https://docs.astral.sh/ruff/formatter/
[indent-width]: ../settings.md#indent-width
[pep 8]: https://peps.python.org/pep-0008/#indentation

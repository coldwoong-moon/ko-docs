<!-- 원문: https://docs.astral.sh/ruff/rules/missing-trailing-comma/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-trailing-comma (COM812)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.223">v0.0.223</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-trailing-comma%27%20OR%20COM812)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_commas%2Frules%2Ftrailing_commas.rs#L156" target="_blank">소스 보기</a>
</small>

**[flake8-commas](../rules.md#flake8-commas-com)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

후행 쉼표가 없는 것을 검사합니다.

## 왜 나쁜가요?

후행 쉼표가 있으면 함수 호출, 함수 정의, 리터럴 등에서 매개변수나 요소를 추가하거나 제거할 때 diff의 크기를 줄일 수 있습니다.

## 예제

```python
foo = {
    "bar": 1,
    "baz": 2
}
```

다음과 같이 고칩니다.

```python
foo = {
    "bar": 1,
    "baz": 2,
}
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하는 것은 권장하지 않습니다. 포매터가 후행 쉼표를 일관되게 사용하도록 강제하므로 이 규칙은 불필요해집니다.

[formatter]: https://docs.astral.sh/ruff/formatter/

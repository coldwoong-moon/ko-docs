<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-trailing-comma/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-trailing-comma (COM819)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.223">v0.0.223</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-trailing-comma%27%20OR%20COM819)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_commas%2Frules%2Ftrailing_commas.rs#L238" target="_blank">소스 보기</a>
</small>

**[flake8-commas](../rules.md#flake8-commas-com)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

금지된 후행 쉼표가 있는지 검사합니다.

## 왜 나쁜가요?

후행 쉼표는 경우에 따라 필수가 아니므로 불필요한 것으로 볼 수 있습니다.

## 예제

```python
foo = (1, 2, 3,)
```

다음과 같이 고칩니다.

```python
foo = (1, 2, 3)
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 기본값인 `format.skip-magic-trailing-comma = false`에서는 후행 쉼표가 의도적일 수 있습니다. 포매터는 이를 여러 줄 서식을 보존하라는 신호로 취급합니다. `true`로 설정하면 포매터가 가능한 곳에서 이러한 후행 쉼표를 제거하므로 이 규칙은 중복됩니다.

[formatter]: https://docs.astral.sh/ruff/formatter/

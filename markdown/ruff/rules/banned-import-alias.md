<!-- 원문: https://docs.astral.sh/ruff/rules/banned-import-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# banned-import-alias (ICN002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27banned-import-alias%27%20OR%20ICN002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_import_conventions%2Frules%2Fbanned_import_alias.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-import-conventions](../rules.md#flake8-import-conventions-icn)** 린터에서 가져온 규칙입니다.

## 하는 일

`import tensorflow.keras.backend as K`처럼 표준이 아닌 명명 규칙을 사용하는 임포트를 검사합니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 임포트에 표준이 아닌 명명 규칙을 사용하지 말고, 특히 PEP 8을 위반하는 임포트 별칭을 선택하지 마세요.

예를 들어 `import tensorflow.keras.backend as K`로 별칭을 지정하는 것은 PEP 8의 지침을 위반하므로 일부 프로젝트에서는 피합니다.

## 예제

```python
import tensorflow.keras.backend as K
```

다음과 같이 고칩니다.

```python
import tensorflow as tf

tf.keras.backend
```

## 옵션

- [`lint.flake8-import-conventions.banned-aliases`][lint.flake8-import-conventions.banned-aliases]

[lint.flake8-import-conventions.banned-aliases]: ../settings.md#lint_flake8-import-conventions_banned-aliases

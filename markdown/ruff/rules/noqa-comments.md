<!-- 원문: https://docs.astral.sh/ruff/rules/noqa-comments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# noqa-comments (RUF105)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.22">0.15.22</a>부터) ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27noqa-comments%27%20OR%20RUF105)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fnoqa_comments.rs#L61" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Ruff 전용 `ruff: ignore` 주석 대신 `noqa` 주석을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`ruff: ignore` 주석은 코드 대신 규칙 이름을 사용할 수 있으며 `noqa` 주석보다 더 많은 곳에서 사용할 수 있습니다.

이 규칙은 주관이 담긴 스타일 규칙이라는 점에 유의하세요. 다른 도구와의 하위 호환성을 위해 `noqa` 주석이 필요할 수 있습니다. 단순히 `noqa` 주석을 선호한다면 이 규칙을 비활성화해도 좋습니다.

## 예제

```python
import os  # noqa: F401
```

다음과 같이 고칩니다.

```python
import os  # ruff: ignore[F401]
```

또는 별도의 줄에 쓰는 형식을 선호한다면 다음과 같습니다.

```python
# ruff: ignore[unused-import]
import os
```

## 옵션

이 규칙은 Ruff가 알지 못하는 규칙 코드가 포함된 `noqa` 주석을, 그 코드가 다른 도구에서 유효하더라도 표시합니다. 다음 옵션으로 알려진 "외부" 규칙 코드의 목록을 구성하면 Ruff가 이런 코드를 무시하도록 할 수 있습니다.

- [`lint.external`][lint.external]

같은 `noqa` 주석에 `external` 코드와 알려진 코드가 함께 있으면, Ruff는 `external` 코드만 `noqa` 주석에 남아 있으면 된다고 가정하고 수정 없이 진단만 내보냅니다.

## 함께 보기

이 규칙은 `noqa` 주석의 규칙 코드 중 사용되지 않는 것이 있으면 수정을 제공하지 않습니다. 이런 코드를 제거하여 나머지 코드를 `ruff: ignore` 주석으로 옮길 수 있게 하는 규칙은 `unused-suppression-comment`를 참고하세요.

[lint.external]: ../settings.md#lint_external

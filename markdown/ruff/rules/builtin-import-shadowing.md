<!-- 원문: https://docs.astral.sh/ruff/rules/builtin-import-shadowing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# builtin-import-shadowing (A004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27builtin-import-shadowing%27%20OR%20A004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_builtins%2Frules%2Fbuiltin_import_shadowing.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-builtins](../rules.md#flake8-builtins-a)** 린터에서 가져온 규칙입니다.

## 하는 일

내장 이름과 같은 이름을 사용하는 임포트를 검사합니다.

## 왜 나쁜가요?

임포트 이름에 내장 이름을 재사용하면 코드를 읽고 유지 관리하기가 더 어려워지고, 읽는 사람이 변수를 내장 이름으로 또는 그 반대로 착각할 수 있어 알아차리기 어려운 오류가 발생할 수 있습니다.

[`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist] 구성 옵션을 통해 내장 이름을 이 규칙의 예외로 표시할 수 있습니다.

## 예제

```python
from rich import print

print("Some message")
```

다음과 같이 고칩니다.

```python
from rich import print as rich_print

rich_print("Some message")
```

또는:

```python
import rich

rich.print("Some message")
```

## 옵션

- [`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist]
- [`target-version`][target-version]

[lint.flake8-builtins.ignorelist]: ../settings.md#lint_flake8-builtins_ignorelist
[target-version]: ../settings.md#target-version

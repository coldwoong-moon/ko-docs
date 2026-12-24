<!-- 원문: https://docs.astral.sh/ruff/rules/unspecified-encoding/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unspecified-encoding (PLW1514)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.1">v0.1.1</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unspecified-encoding%27%20OR%20PLW1514)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funspecified_encoding.rs#L61" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

3.15 이전의 Python 버전을 대상으로 할 때 명시적인 `encoding` 인수 없이 `open` 및 관련 호출을 사용하는지 검사합니다.

## 왜 나쁜가요?

명시적인 인코딩 없이 텍스트 모드로 `open`을 사용하면 플랫폼마다 동작이 달라 이식성이 없는 코드가 될 수 있습니다. 읽는 사람은 UTF-8이 기본 인코딩이라고 생각할 수 있지만, 실제로 Python 3.15 이전에는 기본값이 로캘에 따라 다릅니다.

대신 `encoding` 매개변수를 사용하여 특정 인코딩을 강제하는 것을 고려하세요. [PEP 597]에서는 기본값으로 `encoding="utf-8"`을 사용하도록 권장하며, 이는 Python 3.15에서 기본값이 되었습니다([PEP 686]).

로캘별 인코딩을 의도한 경우 Python 3.10 이상에서는 `encoding="locale"`을, 이전 버전에서는 `locale.getpreferredencoding()`을 사용하여 인코딩을 명시하세요.

## 수정 안전성

이 수정은 항상 안전하지 않으며 프로그램의 동작을 바꿀 수 있습니다. 플랫폼의 실제 기본 인코딩과 관계없이 `encoding="utf-8"`을 기본값으로 강제하므로 UTF-8이 아닌 시스템에서 `UnicodeDecodeError`가 발생할 수 있습니다.

```python
with open("test.txt") as f:
    print(f.read()) # before fix (on UTF-8 systems): 你好，世界！
with open("test.txt", encoding="utf-8") as f:
    print(f.read()) # after fix (on Windows): UnicodeDecodeError
```

## 예제

```python
open("file.txt")
```

다음과 같이 고칩니다.

```python
open("file.txt", encoding="utf-8")
```

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `open`](https://docs.python.org/3/library/functions.html#open)

[pep 597]: https://peps.python.org/pep-0597/
[pep 686]: https://peps.python.org/pep-0686/
[target-version]: ../settings.md#target-version

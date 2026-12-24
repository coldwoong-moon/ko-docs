<!-- 원문: https://docs.astral.sh/ruff/rules/non-octal-permissions/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-octal-permissions (RUF064)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-octal-permissions%27%20OR%20RUF064)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fnon_octal_permissions.rs#L79" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

숫자 `mode` 인수를 받는 표준 라이브러리 함수에 8진수가 아닌 정수 리터럴이 전달되는 것을 검사합니다.

## 왜 나쁜가요?

숫자 모드는 8진수 숫자 한 개에서 네 개로 이루어집니다. 8진수가 아닌 정수를 8진수로 변환하면 작성자가 의도한 모드가 아닐 수 있습니다.

## 예제

```python
import os

os.chmod("foo", 644)
```

다음과 같이 고칩니다.

```python
import os

os.chmod("foo", 0o644)
```

## 수정 안전성

안전하지 않은 수정에는 두 가지 범주가 있습니다. 첫 번째는 작성자가 8진수 리터럴을 사용하려 했지만 `0o` 접두사가 누락된 것으로 보이는 경우입니다.

```python
os.chmod("foo", 400)
os.chmod("foo", 644)
```

이 종류의 수정은 런타임 동작을 바꿉니다. 첫 번째 경우 `400`은 `0o620`(`u=rw,g=w,o=`)에 해당합니다. 이 모드는 의도했을 가능성이 낮다고 보고 `0o400`(`u=r,go=`)으로 변경합니다. 마찬가지로 `644`는 `0o1204`(`u=ws,g=,o=r`)에 해당하며 `0o644`(`u=rw,go=r`)로 변경합니다.

두 번째 범주는 유효할 가능성이 높다고 인식되지만 10진수 형태로 쓰인 10진수 리터럴입니다.

```python
os.chmod("foo", 256)
os.chmod("foo", 493)
```

`256`은 `0o400`(`u=r,go=`)에 해당하고 `493`은 `0o755`(`u=rwx,go=rx`)에 해당합니다. 이 두 수정은 모두 런타임 동작을 바꾸지 않습니다. 원래 코드에서 정말로 `256` 대신 `0o256`(`u=w,g=rx,o=rw`)을 사용하려 했다면 이 수정을 받아들여서는 안 됩니다.

특별한 경우로, 0은 여러 자리로 쓰지 않는 한 `0o` 접두사를 생략할 수 있습니다.

```python
os.chmod("foo", 0)  # Ok
os.chmod("foo", 0o000)  # Ok
os.chmod("foo", 000)  # Lint emitted and fix suggested
```

Ruff는 여러 자리로 쓴 0에 `0o` 접두사를 추가하는 안전한 수정을 제안합니다.

## 수정 제공 여부

이 수정은 정수 리터럴이 일반적인 모드 집합과 일치하는 경우에만 사용할 수 있습니다.

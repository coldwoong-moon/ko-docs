<!-- 원문: https://docs.astral.sh/uv/guides/integration/pre-commit/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# pre-commit에서 uv 사용하기

공식 pre-commit 훅은
[`astral-sh/uv-pre-commit`](https://github.com/astral-sh/uv-pre-commit)에서 제공합니다.

pre-commit과 함께 uv를 사용하려면 `.pre-commit-config.yaml`의 `repos` 목록에 다음 예제 중 하나를 추가하세요.

`pyproject.toml` 파일이 변경되었더라도 `uv.lock` 파일이 최신 상태인지 확인하려면 다음과 같이 합니다:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: https://github.com/astral-sh/uv-pre-commit
    # uv version.
    rev: 0.14.0
    hooks:
      - id: uv-lock
```

`requirements.txt` 파일을 `uv.lock` 파일과 동기화된 상태로 유지하려면 다음과 같이 합니다:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: https://github.com/astral-sh/uv-pre-commit
    # uv version.
    rev: 0.14.0
    hooks:
      - id: uv-export
```

요구 사항 파일을 컴파일하려면 다음과 같이 합니다:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: https://github.com/astral-sh/uv-pre-commit
    # uv version.
    rev: 0.14.0
    hooks:
      # Compile requirements
      - id: pip-compile
        args: [requirements.in, -o, requirements.txt]
```

다른 요구 사항 파일을 컴파일하려면 `args`와 `files`를 수정하세요:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: https://github.com/astral-sh/uv-pre-commit
    # uv version.
    rev: 0.14.0
    hooks:
      # Compile requirements
      - id: pip-compile
        args: [requirements-dev.in, -o, requirements-dev.txt]
        files: ^requirements-dev\.(in|txt)$
```

여러 파일에 동시에 훅을 실행하려면 항목을 추가하세요:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: https://github.com/astral-sh/uv-pre-commit
    # uv version.
    rev: 0.14.0
    hooks:
      # Compile requirements
      - id: pip-compile
        name: pip-compile requirements.in
        args: [requirements.in, -o, requirements.txt]
      - id: pip-compile
        name: pip-compile requirements-dev.in
        args: [requirements-dev.in, -o, requirements-dev.txt]
        files: ^requirements-dev\.(in|txt)$
```

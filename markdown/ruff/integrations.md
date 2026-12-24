<!-- 원문: https://docs.astral.sh/ruff/integrations/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 통합

## GitHub Actions

GitHub Actions에는 Ruff를 바로 실행하는 데 필요한 모든 것이 있습니다.

```yaml
name: CI
on: push
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install ruff
      # Update output format to enable automatic inline annotations.
      - name: Run Ruff
        run: ruff check --output-format=github .
```

Ruff는 [`ruff-action`](https://github.com/astral-sh/ruff-action)을 통해 GitHub Action으로도 사용할 수 있습니다.

기본적으로 `ruff-action`은 주어진 저장소에 [구성](configuration.md)에 따른 린트 규칙 위반이 없는지 확인하는 통과/실패
테스트로 실행됩니다. 하지만 내부적으로 `ruff-action`은 `ruff`를 설치하고 직접 실행하므로, 지원되는 어떤 `ruff`
명령(예: `ruff check --fix`)이든 실행하는 데 사용할 수 있습니다.

`ruff-action`은 모든 GitHub 호스팅 러너를 지원하며, 게시된 어떤 Ruff 버전(즉,
[PyPI](https://pypi.org/project/ruff/)에서 사용할 수 있는 모든 버전)과도 함께 사용할 수 있습니다.

`ruff-action`을 사용하려면 저장소 안에 다음 내용의 파일(예: `.github/workflows/ruff.yml`)을 만드세요.

```yaml
name: Ruff
on: [ push, pull_request ]
jobs:
  ruff:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/ruff-action@v3
```

또는 다른 워크플로 파일에 `ruff-action`을 단계로 포함할 수 있습니다.

```yaml
      - uses: astral-sh/ruff-action@v3
```

`ruff-action`은 `with:`를 통해 다음과 같은 선택적 구성 매개변수를 받습니다.

- `version`: 설치할 Ruff 버전(기본값: `pyproject.toml`에서 추론하고, 없으면 최신 버전).
- `args`: Ruff에 전달할 명령줄 인자(기본값: `"check"`).
- `src`: Ruff에 전달할 소스 경로(기본값: 저장소 작업 공간인 `${{ github.workspace }}`).

예를 들어 Ruff 버전 `0.8.0`을 사용하여 `ruff check --select B ./src`를 실행하려면 다음과 같이 합니다.

```yaml
- uses: astral-sh/ruff-action@v3
  with:
    version: 0.8.0
    args: check --select B
    src: "./src"
```

## GitLab CI/CD

`ruff format`을 `ruff check`와 병렬로 실행하려면 `.gitlab-ci.yml`에 다음 구성을 추가하세요. `ruff check`는
GitLab의 코드 품질 보고서와 호환되는 보고서를 생성합니다.

```yaml
.base_ruff:
  stage: build
  interruptible: true
  image:
    name: ghcr.io/astral-sh/ruff:0.17.8-alpine
  before_script:
    - cd $CI_PROJECT_DIR
    - ruff --version

Ruff Check:
  extends: .base_ruff
  script:
    - ruff check --output-format=gitlab --output-file=code-quality-report.json
  artifacts:
    reports:
      codequality: $CI_PROJECT_DIR/code-quality-report.json

Ruff Format:
  extends: .base_ruff
  script:
    - ruff format --diff
```

## pre-commit

Ruff는 [`ruff-pre-commit`](https://github.com/astral-sh/ruff-pre-commit)을 통해
[pre-commit](https://pre-commit.com) 훅으로 사용할 수 있습니다.

```yaml
- repo: https://github.com/astral-sh/ruff-pre-commit
  # Ruff version.
  rev: v0.17.8
  hooks:
    # Run the linter.
    - id: ruff-check
    # Run the formatter.
    - id: ruff-format
```

린트 수정을 활성화하려면 린트 훅에 `--fix` 인자를 추가하세요.

```yaml
- repo: https://github.com/astral-sh/ruff-pre-commit
  # Ruff version.
  rev: v0.17.8
  hooks:
    # Run the linter.
    - id: ruff-check
      args: [ --fix ]
    # Run the formatter.
    - id: ruff-format
```

Jupyter Notebook에서 실행하지 않으려면 허용된 파일 형식 목록에서 `jupyter`를 제거하세요.

```yaml
- repo: https://github.com/astral-sh/ruff-pre-commit
  # Ruff version.
  rev: v0.17.8
  hooks:
    # Run the linter.
    - id: ruff-check
      types_or: [ python, pyi ]
      args: [ --fix ]
    # Run the formatter.
    - id: ruff-format
      types_or: [ python, pyi ]
```

`--fix`와 함께 실행할 때는 Ruff의 린트 훅을 Ruff의 포매터 훅보다 _앞에_, 그리고 Black, isort 및 다른 형식 지정
도구보다 _앞에_ 배치해야 합니다. Ruff의 수정 동작이 형식을 다시 지정해야 하는 코드 변경을 출력할 수 있기 때문입니다.

`--fix` 없이 실행할 때는 Ruff의 포매터 훅을 Ruff의 린트 훅 앞이나 뒤 어디에든 배치할 수 있습니다.

(Ruff 구성에서 [린터와 포매터의 비호환성](formatter.md#conflicting-lint-rules)을 피하는 한, `ruff format`은 새로운
린트 오류를 일으키지 않으므로 `ruff check --fix` _뒤에_ Ruff의 형식 지정 훅을 실행해도 안전합니다.)

## `mdformat`

[mdformat](https://mdformat.readthedocs.io/en/stable/users/plugins.html#code-formatter-plugins)은 Markdown 안의
코드 블록 형식을 지정할 수 있습니다. [`mdformat-ruff`](https://github.com/Freed-Wu/mdformat-ruff) 플러그인을
사용하면 mdformat이 Ruff로 Python 코드 블록의 형식을 지정할 수 있습니다.


## Docker

Ruff는 `ruff` 바이너리가 포함된 distroless Docker 이미지를 제공합니다. 다음 태그가 게시됩니다.

- `ruff:latest`
- `ruff:{major}.{minor}.{patch}`, 예: `ruff:0.6.6`
- `ruff:{major}.{minor}`, 예: `ruff:0.6`(최신 패치 버전)

또한 ruff는 다음 이미지를 게시합니다.

<!-- prettier-ignore -->
- `alpine:3.20` 기반:
  - `ruff:alpine`
  - `ruff:alpine3.20`
- `debian:bookworm-slim` 기반:
  - `ruff:debian-slim`
  - `ruff:bookworm-slim`
- `buildpack-deps:bookworm` 기반:
  - `ruff:debian`
  - `ruff:bookworm`

distroless 이미지와 마찬가지로 각 이미지는 `ruff:{major}.{minor}.{patch}-{base}`와 `ruff:{major}.{minor}-{base}`
형태의 ruff 버전 태그로 게시됩니다. 예: `ruff:0.6.6-alpine`.


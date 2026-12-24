<!-- 원문: https://docs.astral.sh/uv/guides/integration/github/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# GitHub Actions에서 uv 사용하기

## 설치

GitHub Actions에서는 공식 [`astral-sh/setup-uv`](https://github.com/astral-sh/setup-uv) 액션을 권장합니다. 이
액션은 uv를 설치하고, PATH에 추가하고, (선택적으로) 캐시를 유지하는 등의 작업을 하며, uv가 지원하는 모든 플랫폼을
지원합니다.

기본적으로 `astral-sh/setup-uv`는 최신 uv 릴리스를 설치합니다.

대부분의 사용자에게는 `version: latest-known`을 설정하여, 고정된 액션에 체크섬이 번들된 최신 uv 릴리스를 설치하는
것을 권장합니다. `require-checksums: true`를 사용하면 액션에 러너 플랫폼용 체크섬이 없을 때 설치가 실패합니다.

```yaml title="example.yml" hl_lines="11-15"
name: Example

jobs:
  uv-example:
    name: python
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true
```

uv를 특정 릴리스로 고정할 수도 있습니다:

```yaml title="example.yml" hl_lines="14"
name: Example

jobs:
  uv-example:
    name: python
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: "0.13.9"
          require-checksums: true
```

## Python 설정하기

`python install` 명령으로 Python을 설치할 수 있습니다:

```yaml title="example.yml" hl_lines="17 18"
name: Example

jobs:
  uv-example:
    name: python
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true

      - name: Set up Python
        run: uv python install
```

이 방법은 프로젝트에 고정된 Python 버전을 따릅니다.

또는 공식 GitHub `setup-python` 액션을 사용할 수 있습니다. GitHub가 러너와 함께 Python 버전을 캐시하므로 이
방법이 더 빠를 수 있습니다.

프로젝트에 고정된 버전을 사용하려면
[`python-version-file`](https://github.com/actions/setup-python/blob/main/docs/advanced-usage.md#using-the-python-version-file-input)
옵션을 설정하세요:

```yaml title="example.yml" hl_lines="14"
name: Example

jobs:
  uv-example:
    name: python
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: "Set up Python"
        uses: actions/setup-python@5fda3b95a4ea91299a34e894583c3862153e4b97 # v7.0.0
        with:
          python-version-file: ".python-version"

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true
```

또는 `pyproject.toml` 파일을 지정하여, 고정된 버전을 무시하고 프로젝트의 `requires-python` 제약 조건과 호환되는
최신 버전을 사용할 수 있습니다:

```yaml title="example.yml" hl_lines="14"
name: Example

jobs:
  uv-example:
    name: python
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: "Set up Python"
        uses: actions/setup-python@5fda3b95a4ea91299a34e894583c3862153e4b97 # v7.0.0
        with:
          python-version-file: "pyproject.toml"

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true
```

## 여러 Python 버전

매트릭스로 여러 Python 버전을 테스트할 때는 `astral-sh/setup-uv`로 Python 버전을 설정하세요. 이 설정은
`pyproject.toml`이나 `.python-version` 파일의 Python 버전 지정을 재정의합니다:

```yaml title="example.yml" hl_lines="20"
jobs:
  build:
    name: continuous-integration
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version:
          - "3.10"
          - "3.11"
          - "3.12"

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Install uv and set the Python version
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true
          python-version: ${{ matrix.python-version }}
```

`setup-uv` 액션을 사용하지 않는다면 `UV_PYTHON` 환경 변수를 설정할 수 있습니다:

```yaml title="example.yml" hl_lines="12"
jobs:
  build:
    name: continuous-integration
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version:
          - "3.10"
          - "3.11"
          - "3.12"
    env:
      UV_PYTHON: ${{ matrix.python-version }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

## 동기화하고 실행하기

uv와 Python을 설치한 뒤에는 `uv sync`로 프로젝트를 설치하고 `uv run`으로 환경에서 명령을 실행할 수 있습니다:

```yaml title="example.yml" hl_lines="17 18 20-22"
name: Example

jobs:
  uv-example:
    name: python
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true

      - name: Install the project
        run: uv sync --locked --all-extras --dev

      - name: Run tests
        # For example, using `pytest`
        run: uv run pytest tests
```

!!! tip

    [`UV_PROJECT_ENVIRONMENT` 설정](../../concepts/projects/config.md#project-environment-path)을 사용하면
    가상 환경을 만드는 대신 시스템 Python 환경에 설치할 수 있습니다.

## 캐싱

워크플로 실행 사이에 uv의 캐시를 저장하면 CI 시간이 개선될 수 있습니다.

[`astral-sh/setup-uv`](https://github.com/astral-sh/setup-uv)에는 캐시를 유지하는 기능이 내장되어
있습니다:

```yaml title="example.yml"
- name: Enable caching
  uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
  with:
    version: latest-known
    require-checksums: true
    enable-cache: true
```

또는 `actions/cache` 액션으로 캐시를 직접 관리할 수 있습니다:

```yaml title="example.yml"
jobs:
  install_job:
    env:
      # Configure a constant location for the uv cache
      UV_CACHE_DIR: /tmp/.uv-cache

    steps:
      # ... setup up Python and uv ...

      - name: Restore uv cache
        uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
        with:
          path: /tmp/.uv-cache
          key: uv-${{ runner.os }}-${{ hashFiles('uv.lock') }}
          restore-keys: |
            uv-${{ runner.os }}-${{ hashFiles('uv.lock') }}
            uv-${{ runner.os }}

      # ... install packages, run tests, etc ...

      - name: Minimize uv cache
        run: uv cache prune --ci
```

`uv cache prune --ci` 명령은 캐시의 크기를 줄이는 데 사용하며 CI에 최적화되어 있습니다. 성능에 미치는 영향은
설치하는 패키지에 따라 다릅니다.

!!! tip

    `uv pip`을 사용한다면 캐시 키에 `uv.lock` 대신 `requirements.txt`를 사용하세요.

!!! note

    [post-job-hook]: https://docs.github.com/en/actions/hosting-your-own-runners/managing-self-hosted-runners/running-scripts-before-or-after-a-job

    임시가 아닌 자체 호스팅 러너를 사용하면 기본 캐시 디렉터리가 끝없이 커질 수 있습니다. 이 경우 작업 사이에 캐시를
    공유하는 것이 최적이 아닐 수 있습니다. 대신 캐시를 GitHub Workspace 안으로 옮기고, 작업이 끝나면
    [Post Job Hook][post-job-hook]으로 제거하세요.

    ```yaml
    install_job:
      env:
        # Configure a relative location for the uv cache
        UV_CACHE_DIR: ${{ github.workspace }}/.cache/uv
    ```

    post job hook을 사용하려면 자체 호스팅 러너에서 `ACTIONS_RUNNER_HOOK_JOB_STARTED` 환경 변수를 아래와 같은 정리
    스크립트의 경로로 설정해야 합니다.

    ```sh title="clean-uv-cache.sh"
    #!/usr/bin/env sh
    uv cache clean
    ```

## `uv pip` 사용하기

uv 프로젝트 인터페이스 대신 `uv pip` 인터페이스를 사용한다면 uv는 기본적으로 가상 환경을 요구합니다. 시스템 환경에
패키지를 설치할 수 있게 하려면 `uv pip`을 호출할 때 `--system` 플래그를 사용하거나 `UV_PIP_SYSTEM_PYTHON` 변수를
설정하세요.

`UV_PIP_SYSTEM_PYTHON` 변수는 여러 범위에서 정의할 수 있습니다.

최상위 수준에 정의하여 전체 워크플로에 적용합니다:

```yaml title="example.yml"
env:
  UV_PIP_SYSTEM_PYTHON: 1

jobs: ...
```

또는 워크플로의 특정 작업에 적용합니다:

```yaml title="example.yml"
jobs:
  install_job:
    env:
      UV_PIP_SYSTEM_PYTHON: 1
    ...
```

또는 작업의 특정 단계에 적용합니다:

```yaml title="example.yml"
steps:
  - name: Install requirements
    run: uv pip install -r requirements.txt
    env:
      UV_PIP_SYSTEM_PYTHON: 1
```

한 번의 호출에서만 적용하지 않으려면 `--no-system`을 전달하세요.

## 비공개 저장소

프로젝트에 비공개 GitHub 저장소에 있는 [의존성](../../concepts/projects/dependencies.md#git)이 있다면, uv가
이를 가져올 수 있도록 [개인용 액세스 토큰(PAT)][PAT]을 구성해야 합니다.

비공개 저장소에 대한 읽기 권한이 있는 PAT를 만든 다음 [저장소 시크릿][repository secret]으로 추가하세요.

그런 다음 (GitHub Actions 러너에 기본으로 설치된) [`gh`](https://cli.github.com/) CLI를 사용하여, `github.com`에
호스팅된 저장소에 대한 쿼리에 PAT를 사용하도록
[Git 자격 증명 도우미](../../concepts/authentication/git.md#git-credential-helpers)를 구성할 수
있습니다.

예를 들어 저장소 시크릿의 이름을 `MY_PAT`로 지었다면 다음과 같이 합니다:

```yaml title="example.yml"
steps:
  - name: Register the personal access token
    run: echo "${{ secrets.MY_PAT }}" | gh auth login --with-token
  - name: Configure the Git credential helper
    run: gh auth setup-git
```

[PAT]:
https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
[repository secret]:
https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository

## PyPI에 게시하기

uv를 사용하여 GitHub Actions에서 패키지를 빌드하고 PyPI에 게시할 수 있습니다. 이 가이드와 함께
[astral-sh/trusted-publishing-examples](https://github.com/astral-sh/trusted-publishing-examples)에서
독립적인 예제를 제공합니다. 이 워크플로는
[Trusted Publishing](https://docs.pypi.org/trusted-publishers/)을 사용하므로 자격 증명을 구성할 필요가
없습니다.

예제 워크플로에서는 스크립트를 사용하여 소스 배포판과 wheel이 모두 작동하는지, 빠뜨린 파일이 없는지 테스트합니다. 이
단계는 권장하지만 선택 사항입니다.

!!! important

    이 예제 워크플로는 두 개의 별도 작업(`build`와 `publish`)을 사용하므로, `id-token: write`를 통해 게시 자격 증명에
    접근할 수 있는 게시 단계가 빌드 단계와 권한을 공유하지 않습니다. 이렇게 하면 공급망 공격의 노출 면이 줄어듭니다.

먼저 프로젝트에 릴리스 워크플로를 추가합니다:

```yaml title=".github/workflows/release.yml"
name: "Publish release to PyPI"

on:
  push:
    tags:
      # Publish on version tags, e.g. v0.1.0
      - "v[0-9]+.[0-9]+.[0-9]+"
      - "v[0-9]+.[0-9]+.[0-9]+rc[0-9]+"
      - "v[0-9]+.[0-9]+.[0-9]+[ab][0-9]+"

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - name: Checkout
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false

      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true
          enable-cache: false

      - name: Build
        run: uv build

      # Optional, but recommended: run smoke tests on distributions
      - name: Smoke test (wheel)
        run: uv run --isolated --no-project --with dist/*.whl tests/smoke_test.py
      - name: Smoke test (source distribution)
        run: uv run --isolated --no-project --with dist/*.tar.gz tests/smoke_test.py

      - name: Upload distributions as artifacts
        uses: actions/upload-artifact@043fb46d1a93c77aae656e7c1c64a875d1fc6a0a # v7.0.1
        with:
          name: dist
          path: dist/

  publish:
    needs:
      - build
    runs-on: ubuntu-latest
    environment:
      name: pypi
    permissions:
      id-token: write
    steps:
      - name: Install uv
        uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          version: latest-known
          require-checksums: true
          enable-cache: false

      - name: Download distributions artifact
        uses: actions/download-artifact@3e5f45b2cfb9172054b4087a40e8e0b5a5461e7c # v8.0.1
        with:
          name: dist
          path: dist/

      - name: Generate PEP 740 attestations
        uses: astral-sh/attest-action@39b6ce43875c196a579e31635b11aa2a2036384a # v0.0.7

      - name: Publish
        run: uv publish
```

그런 다음 GitHub 저장소의 "Settings" -> "Environments"에서 워크플로에 정의된 환경을 만듭니다.

!["Settings" -> "Environments"에서 "pypi" 환경을 추가하는 방법을 보여 주는 GitHub 설정 대화 상자](../../../../uv/assets/github-add-environment.png.webp)

PyPI 프로젝트 설정의 "Publishing"에서 프로젝트에
[Trusted Publisher](https://docs.pypi.org/trusted-publishers/adding-a-publisher/)를 추가합니다. 모든 필드가
GitHub 구성과 일치하는지 확인하세요.

![신뢰할 수 있는 게시자 구성에서 모든 필드를 설정하는 방법을 보여 주는 PyPI 프로젝트 게시 설정 대화 상자](../../../../uv/assets/pypi-add-trusted-publisher.png.webp)

저장한 뒤에는 다음과 같습니다:

![구성된 신뢰할 수 있는 게시 설정을 보여 주는 PyPI 프로젝트 게시 설정 대화 상자](../../../../uv/assets/pypi-with-trusted-publisher.png.webp)

마지막으로 릴리스에 태그를 지정하고 푸시합니다. 워크플로의 패턴과 일치하도록 태그가 `v`로 시작하는지 확인하세요.

```console
$ git tag -a v0.1.0 -m v0.1.0
$ git push --tags
```

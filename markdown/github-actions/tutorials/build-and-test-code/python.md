<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/python | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Python 빌드와 테스트

Python 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Python 패키지를 빌드, 테스트, 게시하는 방법을 보여 줍니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 Python과 PyPy가 포함됩니다. 아무것도 설치할 필요가 없습니다! 최신 소프트웨어와 미리 설치된 Python 및 PyPy 버전의 전체 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML과 GitHub Actions 구문을 잘 알고 있어야 합니다. 자세한 내용은 [워크플로 작성하기](../../how-tos/write-workflows/index.md)를 참고하세요.

Python과 pip를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 다음을 참고하세요.

- [Getting started with Python](https://www.python.org/about/gettingstarted/)
- [Pip 패키지 관리자](https://pypi.org/project/pip/)

## Python 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 리포지토리에 `.py` 파일이 하나 이상 이미 있는 경우 작동하는 Python용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "Python application"을 검색합니다.
1. "Python application" 워크플로에서 **Configure**를 클릭합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 Python 버전을 변경합니다.
1. **Commit changes**를 클릭합니다.

    `python-app.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## Python 버전 지정하기

GitHub 호스팅 러너에 미리 설치된 Python 또는 PyPy 버전을 사용하려면 `setup-python` 액션을 사용하세요. 이 액션은 각 러너의 도구 캐시에서 특정 버전의 Python 또는 PyPy를 찾아 필요한 바이너리를 `PATH`에 추가하며, 이는 작업의 나머지 기간 동안 유지됩니다. 특정 버전의 Python이 도구 캐시에 미리 설치되어 있지 않으면 `setup-python` 액션이 [`python-versions`](https://github.com/actions/python-versions) 리포지토리에서 적절한 버전을 다운로드하고 설정합니다.

`setup-python` 액션은 여러 러너와 여러 Python 버전에서 일관된 동작을 보장하므로 GitHub Actions에서 Python을 사용하는 권장 방법입니다. 자체 호스팅 러너를 사용하는 경우 Python을 설치하고 `PATH`에 추가해야 합니다. 자세한 내용은 [`setup-python` 액션](https://github.com/marketplace/actions/setup-python)을 참고하세요.

아래 표는 각 GitHub 호스팅 러너의 도구 캐시 위치를 설명합니다.

|| Ubuntu | Mac | Windows |
|------|-------|------|----------|
|**도구 캐시 디렉터리** |`/opt/hostedtoolcache/*`|`/Users/runner/hostedtoolcache/*`|`C:\hostedtoolcache\windows\*`|
|**Python 도구 캐시**|`/opt/hostedtoolcache/Python/*`|`/Users/runner/hostedtoolcache/Python/*`|`C:\hostedtoolcache\windows\Python\*`|
|**PyPy 도구 캐시**|`/opt/hostedtoolcache/PyPy/*`|`/Users/runner/hostedtoolcache/PyPy/*`|`C:\hostedtoolcache\windows\PyPy\*`|

자체 호스팅 러너를 사용하는 경우 `setup-python` 액션을 사용해 종속성을 관리하도록 러너를 구성할 수 있습니다. 자세한 내용은 `setup-python` README의 [자체 호스팅 러너에서 setup-python 사용하기](https://github.com/actions/setup-python#using-setup-python-with-a-self-hosted-runner)를 참고하세요.

GitHub는 유의적 버전 구문을 지원합니다. 자세한 내용은 [유의적 버전 사용하기](https://docs.npmjs.com/about-semantic-versioning#using-semantic-versioning-to-specify-update-types-your-package-can-accept)와 [유의적 버전 명세](https://semver.org/)를 참고하세요.

### 여러 Python 버전 사용하기

다음 예는 작업에 매트릭스를 사용해 여러 Python 버전을 설정합니다. 자세한 내용은 [워크플로에서 작업의 변형 실행하기](../../how-tos/write-workflows/choose-what-workflows-do/run-job-variations.md)를 참고하세요.

```yaml
name: Python package

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["pypy3.10", "3.9", "3.10", "3.11", "3.12", "3.13"]

    steps:
      - uses: actions/checkout@v6
      - name: Set up Python ${{ matrix.python-version }}
        uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python-version }}
      # You can test your matrix by printing the current Python version
      - name: Display Python version
        run: python -c "import sys; print(sys.version)"
```

### 특정 Python 버전 사용하기

특정 버전의 Python을 구성할 수 있습니다. 예를 들면 3.12입니다. 또는 유의적 버전 구문을 사용해 최신 부 릴리스를 가져올 수 있습니다. 이 예에서는 Python 3의 최신 부 릴리스를 사용합니다.

```yaml
name: Python package

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v6
      - name: Set up Python
        # This is the version of the action for setting up Python, not the Python version.
        uses: actions/setup-python@v5
        with:
          # Semantic version range syntax or exact version of a Python version
          python-version: '3.x'
          # Optional - x64 or x86 architecture, defaults to x64
          architecture: 'x64'
      # You can test your matrix by printing the current Python version
      - name: Display Python version
        run: python -c "import sys; print(sys.version)"
```

### 버전 제외하기

사용할 수 없는 Python 버전을 지정하면 `setup-python`이 `##[error]Version 3.7 with arch x64 not found` 같은 오류와 함께 실패합니다. 오류 메시지에는 사용할 수 있는 버전이 포함됩니다.

실행하고 싶지 않은 Python 구성이 있으면 워크플로에서 `exclude` 키워드를 사용할 수도 있습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategy)을 참고하세요.

```yaml
name: Python package

on: [push]

jobs:
  build:

    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
        python-version: ["3.9", "3.11", "3.13", "pypy3.10"]
        exclude:
          - os: macos-latest
            python-version: "3.11"
          - os: windows-latest
            python-version: "3.11"
```

### 기본 Python 버전 사용하기

`setup-python`은 종속성을 명시적으로 만드는 데 도움이 되므로 이를 사용해 워크플로에서 사용할 Python 버전을 구성하는 것이 좋습니다. `setup-python`을 사용하지 않으면 셸에서 `python`을 호출할 때 `PATH`에 설정된 기본 Python 버전이 사용됩니다. 기본 Python 버전은 GitHub 호스팅 러너마다 다르므로 예기치 않은 변경이 발생하거나 예상보다 오래된 버전이 사용될 수 있습니다.

| GitHub 호스팅 러너 | 설명 |
|----|----|
| Ubuntu | Ubuntu 러너에는 `/usr/bin/python`과 `/usr/bin/python3` 아래에 여러 버전의 시스템 Python이 설치되어 있습니다. Ubuntu와 함께 패키징되어 제공되는 Python 버전은 GitHub가 도구 캐시에 설치하는 버전과는 별개로 추가된 것입니다. |
| Windows | 도구 캐시에 있는 Python 버전을 제외하면 Windows에는 이에 상응하는 시스템 Python 버전이 함께 제공되지 않습니다. 다른 러너와 일관된 동작을 유지하고 `setup-python` 액션 없이도 Python을 바로 사용할 수 있도록 GitHub는 도구 캐시의 몇 가지 버전을 `PATH`에 추가합니다.|
| macOS | macOS 러너에는 도구 캐시에 포함된 버전 외에도 둘 이상의 시스템 Python 버전이 설치되어 있습니다. 시스템 Python 버전은 `/usr/local/Cellar/python/*` 디렉터리에 있습니다. |

## 종속성 설치하기

GitHub 호스팅 러너에는 pip 패키지 관리자가 설치되어 있습니다. 코드를 빌드하고 테스트하기 전에 pip를 사용해 PyPI 패키지 레지스트리에서 종속성을 설치할 수 있습니다. 예를 들어 아래 YAML은 `pip` 패키지 설치 프로그램과 `setuptools` 및 `wheel` 패키지를 설치하거나 업그레이드합니다.

종속성을 캐시해 워크플로 속도를 높일 수도 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Set up Python
  uses: actions/setup-python@v5
  with:
    python-version: '3.x'
- name: Install dependencies
  run: python -m pip install --upgrade pip setuptools wheel
```

### requirements 파일

`pip`를 업데이트한 후 일반적인 다음 단계는 `requirements.txt`에서 종속성을 설치하는 것입니다. 자세한 내용은 [pip](https://pip.pypa.io/en/stable/cli/pip_install/#example-requirements-file)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Set up Python
  uses: actions/setup-python@v5
  with:
    python-version: '3.x'
- name: Install dependencies
  run: |
    python -m pip install --upgrade pip
    pip install -r requirements.txt
```

### 종속성 캐싱하기

[`setup-python` 액션](https://github.com/actions/setup-python)을 사용해 종속성을 캐시하고 복원할 수 있습니다.

다음 예는 pip의 종속성을 캐시합니다.

```yaml
steps:
- uses: actions/checkout@v6
- uses: actions/setup-python@v5
  with:
    python-version: '3.12'
    cache: 'pip'
- run: pip install -r requirements.txt
- run: pip test
```

기본적으로 `setup-python` 액션은 전체 리포지토리에서 종속성 파일(pip의 경우 `requirements.txt`, pipenv의 경우 `Pipfile.lock`, poetry의 경우 `poetry.lock`)을 검색합니다. 자세한 내용은 `setup-python` README의 [패키지 종속성 캐싱](https://github.com/actions/setup-python#caching-packages-dependencies)을 참고하세요.

사용자 지정 요구 사항이 있거나 캐싱을 더 세밀하게 제어해야 하는 경우 [`cache` 액션](https://github.com/marketplace/actions/cache)을 사용할 수 있습니다. pip는 러너의 운영 체제에 따라 서로 다른 위치에 종속성을 캐시합니다. 캐시해야 하는 경로는 사용하는 운영 체제에 따라 위의 Ubuntu 예와 다를 수 있습니다. 자세한 내용은 `cache` 액션 리포지토리의 [Python 캐싱 예](https://github.com/actions/cache/blob/main/examples.md#python---pip)를 참고하세요.

## 코드 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다.

### pytest와 pytest-cov로 테스트하기

이 예는 `pytest`와 `pytest-cov`를 설치하거나 업그레이드합니다. 그런 다음 테스트가 실행되어 JUnit 형식으로 출력되고, 코드 커버리지 결과는 Cobertura로 출력됩니다. 자세한 내용은 [JUnit](https://junit.org/junit5/)과 [Cobertura](https://cobertura.github.io/cobertura/)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Set up Python
  uses: actions/setup-python@v5
  with:
    python-version: '3.x'
- name: Install dependencies
  run: |
    python -m pip install --upgrade pip
    pip install -r requirements.txt
- name: Test with pytest
  run: |
    pip install pytest pytest-cov
    pytest tests.py --doctest-modules --junitxml=junit/test-results.xml --cov=com --cov-report=xml --cov-report=html
```

!!! tip "Tip"

    이 예는 이미 Cobertura XML 커버리지 보고서(`--cov-report=xml`)를 생성합니다. 커버리지 결과를 풀 리퀘스트에 직접 표시하려면 `actions/upload-code-coverage` 액션을 사용해 보고서를 업로드하세요. [리포지토리의 코드 커버리지 설정하기](https://docs.github.com/en/code-security/how-tos/maintain-quality-code/set-up-code-coverage)를 참고하세요.

### Ruff를 사용해 코드 린트 및/또는 서식 지정하기

다음 예는 `ruff`를 설치하거나 업그레이드하고 이를 사용해 모든 파일을 린트합니다. 자세한 내용은 [Ruff](https://docs.astral.sh/ruff)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Set up Python
  uses: actions/setup-python@v5
  with:
    python-version: '3.x'
- name: Install the code linting and formatting tool Ruff
  run: pipx install ruff
- name: Lint code with Ruff
  run: ruff check --output-format=github --target-version=py39
- name: Check code formatting with Ruff
  run: ruff format --diff --target-version=py39
  continue-on-error: true
```

서식 지정 단계에는 `continue-on-error: true`가 설정되어 있습니다. 이렇게 하면 서식 지정 단계가 성공하지 못하더라도 워크플로가 실패하지 않습니다. 모든 서식 오류를 해결한 후에는 이 옵션을 제거해 워크플로가 새 문제를 잡아내게 할 수 있습니다.

### tox로 테스트 실행하기

GitHub Actions를 사용하면 tox로 테스트를 실행하고 작업량을 여러 작업에 분산할 수 있습니다. 특정 버전을 지정하는 대신 `-e py` 옵션을 사용해 tox를 호출하여 `PATH`에 있는 Python 버전을 선택해야 합니다. 자세한 내용은 [tox](https://tox.readthedocs.io/en/latest/)를 참고하세요.

```yaml
name: Python package

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        python: ["3.9", "3.11", "3.13"]

    steps:
      - uses: actions/checkout@v6
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python }}
      - name: Install tox and any other packages
        run: pip install tox
      - name: Run tox
        # Run tox using the version of Python in `PATH`
        run: tox -e py
```

## 워크플로 데이터를 아티팩트로 패키징하기

워크플로가 완료된 후 볼 수 있도록 아티팩트를 업로드할 수 있습니다. 예를 들어 로그 파일, 코어 덤프, 테스트 결과 또는 스크린샷을 저장해야 할 수 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

다음 예는 `upload-artifact` 액션을 사용해 `pytest` 실행의 테스트 결과를 보관하는 방법을 보여 줍니다. 자세한 내용은 [`upload-artifact` 액션](https://github.com/actions/upload-artifact)을 참고하세요.

```yaml
name: Python package

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["3.9", "3.10", "3.11", "3.12", "3.13"]

    steps:
      - uses: actions/checkout@v6
      - name: Setup Python # Set Python version
        uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python-version }}
      # Install pip and pytest
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install pytest
      - name: Test with pytest
        run: pytest tests.py --doctest-modules --junitxml=junit/test-results-${{ matrix.python-version }}.xml
      - name: Upload pytest test results
        uses: actions/upload-artifact@v4
        with:
          name: pytest-results-${{ matrix.python-version }}
          path: junit/test-results-${{ matrix.python-version }}.xml
        # Use always() to always run this step to publish test results when there are test failures
        if: ${{ always() }}
```

## PyPI에 게시하기

CI 테스트가 통과하면 Python 패키지를 PyPI에 게시하도록 워크플로를 구성할 수 있습니다. 이 섹션에서는 릴리스를 게시할 때마다 GitHub Actions를 사용해 패키지를 PyPI에 업로드하는 방법을 보여 줍니다. 자세한 내용은 [리포지토리의 릴리스 관리하기](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)를 참고하세요.

아래의 예제 워크플로는 [신뢰할 수 있는 게시(Trusted Publishing)](https://docs.pypi.org/trusted-publishers/)를 사용해 PyPI에 인증하므로 수동으로 구성한 API 토큰이 필요하지 않습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Upload Python Package

on:
  release:
    types: [published]

permissions:
  contents: read

jobs:
  release-build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-python@v5
        with:
          python-version: "3.x"

      - name: Build release distributions
        run: |
          # NOTE: put your own distribution build steps here.
          python -m pip install build
          python -m build

      - name: Upload distributions
        uses: actions/upload-artifact@v4
        with:
          name: release-dists
          path: dist/

  pypi-publish:
    runs-on: ubuntu-latest

    needs:
      - release-build

    permissions:
      # IMPORTANT: this permission is mandatory for trusted publishing
      id-token: write

    # Dedicated environments with protections for publishing are strongly recommended.
    environment:
      name: pypi
      # OPTIONAL: uncomment and update to include your PyPI project URL in the deployment status:
      # url: https://pypi.org/p/YOURPROJECT

    steps:
      - name: Retrieve release distributions
        uses: actions/download-artifact@v5
        with:
          name: release-dists
          path: dist/

      - name: Publish release distributions to PyPI
        uses: pypa/gh-action-pypi-publish@6f7e8d9c0b1a2c3d4e5f6a7b8c9d0e1f2a3b4c5d
```

필요한 PyPI 설정을 포함해 이 워크플로에 대한 자세한 내용은
[PyPI에서 OpenID Connect 구성하기](../../how-tos/secure-your-work/security-harden-deployments/oidc-in-pypi.md)를 참고하세요.

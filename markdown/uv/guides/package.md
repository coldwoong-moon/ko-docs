<!-- 원문: https://docs.astral.sh/uv/guides/package/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# 패키지 빌드하고 게시하기

uv는 `uv build`로 Python 패키지를 소스 배포판과 바이너리 배포판으로 빌드하고, `uv publish`로 레지스트리에
업로드하는 것을 지원합니다.

## 프로젝트 준비하기

프로젝트를 게시하기 전에 배포용으로 패키징할 준비가 되었는지 확인해야 합니다.

프로젝트의 `pyproject.toml`에 `[build-system]` 정의가 없다면, uv는 프로젝트에서 `uv sync` 작업을 할 때
프로젝트를 빌드하지 않지만 `uv build`를 할 때는 레거시 setuptools 빌드 시스템으로 대체합니다.

!!! note

    `uv init`으로 만든 프로젝트에는 기본적으로 `[build-system]` 정의가 포함됩니다.

빌드 시스템을 구성할 것을 강력히 권장합니다. 빌드 시스템에 대한 자세한 내용은
[프로젝트 구성](../concepts/projects/config.md#build-systems) 문서를 참조하세요.

## 패키지 빌드하기

`uv build`로 패키지를 빌드합니다:

```console
$ uv build
```

기본적으로 `uv build`는 현재 디렉터리의 프로젝트를 빌드하고, 빌드한 아티팩트를 `dist/` 하위 디렉터리에
놓습니다.

또는 `uv build <SRC>`로 지정한 디렉터리의 패키지를 빌드하거나, `uv build --package <PACKAGE>`로 현재
워크스페이스에서 지정한 패키지를 빌드할 수 있습니다.

!!! info

    기본적으로 `uv build`는 `pyproject.toml`의 `build-system.requires` 섹션에 있는 빌드 의존성을 해결할 때
    `tool.uv.sources`를 따릅니다. 패키지를 게시할 때는 `uv build --no-sources`를 실행하여, `tool.uv.sources`가
    비활성화된 상태에서도 패키지가 올바르게 빌드되는지 확인하는 것을 권장합니다.
    [`pypa/build`](https://github.com/pypa/build) 같은 다른 빌드 도구를 사용할 때가 이런 경우입니다.

## 버전 업데이트하기

`uv version` 명령은 패키지를 게시하기 전에 버전을 업데이트하는 편의 기능을 제공합니다.
[패키지의 버전을 읽는 방법은 프로젝트 문서를 참조하세요](projects.md#viewing-your-version).

정확한 버전으로 업데이트하려면 위치 인자로 지정하세요:

```console
$ uv version 1.0.0
hello-world 0.7.0 => 1.0.0
```

`pyproject.toml`을 업데이트하지 않고 변경 사항을 미리 보려면 `--dry-run` 플래그를 사용하세요:

```console
$ uv version 2.0.0 --dry-run
hello-world 1.0.0 => 2.0.0
$ uv version
hello-world 1.0.0
```

패키지 버전의 구성 요소를 올리려면 `--bump` 옵션을 사용하세요:

```console
$ uv version --bump minor
hello-world 1.2.3 => 1.3.0
```

`--bump` 옵션은 다음의 일반적인 버전 구성 요소를 지원합니다: `major`, `minor`, `patch`, `stable`,
`alpha`, `beta`, `rc`, `post`, `dev`. 두 번 이상 지정하면 가장 큰 구성 요소(`major`)부터 가장 작은 구성
요소(`dev`)까지 순서대로 적용됩니다.

선택적으로 `--bump <component>=<value>`로 숫자 값을 지정하여 결과 구성 요소를 명시적으로 설정할 수 있습니다:

```console
$ uv version --bump patch --bump dev=66463664
hello-world 0.0.1 => 0.0.2.dev66463664
```

안정 버전에서 사전 릴리스 버전으로 옮기려면 사전 릴리스 구성 요소와 함께 major, minor, patch 구성 요소 중
하나를 올리세요:

```console
$ uv version --bump patch --bump beta
hello-world 1.3.0 => 1.3.1b1
$ uv version --bump major --bump alpha
hello-world 1.3.0 => 2.0.0a1
```

사전 릴리스에서 새 사전 릴리스 버전으로 옮길 때는 해당 사전 릴리스 구성 요소만 올리면 됩니다:

```console
$ uv version --bump beta
hello-world 1.3.0b1 => 1.3.0b2
```

사전 릴리스에서 안정 버전으로 옮길 때는 `stable` 옵션을 사용하여 사전 릴리스 구성 요소를 없앨 수 있습니다:

```console
$ uv version --bump stable
hello-world 1.3.1b2 => 1.3.1
```

!!! info

    기본적으로 `uv version`이 프로젝트를 수정하면 고정과 동기화를 수행합니다. 고정과 동기화를 모두 막으려면
    `--frozen`을 사용하세요. 동기화만 막으려면 `--no-sync`를 사용하세요.

## 패키지 게시하기

!!! note

    GitHub Actions에서 PyPI로 게시하는 전체 가이드는
    [GitHub 가이드](integration/github.md#publishing-to-pypi)에서 볼 수 있습니다.

`uv publish`로 패키지를 게시합니다:

```console
$ uv publish
```

`--token` 또는 `UV_PUBLISH_TOKEN`으로 PyPI 토큰을 설정하거나, `--username` 또는 `UV_PUBLISH_USERNAME`으로
사용자 이름을, `--password` 또는 `UV_PUBLISH_PASSWORD`로 비밀번호를 설정하세요. GitHub Actions나 다른 신뢰할
수 있는 게시자(Trusted Publisher)에서 PyPI로 게시할 때는 자격 증명을 설정할 필요가 없습니다. 대신
[PyPI 프로젝트에 신뢰할 수 있는 게시자를 추가](https://docs.pypi.org/trusted-publishers/adding-a-publisher/)하세요.

신뢰할 수 있는 게시를 사용하면 uv는 게시한 뒤에(게시에 실패하더라도) 수명이 짧은 PyPI 토큰을 무효화하려고
시도합니다. 이렇게 하면 원래 수명이 짧은 토큰의 노출 기간이 더 줄어듭니다.

무효화에 실패하면 uv는 게시 결과를 바꾸지 않고 경고를 출력합니다. `--token`이나 `UV_PUBLISH_TOKEN`으로
명시적으로 제공한 토큰은 폐기되지 않습니다.

!!! note

    PyPI는 더 이상 사용자 이름과 비밀번호를 사용한 게시를 지원하지 않으므로 토큰을 생성해야 합니다. 토큰을 사용하는
    것은 `--username __token__`을 설정하고 토큰을 비밀번호로 사용하는 것과 같습니다.

`[[tool.uv.index]]`로 사용자 정의 인덱스를 사용한다면 `publish-url`을 추가하고
`uv publish --index <name>`을 사용하세요. 예:

```toml
[[tool.uv.index]]
name = "testpypi"
url = "https://test.pypi.org/simple/"
publish-url = "https://test.pypi.org/legacy/"
explicit = true
```

!!! note

    `uv publish --index <name>`을 사용할 때는 `pyproject.toml`이 있어야 합니다. 즉, 게시용 CI 작업에 체크아웃
    단계가 있어야 합니다.

`uv publish`는 실패한 업로드를 재시도하지만, 일부 파일은 업로드되고 일부 파일은 누락된 채 중간에 게시가 실패할
수 있습니다. PyPI에서는 똑같은 명령을 다시 시도할 수 있으며, 이미 있는 동일한 파일은 무시됩니다. 다른
레지스트리에서는 패키지가 속한 인덱스 URL(게시 URL이 아님)과 함께 `--check-url <index url>`을 사용하세요.
`--index`를 사용하면 인덱스 URL이 확인 URL로 사용됩니다. uv는 레지스트리의 파일과 동일한 파일의 업로드를
건너뛰며, 경합하는 병렬 업로드도 처리합니다. 기존 파일은 이전에 레지스트리에 업로드한 파일과 정확히 일치해야
합니다. 이는 같은 버전에 내용이 다른 소스 배포판과 wheel을 실수로 게시하는 것을 막아 줍니다.

### 패키지와 함께 증명 업로드하기

!!! note

    일부 서드파티 패키지 인덱스는 증명(attestation)을 지원하지 않을 수 있으며, 증명이 포함된 업로드를 조용히
    무시하지 않고 거부할 수 있습니다. 업로드할 때 문제가 생기면 `--no-attestations`나
    `UV_PUBLISH_NO_ATTESTATIONS`를 사용하여 uv의 기본 동작을 비활성화할 수 있습니다.

!!! tip

    `uv publish`는 현재 증명을 생성하지 않습니다. 게시하기 전에 증명을 따로 만들어야 합니다.

`uv publish`는 PyPI처럼 [증명](https://peps.python.org/pep-0740/)을 지원하는 레지스트리에 증명을 업로드하는
것을 지원합니다.

uv는 증명을 자동으로 찾아 짝을 맞춥니다. 예를 들어 `dist/` 디렉터리가 다음과 같다면 `uv publish`는 증명을 해당
배포판과 함께 업로드합니다:

```console
$ ls dist/
hello_world-1.0.0-py3-none-any.whl
hello_world-1.0.0-py3-none-any.whl.publish.attestation
hello_world-1.0.0.tar.gz
hello_world-1.0.0.tar.gz.publish.attestation
```

## 패키지 설치하기

`uv run`으로 패키지를 설치하고 임포트할 수 있는지 테스트합니다:

```console
$ uv run --with <PACKAGE> --no-project -- python -c "import <PACKAGE>"
```

로컬 프로젝트 디렉터리에서 패키지를 설치하지 않도록 `--no-project` 플래그를 사용합니다.

!!! tip

    최근에 패키지를 설치했다면 캐시된 버전을 사용하지 않도록 `--refresh-package <PACKAGE>` 옵션을 포함해야 할 수
    있습니다.

## 다음 단계

패키지 게시에 대해 더 알아보려면 빌드와 게시에 관한
[PyPA 가이드](https://packaging.python.org/en/latest/guides/section-build-and-publish/)를
확인하세요.

또는 계속 읽어 uv를 다른 소프트웨어와 통합하는 [가이드](integration/index.md)를 살펴보세요.

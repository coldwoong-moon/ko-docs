<!-- 원문: https://docs.astral.sh/uv/concepts/projects/build/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 배포판 빌드하기

프로젝트를 다른 사람에게 배포하려면(예: PyPI 같은 인덱스에 업로드) 배포할 수 있는 형식으로 빌드해야 합니다.

Python 프로젝트는 일반적으로 소스 배포판(sdist)과 바이너리 배포판(wheel) 두 가지로 배포됩니다. 소스 배포판은 보통
프로젝트의 소스 코드와 추가 메타데이터를 담은 `.tar.gz`나 `.zip` 파일이고, 바이너리 배포판은 직접 설치할 수 있는 미리
빌드된 아티팩트를 담은 `.whl` 파일입니다.

!!! important

    `uv build`를 사용할 때 uv는 [빌드 프런트엔드](https://peps.python.org/pep-0517/#terminology-and-goals)로
    동작하며, 사용할 Python 버전을 결정하고 빌드 백엔드를 호출하기만 합니다. 포함되는 파일과 배포판 파일 이름 같은 빌드의
    세부 사항은 [`[build-system]`](config.md#build-systems)에 정의된 빌드 백엔드가 결정합니다. 빌드 구성에 대한 정보는
    해당 도구의 문서에서 찾을 수 있습니다.

## `uv build` 사용하기

`uv build`를 사용하여 프로젝트의 소스 배포판과 바이너리 배포판을 모두 빌드할 수 있습니다. 기본적으로 `uv build`는
현재 디렉터리의 프로젝트를 빌드하고 빌드된 아티팩트를 `dist/` 하위 디렉터리에 둡니다:

```console
$ uv build
$ ls dist/
example-0.1.0-py3-none-any.whl
example-0.1.0.tar.gz
```

`uv build path/to/project`처럼 `uv build`에 경로를 제공하여 다른 디렉터리의 프로젝트를 빌드할 수 있습니다.

`uv build`는 먼저 소스 배포판을 빌드한 다음 그 소스 배포판에서 바이너리 배포판(wheel)을 빌드합니다.

`uv build --sdist`로 `uv build`가 소스 배포판만, `uv build --wheel`로 바이너리 배포판만 빌드하도록 제한하거나,
`uv build --sdist --wheel`로 두 배포판을 모두 소스에서 빌드할 수 있습니다.

## 빌드 제약 조건

`uv build`는 빌드 과정에서 모든 빌드 요구 사항의 버전을 제한하는 데 사용할 수 있는 `--build-constraint`를 받습니다.
`--require-hashes`와 함께 사용하면 uv는 재현성을 위해 프로젝트를 빌드하는 데 사용된 요구 사항이 알려진 특정 해시와
일치하도록 강제합니다.

예를 들어 다음과 같은 `constraints.txt`가 있을 때:

```text
setuptools==68.2.2 --hash=sha256:b454a35605876da60632df1a60f736524eb73cc47bbc9f3f1ef1b644de74fd2a
```

다음을 실행하면 지정된 버전의 `setuptools`로 프로젝트를 빌드하고, 다운로드한 `setuptools` 배포판이 지정된 해시와
일치하는지 확인합니다:

```console
$ uv build --build-constraint constraints.txt --require-hashes
```

대신 전이 의존성을 포함한 모든 빌드 의존성에 해시를 요구하려면 `--require-build-hashes`를 사용하세요.

### 프로젝트 빌드 의존성 해시

예를 들어 프로젝트를 해결하고 설치하는 동안 빌드 의존성을 검증하려면, 워크스페이스의 `pyproject.toml`에 있는
[`build-constraint-dependencies`](https://docs.astral.sh/uv/reference/settings/#build-constraint-dependencies)에 해시를
추가하세요:

```toml
[tool.uv]
build-constraint-dependencies = [
    { requirement = "setuptools==68.2.2", hashes = ["sha256:b454a35605876da60632df1a60f736524eb73cc47bbc9f3f1ef1b644de74fd2a"] },
    "wheel<1",
]
```

uv는 고정된 빌드 의존성을 다운로드할 때 제공된 해시를 확인합니다. `wheel<1`처럼 해시가 없는 제약 조건도 허용됩니다.
전이 의존성을 포함한 모든 빌드 의존성에 해시를 요구하려면 `[tool.uv]` 아래에
[`require-build-hashes = true`](https://docs.astral.sh/uv/reference/settings/#require-build-hashes)를 설정하거나
`--require-build-hashes`를 전달하세요.

각 빌드 의존성을 정확한 버전으로 고정하고(또는 직접 URL을 사용하고) 해시를 제공해야 합니다. 해시는
`build-system.requires`의 URL 프래그먼트에서 가져올 수도 있지만, 빌드 백엔드가 반환하는 요구 사항에서는 가져올 수
없습니다.

빌드 격리가 비활성화되면 uv는 설치된 빌드 의존성을 해시 확인 없이 사용합니다. 또한 이미 설치된 패키지나 이전에 빌드된
wheel을 다시 확인하지 않습니다. 번들된 `uv_build` 백엔드는 uv 실행 파일의 일부이므로 해시가 필요하지 않습니다.

!!! note

    `--require-build-hashes`는 실험적입니다. 경고를 표시하지 않으려면
    `--preview-features build-dependency-hashes`를 사용하세요.

## PyPI 게시 방지하기

게시하고 싶지 않은 내부 패키지가 있다면 비공개로 표시할 수 있습니다:

```toml
[project]
classifiers = ["Private :: Do Not Upload"]
```

이 설정을 사용하면 PyPI가 업로드된 패키지의 게시를 거부합니다. 다른 레지스트리의 보안이나 개인 정보 보호 설정에는 영향을
주지 않습니다.

또한 [프로젝트별 PyPI API 토큰](https://pypi.org/help/#apitoken)만 생성하는 것을 권장합니다. 프로젝트와 일치하는
PyPI 토큰이 없으면 실수로 게시될 수 없습니다.

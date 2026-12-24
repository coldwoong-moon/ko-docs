<!-- 원문: https://docs.astral.sh/uv/concepts/projects/export/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# lockfile 내보내기

uv는 다른 도구나 워크플로와 통합할 수 있도록 lockfile을 다양한 형식으로 내보낼 수 있습니다. `uv export` 명령은 각각
다른 사용 사례에 적합한 여러 출력 형식을 지원합니다.

lockfile과 lockfile이 만들어지는 방식에 대한 자세한 내용은 [프로젝트 레이아웃](layout.md)과
[고정과 동기화](sync.md) 문서를 참조하세요.

## 내보내기 형식 개요

uv는 세 가지 내보내기 형식을 지원합니다:

- `requirements.txt`: 전통적인 pip 호환
  [요구 사항 파일 형식](https://pip.pypa.io/en/stable/reference/requirements-file-format/).
- `pylock.toml`: [PEP 751](https://peps.python.org/pep-0751/)에 정의된 표준 Python lockfile 형식.
- `CycloneDX`: 업계 표준 [소프트웨어 자재 명세서(SBOM)](https://cyclonedx.org/) 형식.

`--format` 플래그로 형식을 지정할 수 있습니다:

```console
$ uv export --format requirements.txt
$ uv export --format pylock.toml
$ uv export --format cyclonedx1.5
```

!!! tip

    기본적으로 `uv export`는 stdout에 출력합니다. 어떤 형식이든 파일에 쓰려면 `--output-file`을 사용하세요:

    ```console
    $ uv export --format requirements.txt --output-file requirements.txt
    $ uv export --format pylock.toml --output-file pylock.toml
    $ uv export --format cyclonedx1.5 --output-file sbom.json
    ```

## `requirements.txt` 형식

`requirements.txt` 형식은 Python 의존성에 가장 널리 지원되는 형식입니다. `pip`과 다른 Python 패키지 관리자에서 사용할
수 있습니다.

### 기본 사용법

```console
$ uv export --format requirements.txt
```

생성된 `requirements.txt` 파일은 `uv pip install`이나 `pip` 같은 다른 도구로 설치할 수 있습니다.

!!! note

    일반적으로 `uv.lock`과 `requirements.txt` 파일을 함께 사용하지 않는 것을 권장합니다. `uv.lock` 형식이 더 강력하며
    `requirements.txt`로 표현할 수 없는 기능을 포함합니다. `uv.lock` 파일을 내보내고 있다면 이슈를 열어 사용 사례를
    논의하는 것을 고려해 보세요.

## `pylock.toml` 형식

[PEP 751](https://peps.python.org/pep-0751/)은 Python 의존성을 위한 TOML 기반 lockfile 형식을 정의합니다. uv는
프로젝트의 의존성 lockfile을 이 형식으로 내보낼 수 있습니다.

### 기본 사용법

```console
$ uv export --format pylock.toml
```

상대 로컬 경로는 출력 파일의 디렉터리를 기준으로 작성됩니다. stdout에 쓸 때는 현재 작업 디렉터리를 기준으로 합니다.
다른 디렉터리에 `pylock.toml`을 쓸 때는 `--output-file`을 사용하세요.

## CycloneDX SBOM 형식

uv는 프로젝트의 의존성 lockfile을 CycloneDX 형식의 소프트웨어 자재 명세서(SBOM)로 내보낼 수 있습니다. SBOM은
애플리케이션에 있는 모든 소프트웨어 구성 요소의 포괄적인 목록을 제공하며, 보안 감사, 규정 준수, 공급망 투명성에
유용합니다.

!!! important

    CycloneDX로 내보내기 지원은 [미리 보기](../preview.md) 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.

### CycloneDX란?

[CycloneDX](https://cyclonedx.org/)는 소프트웨어 자재 명세서를 만들기 위한 업계 표준 형식입니다. CycloneDX는 기계가
읽을 수 있으며 보안 스캔 도구, 취약점 데이터베이스, 소프트웨어 구성 분석(SCA) 플랫폼에서 널리 지원됩니다.

### 기본 사용법

프로젝트의 lockfile을 CycloneDX SBOM으로 내보내려면 다음과 같이 합니다:

```console
$ uv export --format cyclonedx1.5
```

이렇게 하면 프로젝트와 모든 의존성을 담은 JSON으로 인코딩된 CycloneDX v1.5 문서가 생성됩니다.

### SBOM 구조

생성된 SBOM은 [CycloneDX 명세](https://cyclonedx.org/specification/overview/)를 따릅니다. uv는 구성 요소에 다음과
같은 사용자 정의 속성도 포함합니다:

- `uv:package:marker`: 환경 마커(예: `python_version >= "3.8"`)
- `uv:workspace:path`: 워크스페이스 멤버의 상대 경로

## 다음 단계

lockfile과 내보내기에 대한 자세한 내용은 [고정과 동기화](sync.md) 문서와
[명령 레퍼런스](https://docs.astral.sh/uv/reference/cli/#uv-export)를 참조하세요.

또는 계속해서 [프로젝트를 빌드하고 패키지 인덱스에 게시하는](../../guides/package.md) 방법을 알아보세요.

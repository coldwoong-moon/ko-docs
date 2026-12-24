<!-- 원문: https://docs.astral.sh/uv/concepts/projects/sync/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 고정과 동기화

고정(locking)은 프로젝트의 의존성을 [해결](../resolution.md)하여 [lockfile](layout.md#the-lockfile)로 만드는
과정입니다. 동기화(syncing)는 lockfile의 패키지 중 일부를
[프로젝트 환경](layout.md#the-project-environment)에 설치하는 과정입니다.

## 자동 고정과 동기화

uv에서 고정과 동기화는 _자동으로_ 이루어집니다. 예를 들어 `uv run`을 사용하면 요청한 명령을 호출하기 전에 프로젝트가
고정되고 동기화됩니다. 이렇게 하면 프로젝트 환경이 항상 최신 상태로 유지됩니다. 마찬가지로 `uv tree`처럼 lockfile을
읽는 명령도 실행하기 전에 자동으로 lockfile을 업데이트합니다.

자동 고정을 비활성화하려면 `--locked` 옵션을 사용하세요:

```console
$ uv run --locked ...
```

lockfile이 최신 상태가 아니면 uv는 lockfile을 업데이트하는 대신 오류를 발생시킵니다.

최신 상태인지 확인하지 않고 lockfile을 사용하려면 `--frozen` 옵션을 사용하세요:

```console
$ uv run --frozen ...
```

마찬가지로 환경이 최신 상태인지 확인하지 않고 명령을 실행하려면 `--no-sync` 옵션을 사용하세요:

```console
$ uv run --no-sync ...
```

## lockfile 확인하기

lockfile이 최신 상태인지 판단할 때 uv는 lockfile이 프로젝트 메타데이터와 일치하는지 확인합니다. 예를 들어
`pyproject.toml`에 의존성을 추가하면 lockfile이 오래된 것으로 간주됩니다. 마찬가지로 의존성의 버전 제약 조건을 바꿔서
고정된 버전이 제외되면 lockfile이 오래된 것으로 간주됩니다. 하지만 기존에 고정된 버전이 여전히 포함되도록 버전 제약
조건을 바꾸면 lockfile은 계속 최신 상태로 간주됩니다.

`uv lock`에 `--check` 플래그를 전달하여 lockfile이 최신 상태인지 확인할 수 있습니다:

```console
$ uv lock --check
```

이는 다른 명령의 `--locked` 플래그와 동등합니다.

!!! important

    uv는 패키지의 새 버전이 릴리스되어도 lockfile을 오래된 것으로 간주하지 않습니다. 의존성을 업그레이드하려면 lockfile을
    명시적으로 업데이트해야 합니다. 자세한 내용은
    [고정된 패키지 버전 업그레이드하기](#upgrading-locked-package-versions) 문서를 참조하세요.

## lockfile 만들기

lockfile은 [자동으로](#automatic-lock-and-sync) 만들어지지만, `uv lock`을 사용하여 명시적으로 만들거나 업데이트할
수도 있습니다:

```console
$ uv lock
```

## 환경 동기화하기

환경은 [자동으로](#automatic-lock-and-sync) 동기화되지만, `uv sync`를 사용하여 명시적으로 동기화할 수도 있습니다:

```console
$ uv sync
```

환경을 직접 동기화하는 것은 에디터가 올바른 버전의 의존성을 갖도록 하는 데 특히 유용합니다.

### 편집 가능 설치

환경을 동기화할 때 uv는 프로젝트(와 다른 워크스페이스 멤버)를 _편집 가능_ 패키지로 설치하므로, 변경 사항을 환경에
반영하기 위해 다시 동기화할 필요가 없습니다.

이 동작을 사용하지 않으려면 `--no-editable` 옵션을 사용하세요.

!!! note

    프로젝트에 빌드 시스템이 정의되어 있지 않으면 프로젝트가 설치되지 않습니다. 자세한 내용은
    [빌드 시스템](config.md#build-systems) 문서를 참조하세요.

### 불필요한 패키지 처리

`uv sync`는 기본적으로 "정확한" 동기화를 수행합니다. 즉, 설치 대상으로 선택되지 않은 패키지를 모두 제거합니다.

불필요한 패키지를 유지하려면 `--inexact` 플래그를 사용하세요:

```console
$ uv sync --inexact
```

반면 `uv run`은 기본적으로 "정확하지 않은" 동기화를 사용하여, 필요한 모든 패키지가 설치되도록 하지만 불필요한 패키지는
제거하지 않습니다. `uv run`에서 정확한 동기화를 활성화하려면 `--exact` 플래그를 사용하세요:

```console
$ uv run --exact ...
```

### 선택적 의존성 동기화하기

uv는 `[project.optional-dependencies]` 테이블에서 선택적 의존성을 읽습니다. 이를 흔히 "extra"라고 합니다.

uv는 기본적으로 extra를 동기화하지 않습니다. extra를 포함하려면 `--extra` 옵션을 사용하세요.

```console
$ uv sync --extra foo
```

모든 extra를 한 번에 활성화하려면 `--all-extras` 옵션을 사용하세요.

선택적 의존성을 관리하는 방법에 대한 자세한 내용은
[선택적 의존성](dependencies.md#optional-dependencies) 문서를 참조하세요.

### 개발 의존성 동기화하기

uv는 ([PEP 735](https://peps.python.org/pep-0735/)에 정의된) `[dependency-groups]` 테이블에서 개발 의존성을
읽습니다.

`dev` 그룹은 특별히 취급되어 기본적으로 동기화됩니다. 기본값을 바꾸는 방법에 대한 자세한 내용은
[기본 그룹](dependencies.md#default-groups) 문서를 참조하세요.

`--no-dev` 플래그를 사용하여 `dev` 그룹을 제외할 수 있습니다.

`--only-dev` 플래그를 사용하여 프로젝트와 그 의존성 _없이_ `dev` 그룹만 설치할 수 있습니다.

`--all-groups`, `--no-default-groups`, `--group <name>`, `--only-group <name>`, `--no-group <name>` 옵션으로 추가
그룹을 포함하거나 제외할 수 있습니다. `--only-group`의 의미는 `--only-dev`와 같습니다. 즉, 프로젝트가 포함되지
않습니다. 하지만 `--only-group`은 기본 그룹도 제외합니다.

그룹 제외는 항상 포함보다 우선하므로, 다음과 같은 명령에서는:

```
$ uv sync --no-group foo --group foo
```

`foo` 그룹이 설치되지 않습니다.

개발 의존성을 관리하는 방법에 대한 자세한 내용은
[개발 의존성](dependencies.md#development-dependencies) 문서를 참조하세요.

## 고정된 패키지 버전 업그레이드하기

기존 `uv.lock` 파일이 있으면 uv는 `uv sync`와 `uv lock`을 실행할 때 이전에 고정된 패키지 버전을 우선합니다. 패키지
버전은 프로젝트의 의존성 제약 조건이 이전에 고정된 버전을 제외할 때만 바뀝니다.

모든 패키지를 업그레이드하려면 다음과 같이 합니다:

```console
$ uv lock --upgrade
```

다른 모든 패키지의 고정된 버전을 유지하면서 단일 패키지를 최신 버전으로 업그레이드하려면 다음과 같이 합니다:

```console
$ uv lock --upgrade-package <package>
```

단일 패키지를 특정 버전으로 업그레이드하려면 다음과 같이 합니다:

```console
$ uv lock --upgrade-package <package>==<version>
```

모든 경우에 업그레이드는 프로젝트의 의존성 제약 조건 안으로 제한됩니다. 예를 들어 프로젝트가 패키지의 상한을 정의하면
업그레이드는 그 버전을 넘지 않습니다.

!!! note

    uv는 Git 의존성에도 비슷한 로직을 적용합니다. 예를 들어 Git 의존성이 `main` 브랜치를 참조하면, `--upgrade`나
    `--upgrade-package` 플래그를 사용하지 않는 한 uv는 `main` 브랜치의 최신 커밋보다 기존 `uv.lock` 파일의 고정된 커밋
    SHA를 우선합니다.

이 플래그를 `uv sync`나 `uv run`에 제공하여 lockfile _과_ 환경을 모두 업데이트할 수도 있습니다.

## lockfile 내보내기

uv를 다른 도구나 워크플로와 통합해야 한다면 `uv.lock`을 `requirements.txt`, `pylock.toml`(PEP 751), CycloneDX SBOM을
포함한 다양한 형식으로 내보낼 수 있습니다.

```console
$ uv export --format requirements.txt
$ uv export --format pylock.toml
$ uv export --format cyclonedx1.5
```

모든 내보내기 형식과 사용 사례에 대한 포괄적인 설명은 [내보내기 가이드](export.md)를 참조하세요.

## 부분 설치

Docker 이미지를 빌드할 때 레이어 캐싱을 최적화하는 경우처럼, 설치를 여러 단계로 수행하는 것이 유용할 때가 있습니다.
`uv sync`에는 이를 위한 여러 플래그가 있습니다.

- `--no-install-project`: 현재 프로젝트를 설치하지 않습니다
- `--no-install-workspace`: 루트 프로젝트를 포함하여 어떤 워크스페이스 멤버도 설치하지 않습니다
- `--no-install-package <NO_INSTALL_PACKAGE>`: 지정한 패키지를 설치하지 않습니다

이러한 옵션을 사용해도 대상의 모든 의존성은 여전히 설치됩니다. 예를 들어 `--no-install-project`는 _프로젝트_ 를
생략하지만 그 의존성은 하나도 생략하지 않습니다.

이러한 플래그를 잘못 사용하면 패키지에 의존성이 누락될 수 있으므로 환경이 손상될 수 있습니다.

## 악성코드 검사

!!! important

    동기화 시 악성코드 검사는 [미리 보기](../preview.md) 상태이며 안정화될 때까지 변경될 수 있습니다.

동기화하는 동안 uv는 lockfile을 [OSV](https://osv.dev)와 대조하여 알려진 악성코드가 있는지 가볍게 검사할 수
있습니다. OSV는 OpenSSF의
[악성 패키지 데이터베이스](https://github.com/ossf/malicious-packages)에 있는 MAL 권고를 참조합니다.

고정된 의존성이 악성코드 권고와 일치하면 동기화가 중단됩니다.

악성코드 검사를 활성화하려면 uv 설정에서 `audit.malware-check = true`를 설정하거나 환경에
`UV_MALWARE_CHECK=1`을 설정하세요.

다른 취약점 서비스를 사용하려면 uv 설정에서 `audit.malware-check-url`을 설정하거나 환경에
`UV_MALWARE_CHECK_URL`을 설정하세요.

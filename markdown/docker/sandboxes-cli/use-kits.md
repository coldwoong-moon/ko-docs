<!-- 원문: https://docs.docker.com/sandboxes-cli/use-kits/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트로 샌드박스 실행하기

**제공 상태:** 얼리 액세스

에이전트를 시작하려면 `sbx run`에 워크로드 키트를 지정합니다. `claude` 같은 기본 제공 이름을 사용하거나 팀원이 게시한 워크로드 참조를 지정하세요. 샌드박스를 만들 때 도구를 추가하려면 `--kit`으로 호환되는 믹스인(mixin)을 선택합니다. 키트 유형은 [키트](../sandboxes/kits/index.md)를 참고하세요.

기본 제공 에이전트는 v3 믹스인만 받아들입니다. v2 믹스인이 있다면 기본 제공 에이전트와 함께 사용하기 전에 [v3로 마이그레이션](../sandboxes/kits/migrate.md)하세요.

## 키트 실행하기

`claude`, `codex` 같은 기본 제공 이름은 Docker Hub의 `docker.io/sbx/<NAME>:latest`에 게시된 키트로 해석됩니다. 예를 들어 `codex`는 `docker.io/sbx/codex:latest`로 해석됩니다. 특정 버전을 실행하려면 에이전트 이름을 태그가 붙은 워크로드 참조로 바꿉니다. 다음 예시는 Codex 0.155.1을 실행합니다.

```console
$ sbx run docker.io/sbx/codex:0.155.1 --name codex-project
```

같은 워크로드를 클라우드에서 실행하려면 [클라우드 샌드박스 구독](cloud/index.md#prerequisites)이 있는 계정으로 로그인하고 `--cloud`를 추가합니다.

```console
$ sbx --cloud run docker.io/sbx/codex:0.155.1 --name codex-cloud
```

대상을 선택하기 전에 워크로드에 필요한 [기능(capability)](https://docs.docker.com/sandboxes/kits/author/capabilities/)을 확인하세요. 예를 들어 호스트 디렉터리가 필요한 키트에는 로컬 샌드박스가 필요합니다.

### 게시된 워크로드

에이전트 버전을 고정하려면 `sbx run` 또는 `sbx create`에 다음 참조 중 하나를 사용합니다.

워크로드의 에이전트 이름은 저장소 이름의 마지막 구성 요소에서 가져옵니다. 예를 들어 `sbx/claude`는 `claude`를 등록합니다. 샌드박스의 `--name`을 바꿔도 에이전트 이름은 바뀌지 않습니다.

| 기본 제공 에이전트 | 워크로드 OCI 참조 |
| --- | --- |
| `claude` | `docker.io/sbx/claude:2.1.267` |
| `codex` | `docker.io/sbx/codex:0.155.1` |
| `copilot` | `docker.io/sbx/copilot:1.0.86` |
| `cursor` | `docker.io/sbx/cursor:2026.09.18-9a7762b` |
| `devin` | `docker.io/sbx/devin:3000.10.31` |
| `docker-agent` | `docker.io/sbx/docker-agent:1.141.0` |
| `droid` | `docker.io/sbx/droid:0.223.0` |
| `kiro` | `docker.io/sbx/kiro:1.0.0` |
| `opencode` | `docker.io/sbx/opencode:1.18.31` |
| `shell` | `docker.io/sbx/shell:1.0.0` |

[샌드박스 환경 파일](configuration/environment-files.md)에서는 `kits` 아래에 워크로드 참조를 나열하고 `agent`를 `claude`처럼 해당 저장소 이름으로 설정합니다.

`sbx/playwright`, `sbx/codex-mixin`처럼 게시된 `sbx/*` 믹스인을 이 워크로드와 조합할 수 있습니다. 소스는 [docker/sbx-kits-contrib의 v3 브랜치](https://github.com/docker/sbx-kits-contrib/tree/v3)에 있습니다. 더 많은 소스 예시는 [sandbox-kit-spec](https://github.com/docker/sandbox-kit-spec/tree/main/examples)을 참고하세요.

키트 릴리스를 선택하려면 버전 태그를, 정확한 콘텐츠를 식별하려면 다이제스트를 사용합니다. `latest` 태그는 더 최신 `sbx` 릴리스가 필요한 키트로 옮겨 갈 수 있습니다. 키트를 선택하기 전에 [버전 호환성](../sandboxes/kits/index.md#version-compatibility), [키트 기능 지원](https://docs.docker.com/sandboxes/kits/author/capabilities/), 게시자의 요구 사항을 확인하세요.

### 키트 소스 선택하기

게시된 워크로드와 믹스인은 Docker Hub의 [확인된 게시자의 샌드박스 키트](https://hub.docker.com/search?type=sbx_kit&badges=verified_publisher)에서 찾아볼 수 있습니다.

앞의 예시는 Docker Hub에 게시된 이미지를 사용합니다. 로컬 디렉터리나 Git 저장소의 키트도 실행할 수 있습니다. `--kit`으로 추가하는 믹스인에도 같은 소스 유형을 사용할 수 있습니다.

| 소스 | 참조 예시 |
| --- | --- |
| 게시된 이미지 | `docker.io/my-org/agent-kit:1.0.0` |
| 로컬 디렉터리 | `./my-agent` |
| Git 저장소 | `git+https://github.com/<ORG>/<REPOSITORY>.git#ref=<COMMIT>&dir=my-agent` |

Git 소스에서 `ref`는 리비전을 선택하고 `dir`은 키트의 하위 디렉터리를 선택합니다. Git URL에는 `&`가 들어갈 수 있으므로 셸 명령에서는 따옴표로 감쌉니다.

```console
$ sbx run "git+https://github.com/<ORG>/<REPOSITORY>.git#ref=<COMMIT>&dir=my-agent"
```

`sbx`는 샌드박스를 만들 때 게시된 이미지를 풀하고 로컬 또는 Git 소스를 빌드합니다. 소스 콘텐츠와 제공한 키트 인수가 바뀌지 않은 빌드는 캐시된 결과가 남아 있는 동안 이를 재사용합니다.

사용하지 않는 소스 키트 빌드 이미지는 7일 동안 참조되지 않으면 자동 정리 대상이 됩니다. 기존 샌드박스나 저장된 템플릿이 참조하는 이미지는 유지됩니다. 정리된 빌드를 나중에 사용할 때는 소스와 인수가 바뀌지 않았더라도 복원하거나 다시 빌드해야 할 수 있습니다.

기본적으로 원격 키트 소스는 Docker Hub로 제한됩니다. Git 소스나 다른 레지스트리를 사용하려면 [키트 소스 제한하기](#restrict-kit-sources)를 참고하세요. 로컬 샌드박스에서 비공개 이미지를 사용하는 방법은 [레지스트리 자격 증명](configuration/credentials/registry-access.md)을 참고하세요.

## 샌드박스 재사용하기

샌드박스는 생성될 때의 키트 구성을 유지합니다. 앞의 예시에서 만든 샌드박스로 돌아가려면 이름을 지정합니다.

```console
$ sbx run --name codex-project
```

키트 참조를 다시 지정할 필요는 없습니다. 다른 워크로드, 믹스인 조합, 인수 값을 사용해 보려면 다른 이름으로 샌드박스를 만들거나 기존 샌드박스를 다시 만드세요. 대체할 샌드박스를 만들 때는 워크로드와 믹스인을 모두 포함합니다.

## 런타임 접근 권한과 지침

키트는 필요한 서비스에 대한 접근 권한을 요청할 수 있습니다. 예를 들어 OpenAI 계정을 사용하는 Codex 워크로드에는 OpenAI에 대한 접근 권한이 필요합니다. API 키를 사용하는 로컬 샌드박스에서는 키를 로컬 시크릿 저장소에 저장합니다. 서드파티 키트가 접근 권한을 요청하면 승인하세요. 무인 실행을 준비하는 방법은 [자격 증명 바인딩](configuration/credentials/kit-approval.md)을 참고하세요.

키트가 접속하는 서비스와 시작할 때 실행하는 명령은 키트 문서에서 확인하세요. 클라우드 샌드박스에서는 클라우드 시크릿 저장소에 [시크릿을 구성](configuration/credentials/index.md)합니다.

네트워크 요청은 샌드박스의 네트워크 정책도 충족해야 합니다. 키트의 허용 규칙은 조직의 정책을 넘어서는 접근 권한을 부여할 수 없습니다. 연결이 실패하면 [정책 로그](#debug-kits)에서 어떤 규칙이 차단했는지 확인하세요.

키트는 도구 사용법에 관한 지침을 에이전트에 제공할 수도 있습니다. 이러한 지침은 샌드박스 안의 컨텍스트 파일에 저장됩니다. 키트와 함께 패키징된 파일은 `/usr/share/sandbox/kit/` 아래에 있습니다(예: `/usr/share/sandbox/kit/git-signing/git-signing-context.md`). Docker Sandboxes는 키트와 해당 컨텍스트 파일 경로의 목록을 `AGENTS.md`나 `CLAUDE.md` 같은 에이전트 지침에 추가하므로, 에이전트가 필요할 때 각 파일을 읽을 수 있습니다. 이렇게 하면 키트 안내가 프로젝트의 지침과 분리됩니다.

## 믹스인 추가하기

믹스인은 워크로드에 도구와 구성을 추가합니다. 샌드박스를 만들 때 믹스인을 추가하려면 `--kit`을 사용합니다.

예를 들어 내부 CLI 믹스인은 회사의 실행 파일을 네트워크 규칙 및 해당 API의 자격 증명 요청과 함께 패키징할 수 있습니다.

```console
$ sbx run codex --name codex-tools \
    --kit docker.io/<NAMESPACE>/company-cli:1.0.0
```

믹스인 참조를 조직에서 게시한 참조로 바꾸세요. 직접 빌드하려면 [도구 믹스인 빌드하기](../sandboxes/kits/author/tool-mixins.md)를 참고하세요. 믹스인이 요청하는 자격 증명을 로컬 시크릿 저장소에 저장하고, 확인 메시지가 나타나면 접근을 승인하세요.

Codex가 시작되면 `company-cli`를 사용할 수 있습니다. Docker Sandboxes는 워크로드와 믹스인 양쪽의 파일과 설정을 적용합니다.

### 여러 믹스인 조합하기

믹스인을 더 추가하려면 `--kit`을 반복합니다. 게시된 워크로드 세트에 호환되는 믹스인을 추가하거나, 믹스인만 들어 있는 세트를 `--kit`으로 전달할 수도 있습니다.

이미 세트에 들어 있는 키트는 추가하지 마세요. 두 키트가 같은 기능을 제공하면 Docker Sandboxes가 해당 조합을 거부할 수 있습니다.

조합을 하나의 참조로 게시하려면 [키트 세트 구성하기](../sandboxes/kits/author/kit-sets.md)를 참고하세요. 공유 샌드박스 구성에서 키트를 따로 유지하려면 [샌드박스 환경 파일](configuration/environment-files.md)에 나열합니다. 게시하는 키트마다 고유한 이미지 저장소 이름을 지정하세요. 같은 저장소의 태그가 다른 키트는 키트 이름이 같으며, Docker Sandboxes는 한 조합 안에서 중복된 이름을 거부합니다.

### 샌드박스의 믹스인 변경하기

다른 키트 조합을 사용하려면 다른 이름으로 샌드박스를 하나 더 만듭니다. 워크로드를 `sbx create` 또는 `sbx run`의 첫 번째 인수로 전달하고, 사용할 믹스인마다 `--kit`을 반복합니다.

새 샌드박스는 별도의 컨테이너 파일 시스템을 사용합니다. 빈 블록 스토리지로 시작하려면 [유지된 볼륨이 없는 이름](#keep-kit-data-when-recreating-a-sandbox)을 선택하세요.

## 키트 구성하기

필요한 믹스인을 각각 `--kit`으로 전달합니다. 믹스인에 특정 기능이 필요하면 그 기능을 제공하는 키트를 포함하세요. 플래그 순서를 바꾼다고 누락된 의존성이 충족되지는 않습니다. 예시는 [키트가 결합되는 방식](../sandboxes/kits/author/index.md#how-kits-fit-together)을 참고하세요.

## 키트에 인수 전달하기

키트는 린터 모드 같은 설정을 위한 인수를 노출할 수 있습니다. 인수 이름, 기본값, 허용되는 값은 키트 문서에서 확인하세요. 인수를 설정하려면 `--kit-arg name=value`를 사용합니다.

```console
$ sbx run docker.io/<NAMESPACE>/codex-tools:1.0.0 \
    --name codex-tools-fix --kit-arg lint_mode=fix
```

이 예시는 `lint_mode` 인수를 노출하는 워크로드 세트를 사용합니다. 이미지 참조를 자신의 세트가 게시된 참조로 바꾸세요. 자신의 세트에서 인수를 노출하려면 [구성 요소 인수 구성하기](../sandboxes/kits/author/kit-sets.md#configure-component-arguments)를 참고하세요.

인수 값은 일반 텍스트이며 셸 기록과 샌드박스 상태에 기록될 수 있습니다. 시크릿에는 [저장된 자격 증명](configuration/credentials/index.md)을 사용하세요.

### 특정 키트를 대상으로 지정하기

키트 접두사가 없는 인수는 선택한 키트 중 해당 인수를 선언한 모든 키트에 적용됩니다. 하나의 키트만 대상으로 지정하려면 `--kit-arg <HANDLE>.<ARGUMENT>=<VALUE>`를 사용합니다.

```console
$ sbx run docker.io/<NAMESPACE>/codex-tools:1.0.0 \
    --name codex-tools-fix --kit-arg codex-tools.lint_mode=fix
```

핸들은 키트를 식별하며 키트의 참조에서 가져옵니다.

| 키트 소스 | 핸들 |
| --- | --- |
| 게시된 이미지 | 저장소 이름의 마지막 부분(예: `codex-tools`) |
| 로컬 디렉터리 | 디렉터리 이름 |
| Git 저장소 | 선택한 하위 디렉터리 이름. 하위 디렉터리를 선택하지 않으면 저장소 이름 |

한 키트를 대상으로 지정한 값은 모든 키트에 제공한 값을 재정의합니다.

클라우드 샌드박스에서 믹스인의 인수를 설정하려면 `sbx --cloud create`에 같은 플래그를 사용합니다. 예를 들어 `version` 인수를 선언하는 믹스인을 다음과 같이 구성합니다.

```console
$ sbx --cloud create --name cloud-tools claude \
    --kit docker.io/<NAMESPACE>/company-cli:1.0.0 \
    --kit-arg company-cli.version=1.2
```

키트 참조와 인수를 키트 문서에 나온 것으로 바꾸세요. `company-cli` 접두사는 저장소 이름으로 키트를 지정합니다.

### 파일에서 인수 불러오기

재사용할 수 있는 파일에서 인수를 불러오려면 `--kit-args-file <FILE>`을 사용합니다. 한 줄에 하나씩 `name=value` 항목을 작성합니다. `--kit-arg`와 마찬가지로 이름 앞에 키트 핸들을 붙일 수 있습니다.

`--kit-arg`로 전달한 값은 파일의 값을 재정의합니다.

### 변경할 수 있는 설정

키트 세트에서는 작성자가 노출한 인수만 변경할 수 있습니다. 다른 구성 요소 인수는 세트가 게시될 때 고정됩니다.

도구 버전처럼 이미지 빌드 중에 선택되는 설정을 바꾸려면 이미지를 다시 빌드해야 합니다.

## 키트 데이터와 호스트 디렉터리

키트는 도구 설정, 기록, 기타 데이터를 위한 스토리지를 제공할 수 있습니다. 어떤 디렉터리를 사용할지, 그 내용이 영구적인지 임시적인지 또는 다른 샌드박스와 공유되는지는 키트가 결정합니다. 작업 보존을 키트에 의존하기 전에 키트 문서를 확인하세요.

### 키트 호스트 마운트의 디렉터리 선택하기

키트는 `host-mount@1`로 호스트 마운트를 선언하여 로컬 샌드박스 안에서 호스트 디렉터리를 사용할 수 있게 합니다. 기본적으로 이 디렉터리는 Docker Sandboxes가 관리합니다. 같은 키트 소스와 마운트 경로를 사용하는 샌드박스는 호스트 디렉터리를 공유하며, 샌드박스를 제거한 뒤에도 그 파일은 호스트에 남습니다. 블록 볼륨은 [샌드박스를 다시 만들 때 키트 데이터 유지하기](#keep-kit-data-when-recreating-a-sandbox)를 참고하세요.

대신 직접 호스트 디렉터리를 선택할 수도 있습니다. 키트 문서에서 샌드박스 경로를 확인한 다음 `sbx create` 또는 `sbx run`으로 샌드박스를 만들 때 `--mount HOST:SANDBOX_PATH`를 전달합니다. 예를 들어 게시된 키트가 `/home/agent/history`를 사용한다면 다음과 같습니다.

```console
$ mkdir -p ./history
$ sbx run docker.io/<NAMESPACE>/my-agent:1.0.0 --name my-agent \
    --mount ./history:/home/agent/history
```

호스트 디렉터리는 이미 있어야 하며, 샌드박스 경로는 키트가 선언한 호스트 마운트와 정확히 일치해야 합니다. 이 방법으로 다른 마운트 경로를 추가할 수는 없습니다. 선언된 경로가 더 있으면 `--mount`를 반복합니다. 이러한 선택은 샌드박스를 만들 때 고정됩니다. 호스트 디렉터리를 확인하려면 `sbx inspect <SANDBOX>`를 사용합니다.

환경 파일에서는 [`mounts`](configuration/environment-files.md#mounts)를 사용합니다. 호스트 디렉터리 바인딩은 로컬 샌드박스에서만 사용할 수 있습니다.

### 샌드박스를 다시 만들 때 키트 데이터 유지하기

키트가 `volume@1`로 선언한 로컬 블록 볼륨은 `sbx rm` 이후에도 남습니다. 같은 로컬 설치에서 같은 이름으로 샌드박스를 다시 만들면, 키트의 소스가 다르더라도 키트가 요청하는 경로에 유지된 볼륨이 다시 연결됩니다. 샌드박스 이름은 대소문자와 관계없이 일치하며, `/data`와 `/data/`처럼 동등한 경로도 일치합니다. 키트가 경로를 더 이상 사용하지 않으면 해당 볼륨은 나중에 재사용할 수 있도록 디스크에 남습니다.

유지된 경로에 대한 요청의 `size`, `mode`, `tmpfs`가 다르면 `sbx`는 경로와 충돌하는 설정을 보고하고 샌드박스 생성을 거부합니다. 데이터를 재사용하려면 호환되는 볼륨 설정을 사용하세요. 다른 워크로드나 게시자에게 새로운 블록 스토리지를 제공하려면 유지된 볼륨이 없는 샌드박스 이름을 선택하세요.

tmpfs는 임시 스토리지이며 샌드박스가 중지되면 내용이 사라집니다. 로컬 블록 볼륨은 호스트에 남습니다. 클라우드 볼륨은 Docker가 `sbx --cloud volume`을 통해 별도로 관리합니다. [영구 클라우드 볼륨 사용하기](cloud/usage.md#use-persistent-volumes)를 참고하세요.

샌드박스를 제거하기 전에 `sbx volume ls --sandbox <SANDBOX_NAME>`으로 어떤 키트 볼륨이 유지되는지 확인하세요. 컨테이너 파일 시스템과 목록에 없는 키트 볼륨에서 필요한 파일은 `sbx cp`로 저장하세요. [호스트와 샌드박스 간에 파일 복사하기](usage.md#copy-files-between-host-and-sandbox)를 참고하세요.

### 유지된 키트 볼륨 나열 및 제거하기

샌드박스를 제거한 뒤에도 샌드박스 이름으로 유지된 블록 볼륨을 나열할 수 있습니다.

```console
$ sbx volume ls --sandbox <SANDBOX_NAME>
```

목록에는 각 볼륨의 이름, 마운트 경로, 선언된 크기와 모드, 마운트 여부가 표시됩니다. 구조화된 출력을 얻으려면 `--format json`을 사용하고, 유지된 모든 로컬 볼륨을 보려면 `--sandbox`를 생략합니다. 파일을 보려면 볼륨이 마운트된 샌드박스에서 `sbx exec`를 사용합니다. 샌드박스를 이미 제거했다면 볼륨의 마운트 경로와 호환되는 설정을 선언하는 키트를 사용해 같은 이름으로 다시 만드세요.

유지된 로컬 볼륨을 영구적으로 삭제하려면 필요한 파일을 저장한 다음, 샌드박스가 아직 있으면 중지된 상태라도 제거합니다. `sbx volume ls`에 나온 볼륨 이름을 사용하고 삭제를 확인합니다.

```console
$ sbx volume rm <VOLUME_NAME>
```

나중에 같은 이름과 경로를 사용하는 샌드박스는 빈 볼륨으로 시작하며 다른 스토리지 설정을 요청할 수 있습니다.

### Claude Code와 Codex 대화 보존하기

로컬 샌드박스에서는 세션 믹스인을 추가하면 `--rm`을 사용할 때를 포함해 샌드박스를 제거하고 다시 만든 뒤에도 대화를 유지할 수 있습니다. 에이전트에 맞는 믹스인을 선택하세요.

=== "Claude Code"

    ```console
    $ sbx run --rm claude --kit sbx/claude-sessions:1.0.0
    ```

=== "Codex"

    ```console
    $ sbx run --rm codex --kit sbx/codex-sessions:1.0.0
    ```

대화를 시작한 다음 `/exit`를 입력합니다. 같은 프로젝트 디렉터리에서 같은 명령을 다시 실행하고, 에이전트 안에서 `/resume`을 입력해 저장된 대화를 선택합니다.

이 믹스인은 Docker Sandboxes가 관리하는 호스트 디렉터리에 세션 상태를 저장합니다. 호스트에서 직접 실행되는 Claude Code나 Codex와는 대화를 공유하지 않습니다. 샌드박스를 다시 만들 때마다 세션 믹스인을 포함하세요.

호스트 디렉터리를 선택하려면 [키트 호스트 마운트의 디렉터리 선택하기](#choose-directories-for-kit-host-mounts)를 참고하세요. 샌드박스 마운트 경로는 Claude Code가 `/home/agent/claude-history`, Codex가 `/home/agent/codex-history`입니다.

## 키트 소스 제한하기

[`kit.allowedSources`](configuration/settings.md#kitallowedsources)는 허용되는 원격 키트 소스를 제어합니다. 기본값은 Docker Hub를 허용합니다. Git 게시자를 포함하려면 허용할 접두사의 전체 목록을 설정합니다.

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/docker/"]'
```

접두사는 경로 세그먼트 경계에서 일치합니다. 로컬 소스 디렉터리는 `kit.allowLocalKits`로 별도로 제어하며, 기본값은 `true`입니다.

```console
$ sbx settings set kit.allowLocalKits false
```

기본값은 [키트 설정 레퍼런스](configuration/settings.md#kits)를 참고하세요.

## 키트 서명 검증하기

게시된 키트를 작성자의 서명 ID와 대조해 검증하려면 다음과 같이 합니다.

```console
$ sbx kit verify docker.io/<NAMESPACE>/my-kit:1.0.0 \
    --certificate-identity <SIGNER_IDENTITY> \
    --certificate-oidc-issuer <ISSUER_URL>
```

키 기반 서명에는 인증서 ID 및 발급자 옵션 대신 `--key cosign.pub`을 사용합니다. 예상되는 ID나 공개 키는 게시자에게서 받으세요.

키트를 불러올 때 신뢰할 수 있는 서명을 요구하려면 신뢰할 수 있는 서명자 정책을 구성한 다음 요구 사항을 켭니다.

```console
$ sbx settings set kit.trustedSigners \
    '[{"identity":"release-bot@example.com","issuer":"https://accounts.google.com"}]'
$ sbx settings set kit.requireSignature true
```

서명이 필수이면 서명된 OCI 이미지를 사용하세요. v3 키트에서는 로컬 디렉터리나 Git 소스에 서명할 수 없습니다.

## 키트 디버그하기

도구가 없거나 요청이 실패하면 실행 중인 샌드박스를 검사합니다.

```console
$ sbx exec <SANDBOX> -- which <TOOL>
$ sbx exec <SANDBOX> -- cat /home/agent/.config/<TOOL>/settings.json
$ sbx policy log
```

정책 로그에는 나가는 요청과 일치한 규칙이 표시됩니다. 이를 사용해 차단된 패키지 레지스트리나 API 호스트를 찾으세요. 자격 증명을 요청하는 키트를 추가한 뒤 다운로드가 실패한다면, 자격 증명 주입이 필요한 서비스 호스트만 대상으로 하는지 확인해 달라고 키트 작성자에게 요청하세요.

업데이트된 키트를 사용해 보려면 다른 이름으로 샌드박스를 만드세요. 기존 샌드박스를 재사용하면 기록된 키트 구성이 유지됩니다.

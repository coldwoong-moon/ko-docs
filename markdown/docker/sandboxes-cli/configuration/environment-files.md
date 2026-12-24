<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/environment-files/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스 환경 파일

환경 파일은 프로젝트의 샌드박스를 설정하는 방법을 기록합니다. 기여자는 로컬이나 클라우드에서 같은 에이전트, 키트, 환경 변수를 사용할 수 있습니다. CLI는 `sbx env`를 실행하는 컴퓨터에서 파일을 읽습니다.

도구와 그 요구 사항을 패키징하려면 [키트](../../sandboxes/kits/index.md)를 사용합니다. 프로젝트에 사용할 키트를 선택하고 키트를 실행할 샌드박스를 구성하려면 환경 파일을 사용합니다.

!!! note "Note"

    `sbx env`는 실험적 기능입니다. 명령 인터페이스와 파일 형식이 변경될 수 있습니다.

## 환경 시작하기

`web-app`이라는 프로젝트의 경우 환경 파일을 프로젝트 디렉터리 옆에 둡니다. 이렇게 하면 구성이 에이전트가 편집할 수 있는 작업 공간 밖에 있게 됩니다.

```text
web-app-env/
├── sbxenv.yaml
├── local.yaml
└── web-app/
```

`sbxenv.yaml`에서 에이전트를 선택하고, 샌드박스가 어디에서 실행되든 에이전트에 필요한 변수를 설정합니다.

```yaml
schemaVersion: "1"
name: web-app
agent: claude
env:
  NODE_ENV: test
```

로컬 개발을 위해 `local.yaml`에 작업 공간과 개발 포트를 추가합니다.

```yaml
workspace: ./web-app
ports:
  - sandbox: 3000
    host: 3000
```

에이전트의 [모델 소스를 선택](../start.md#choose-a-model-source)합니다. Docker 추론 크레딧을 사용하려면 `sbxenv.yaml`의 [`kits`](#kits) 아래에 추론 키트를 추가합니다. `web-app-env`에서 두 파일을 모두 CLI에 전달합니다.

```console
$ sbx env run sbxenv.yaml local.yaml
```

계획을 검토하고 승인합니다. CLI가 샌드박스를 만들고, `web-app`을 마운트하고, 포트 3000을 게시하고, Claude Code에 연결합니다. 샌드박스로 돌아가려면 같은 명령을 실행하세요. 로컬에서만 실행한다면 모든 설정을 `sbxenv.yaml`에 두고 해당 디렉터리에서 `sbx env run`을 실행할 수 있습니다.

### 클라우드 환경 사용하기

같은 프로젝트 파일을 별도의 클라우드 샌드박스에 사용할 수 있습니다. [클라우드 샌드박스 구독](../cloud/index.md#prerequisites)이 있는 계정으로 로그인하세요. 클라우드 구성을 미리 보려면 공유 파일만 전달합니다.

```console
$ sbx --cloud env plan sbxenv.yaml
```

클라우드 샌드박스에는 자체 파일 시스템이 있습니다. 프로젝트를 샌드박스로 복사하거나 그 안에 저장소를 클론하세요. 에이전트를 실행하고 변경 사항을 다시 가져오려면 [클라우드 샌드박스에서 프로젝트 작업하기](../cloud/environment-files.md)를 따르세요.

기존 파일을 조정하려면 호스트 마운트, 포트 매핑, 기타 로컬 설정을 로컬 실행에만 전달하는 파일로 옮기세요. 해당 설정은 [파일 레퍼런스](#file-reference)에서 확인할 수 있습니다. 클라우드 CLI는 호스트 명령을 실행하거나 샌드박스를 만들기 전에 지원되지 않는 선언을 거부합니다. 파일 경로를 전달하면 `~/.sbxenv.yaml`의 [사용자 기본값](#set-user-defaults)은 건너뜁니다.

### 환경 파일 보호하기

환경 파일은 호스트에서 실행되는 수명 주기, 시크릿, MCP 명령을 선언할 수 있습니다. 이후 호출에서 실행되는 내용을 에이전트가 바꿀 수 없도록 환경 파일을 쓰기 가능한 샌드박스 마운트 밖에 두세요. 이는 기본 작업 공간과 `additionalWorkspaces` 모두에 적용됩니다.

직접 마운트된 작업 공간에 환경 파일을 두어야 한다면 작업 공간 루트에 바로 두세요. `sbx`는 기본적으로 이 파일을 읽기 전용으로 마운트하지만, 하위 디렉터리에 있는 파일은 상위 디렉터리의 이름을 바꾸는 방식으로 여전히 교체될 수 있습니다.

에이전트가 파일을 편집하도록 의도한 로컬 환경에서는 `sandboxOptions.writableEnvFiles: true`를 설정합니다. 계획에는 파일이 쓰기 가능하다고 표시됩니다. 이후 호출이 호스트에서 실행하는 명령을 에이전트가 변경하는 것을 신뢰할 때만 이 옵션을 사용하세요.

## 명령

| 명령 | 설명 |
| --- | --- |
| `sbx env plan [PATH...]` | 환경을 변경하거나 승인하지 않고, 적용하면 무엇이 바뀌는지 표시 |
| [`sbx env run`](https://docs.docker.com/reference/cli/sbx/env/run/) `[PATH...] [-- ARG...]` | 승인된 계획을 적용하고, 필요하면 환경을 만든 뒤 연결 |
| [`sbx env create`](https://docs.docker.com/reference/cli/sbx/env/create/) `[PATH...]` | 승인된 계획을 적용하고 연결하지 않은 채 환경 생성 |
| [`sbx env exec`](https://docs.docker.com/reference/cli/sbx/env/exec/) `[PATH...] -- COMMAND [ARG...]` | 환경에서 명령을 실행하며, 샌드박스가 없으면 대화형으로 생성 제안 |
| [`sbx env rm`](https://docs.docker.com/reference/cli/sbx/env/rm/) `[PATH...]` | 삭제 계획을 표시한 다음 샌드박스와 계획에 명시된 리소스 제거 |

클라우드 환경에는 같은 명령을 `sbx --cloud env`로 사용합니다.

환경 파일을 사용하려면 경로를 `sbx env`에 전달합니다. 디렉터리를 전달하면 `sbx`가 그 안에서 `sbxenv.yaml`을 찾습니다. 경로를 전달하지 않으면 `sbx`는 명령을 실행한 디렉터리를 살펴보고, [사용자 기본값](#set-user-defaults)이 있으면 불러옵니다.

모든 `sbx env` 하위 명령은 `--name`을 받습니다. 이 플래그는 해당 명령의 샌드박스 이름을 설정하며, 파일의 `name` 필드나 자동으로 생성된 이름을 재정의합니다.

```console
$ sbx env create --name web-app-test
$ sbx env exec --name web-app-test -- npm test
$ sbx env rm --name web-app-test
```

명령마다 같은 파일 경로를 같은 순서로 사용하세요. `--name`을 설정했다면 그 이름도 유지하세요. CLI는 클라우드 샌드박스의 ID를 컴퓨터에 기록합니다. 다시 관리하려면 같은 컴퓨터, Docker 계정, 클라우드 엔드포인트를 사용하세요.

### 환경 샌드박스 만들기

연결하지 않고 샌드박스를 만듭니다.

```console
$ sbx env create
```

샌드박스를 만들고 에이전트에 연결하려면 대신 `sbx env run`을 사용합니다.

```console
$ sbx env run
```

두 명령 모두 [계획 승인 절차](#review-an-environment-plan)를 따르고 `initialize` [수명 주기 명령](#lifecycle)을 실행합니다. 샌드박스를 만든 후에는 반환하거나 연결하기 전에 `postCreate` 명령을 실행합니다.

샌드박스에서 명령을 실행하려면 `sbx env exec`를 사용합니다. 샌드박스가 없으면 표준 입력이 대화형일 때 `exec`가 생성을 제안합니다. 생성할 때는 명령을 실행하기 전에 같은 승인 및 수명 주기 절차를 따릅니다. 기존 샌드박스의 경우 `exec`는 수명 주기 명령을 건너뜁니다. 표준 입력이 비대화형이거나 `--no-input`을 사용한다면 먼저 `sbx env create`로 샌드박스를 만드세요. [자동화에서 환경 재사용하기](#reuse-an-environment-in-automation)를 참고하세요.

### 사용자 기본값 설정하기

여러 프로젝트에서 설정을 공유하려면 `~/.sbxenv.yaml`을 만듭니다. 예를 들어 다음 파일은 Claude를 에이전트로 선택하고 `sbx env`를 실행하는 디렉터리를 마운트합니다.

```yaml
schemaVersion: "1"
agent: claude
workspace: ${{ env.projectDir }}
```

이 파일을 홈 디렉터리에 저장한 상태에서 다음을 실행합니다.

```console
$ cd /projects/web-app
$ sbx env run
```

샌드박스는 `/projects/web-app`을 작업 공간으로 마운트합니다. `/projects/api`에서 같은 명령을 실행하면 대신 `/projects/api`를 마운트합니다. 두 프로젝트 어느 쪽에도 별도의 `sbxenv.yaml`이 필요하지 않습니다.

프로젝트에 `sbxenv.yaml`이 있으면 `sbx`는 이를 사용자 기본값과 결합합니다. 프로젝트 설정은 개별 기본값을 재정의합니다. 목록은 두 파일의 항목을 결합하며, 포트, MCP 서버 이름, 추가 작업 공간 대상이 일치하면 프로젝트 항목을 사용합니다. 자세한 내용은 [병합 규칙](#combine-team-defaults-and-personal-settings)을 참고하세요. 명령에 파일이나 디렉터리 경로를 전달하면 `sbx`는 `~/.sbxenv.yaml`을 건너뜁니다.

`~/.sbxenv.yaml`에서는 `workspace`를 `${{ env.projectDir }}`나 `${{ env.projectDir }}/src` 같은 하위 디렉터리로 설정할 수 있습니다. 이 파일에서 다른 작업 공간 경로는 허용되지 않습니다.

사용자 기본값 파일에서는 `name`을 설정할 수 없습니다. 샌드박스 이름은 프로젝트 환경 파일이나 `--name`으로 설정하세요.

### 디렉터리 참조하기

환경 파일에서 `${{ env.projectDir }}`와 `${{ env.fileDir }}`를 사용하여 절대 디렉터리 경로를 삽입할 수 있습니다. 이들은 호스트의 디렉터리를 가리킵니다.

#### 프로젝트 디렉터리

`${{ env.projectDir }}`는 프로젝트 디렉터리의 절대 경로입니다. `sbx`는 실행하는 명령에 따라 이 디렉터리를 선택합니다.

- `sbx env run`: 명령을 실행한 디렉터리.
- `sbx env run /projects/web-app`: `/projects/web-app`.
- `sbx env run /projects/web-app/custom.yaml`: 파일이 있는 디렉터리인 `/projects/web-app`.

여러 경로를 전달하면 첫 번째 경로가 프로젝트 디렉터리를 결정합니다. 해당 명령이 불러오는 모든 파일은 `env.projectDir`에 같은 값을 사용합니다.

각 프로젝트의 파일을 가리켜야 하는 공유 설정에 이 참조를 사용하세요. 예를 들어 `workspace: ${{ env.projectDir }}/src`는 어떤 프로젝트를 선택하든 그 프로젝트의 `src` 디렉터리를 마운트합니다.

#### 파일 디렉터리

`${{ env.fileDir }}`는 이 참조를 작성한 환경 파일이 있는 디렉터리의 절대 경로입니다. 예를 들어 `/shared/environment.yaml` 안에서 이 값은 `/shared`입니다.

환경 파일이 함께 저장된 파일을 찾아야 할 때 이 참조를 사용합니다. 예를 들어 설정 스크립트가 `/shared/scripts/setup.sh`라고 가정합니다. `/shared`에서 스크립트를 실행하려면 다음 [수명 주기 명령](#lifecycle)을 `/shared/environment.yaml`에 추가합니다.

```yaml
lifecycle:
  initialize:
    - command: ./scripts/setup.sh
      workdir: ${{ env.fileDir }}
```

다른 디렉터리에 있는 프로젝트에 이 환경 파일을 사용하더라도 명령은 `/shared`에서 실행됩니다.

상대 작업 공간 경로는 이미 환경 파일이 있는 디렉터리를 기준으로 합니다. 예를 들어 `/shared/environment.yaml`의 `workspace: ./src`는 `/shared/src`를 마운트합니다.

두 디렉터리 참조 모두 YAML 값에는 쓸 수 있지만 필드 이름이나 `args` 블록 안에는 쓸 수 없습니다.

### 환경 매개변수화하기

같은 환경 파일을 사용할 때마다 값이 달라져야 한다면 최상위 `args` 블록에 입력을 선언합니다. 각 인수에는 `default`와 `required: true` 중 정확히 하나가 있어야 합니다.

```yaml
schemaVersion: "1"
name: web-app
agent: claude

args:
  channel:
    default: stable
    description: Release channel
    enum:
      - stable
      - beta
  endpoint:
    required: true
    description: API endpoint
  cpus:
    default: "4"
    pattern: "[1-9][0-9]*"

env:
  RELEASE_CHANNEL: ${{ env.args.channel }}
  API_ENDPOINT: ${{ env.args.endpoint }}

sandboxOptions:
  cpus: ${{ env.args.cpus }}
```

YAML 값이 올 수 있는 곳이면 어디서나 선언된 인수를 `${{ env.args.NAME }}`으로 참조합니다. 참조는 필드 이름이나 `args` 블록 안에서는 사용할 수 없습니다. 따옴표 없는 참조는 치환 후 YAML 값으로 해석되므로 이 예시의 `cpus` 값은 정수가 됩니다. 문자열로 유지하려면 참조를 따옴표로 감싸세요.

모든 `sbx env` 명령은 반복할 수 있는 `--env-arg NAME=VALUE` 플래그를 받습니다. 플래그로 제공한 값은 환경 파일의 기본값을 대체합니다.

```console
$ sbx env run --env-arg endpoint=https://api.example.com --env-arg channel=beta
```

파일에서 값을 불러오려면 `--env-args-file`을 사용합니다. 비어 있지 않고 주석이 아닌 각 줄은 `NAME=VALUE` 형식이어야 합니다.

```text
# production.args
channel=beta
endpoint=https://api.example.com
```

```console
$ sbx env run --env-args-file production.args
```

인수 파일을 여러 개 전달할 수 있습니다. 나중 파일이 앞선 파일보다 우선하고, `--env-arg` 플래그가 모든 인수 파일보다 우선합니다. 값에는 `=`가 들어갈 수 있으며, 인수 파일의 값은 셸이 확장하지 않고 문자 그대로 읽습니다.

환경 파일에서 확장되는 변수 표현식은 인수 참조와 두 디렉터리 참조뿐입니다. `${VAR}` 같은 셸 스타일 표현식은 호스트 환경에서 확장되지 않습니다. 다른 달러 기호는 문자 그대로 유지되므로 `$PATH:/opt/bin` 같은 값은 바뀌지 않고 전달됩니다. 리터럴 텍스트 `${{ env.args.NAME }}`을 만들려면 `$${{ env.args.NAME }}`을 사용하세요. 치환된 값은 다시 확장되지 않습니다.

## 일반적인 워크플로

다음 예시들은 환경 파일 필드를 조합하여 프로젝트에 맞게 조정할 수 있는 구성을 만듭니다.

### 기본 제공 에이전트에 믹스인 추가하기

기본 제공 에이전트에 믹스인을 추가하려면 `kits`에 믹스인을 나열하고 `agent`에 기본 제공 이름을 사용합니다.

예를 들어 Playwright 믹스인과 함께 Claude Code 워크로드를 사용하려면 다음을 `web-app-env/playwright.sbxenv.yaml`로 저장합니다.

```yaml
schemaVersion: "1"
name: web-app-playwright
agent: claude
workspace: ./web-app

kits:
  - docker.io/sbx/playwright:1.61.1
```

`web-app-env`에서 다음을 실행합니다.

```console
$ sbx env run playwright.sbxenv.yaml
```

`agent` 값은 기본 제공 Claude Code 워크로드를 선택합니다. `web-app-playwright` 이름은 별도의 샌드박스를 만듭니다. 다른 에이전트는 [게시된 워크로드](../use-kits.md#published-workloads)를 참고하세요.

### 시작 명령 설정하기

`entrypoint`와 `cmd`를 설정하여 `sbx env run`이 샌드박스 안에서 실행할 내용을 선택합니다. 예를 들어 인수 두 개를 출력하려면 환경 파일에 다음 필드를 추가합니다.

```yaml
entrypoint: [/usr/bin/printf, '%s\n']
cmd: [default, 'two words']
```

```console
$ sbx env run
default
two words
```

각 필드는 문자열 목록입니다. `sbx`는 공백과 빈 문자열을 포함해 각 항목을 하나의 인수로 유지하면서 `cmd`를 `entrypoint` 뒤에 붙입니다. 인수는 셸 표현식으로 해석되지 않습니다. 셸 표현식을 실행하려면 `entrypoint: [/bin/sh, -c]`처럼 셸을 명시적으로 사용하세요.

`--` 뒤의 인수는 해당 실행에서 `cmd`를 대체하고 `entrypoint`는 유지합니다.

```console
$ sbx env run -- 'replacement argument'
replacement argument
```

앞선 환경 파일의 값을, 또는 어떤 파일도 설정하지 않았다면 에이전트의 기본값을 상속하려면 필드를 생략하거나 `null`로 설정합니다. 필드를 비우려면 `[]`로 설정합니다. 결합된 명령은 여전히 비어 있지 않은 실행 파일로 시작해야 합니다. 파일을 결합하면 나중의 `entrypoint`와 `cmd` 목록은 앞선 목록에 추가되지 않고 이를 대체합니다.

이 설정은 `sbx env run`에만 적용됩니다. 게시된 키트, 저장된 실행기, `sbx env exec`, 샌드박스의 PID 1은 바뀌지 않습니다. `--detach`를 사용하면 `run`은 샌드박스만 시작하고 시작 명령을 실행하지 않습니다. `--detach`는 `--` 뒤의 인수와 조합할 수 없습니다.

클라우드 샌드박스에서 시작 명령을 재정의하거나 `--` 뒤에 인수를 지정하면 새 세션이 시작됩니다. 에이전트에서 분리했다가 다시 연결하려면 추가 인수 없이 기본 시작 명령을 사용해야 합니다.

### 팀 기본값과 개인 설정 결합하기

공유 구성은 마운트된 작업 공간 밖에 있는 버전 관리되는 환경 디렉터리에 보관하세요. 컴퓨터별 설정은 버전 관리에서 제외된 파일에 넣으세요. 예를 들어 `base.sbxenv.yaml`을 `web-app` 디렉터리 옆에 커밋합니다.

```yaml
schemaVersion: "1"
name: web-app
agent: claude
workspace: ./web-app

env:
  NODE_ENV: development

sandboxOptions:
  cpus: 4
  memory: 8g
```

`local.sbxenv.yaml`을 `.gitignore`에 추가한 다음 개인 설정에 사용합니다.

```yaml
env:
  LOG_LEVEL: debug

sandboxOptions:
  memory: 12g
```

두 파일을 병합 순서대로 전달합니다.

```console
$ sbx env run base.sbxenv.yaml local.sbxenv.yaml
```

이 예시에서 샌드박스는 CPU 4개, 메모리 12 GB, 두 환경 변수를 모두 갖습니다. 각 상대 작업 공간 경로는 해당 경로를 선언한 파일의 디렉터리를 기준으로 해석됩니다.

#### 병합 규칙

파일은 전달한 순서대로 병합됩니다. 나중의 스칼라 값은 앞선 값을 재정의하고, 중첩된 매핑은 키별로 결합됩니다. 대부분의 목록은 각 파일의 항목을 이어 붙입니다. 예외는 다음과 같습니다.

- `ports`, `mcp.servers`, `additionalWorkspaces`: [목록 항목 재정의하기](#override-a-list-entry)에 설명된 대로 일치하는 항목은 마지막 항목을 사용합니다.
- `kits`: 소스가 같은 항목은 인수를 키별로 병합합니다. 나중의 인수 값이 우선하며 다른 인수는 보존됩니다.
- `entrypoint`와 `cmd`: 나중 목록이 앞선 목록을 대체합니다. 상속과 비우기는 [시작 명령 설정하기](#set-the-launch-command)를 참고하세요.

#### 목록 항목 재정의하기

포트, MCP 서버, 추가 작업 공간을 재정의하려면 같은 파일의 뒷부분이나 나중 파일에 일치하는 항목을 선언합니다. 마지막 항목이 앞선 항목 전체를 대체하고 목록에서 처음 위치를 유지합니다. 일치하지 않는 항목은 별도의 항목으로 유지됩니다.

예를 들어 개인 설정에서 샌드박스 포트 `8080`의 호스트 포트를 변경합니다.

```yaml
# base.sbxenv.yaml
ports:
  - sandbox: 8080
    host: 3000
```

```yaml
# local.sbxenv.yaml
ports:
  - sandbox: 8080
    host: 4000
```

`base.sbxenv.yaml`을 먼저 불러오면 결과는 샌드박스 포트 `8080`을 호스트 포트 `4000`에 게시하는 포트 항목 하나가 됩니다.

대체 항목에는 유지할 필드를 모두 포함하세요. 생략된 필드는 기본값을 사용합니다. 이 예시에서 `host`를 생략하면 임시 호스트 포트가 선택됩니다. 마찬가지로 대체 작업 공간에서 `readOnly`를 생략하면 쓰기 가능해집니다.

`sbx`는 다음 필드를 사용하여 항목이 일치하는지 판단합니다.

| 목록 | 일치 여부를 판단하는 필드 |
| --- | --- |
| `ports` | 샌드박스 포트와 유효 프로토콜 |
| `mcp.servers` | 정확한 서버 이름 |
| `additionalWorkspaces` | 컨테이너 대상: 명시적인 `target`, 또는 `target`을 생략한 경우 해석된 호스트 경로 |

포트 프로토콜 이름은 대소문자를 구분하지 않습니다. 프로토콜을 생략하면 `tcp4`를, IPv6 `hostIP`의 경우 `tcp6`을 사용합니다. `tcp`와 `tcp4`처럼 서로 다른 프로토콜은 별도로 유지됩니다.

macOS에서 암시적 작업 공간 대상은 가능한 경우 저장된 호스트 경로의 대소문자를 사용합니다. 명시적 대상은 계속 대소문자를 구분합니다.

각 소스 파일은 병합 전에 유효한 필드와 값을 포함해야 합니다. 나중의 재정의로 앞선 파일의 잘못된 값을 고칠 수는 없습니다. 이는 `~/.sbxenv.yaml`에서 불러온 [사용자 기본값](#set-user-defaults)에도 적용됩니다.

### 여러 저장소에 걸쳐 작업하기

에이전트가 변경 사항을 조율하거나 공유 코드와 문서를 참고해야 한다면 관련 저장소를 기본 프로젝트와 함께 마운트합니다.

```yaml
# sbxenv.yaml in the directory above the repositories
schemaVersion: "1"
name: web-platform
agent: codex

workspace: ./web-app

additionalWorkspaces:
  - path: ./shared-components
  - path: ./architecture-docs
    readOnly: true
```

에이전트는 `web-app`에서 시작하고, `shared-components`를 수정할 수 있으며, `architecture-docs`는 변경하지 않고 읽을 수 있습니다. 환경 파일은 세 작업 공간 모두의 밖에 있습니다. 상대 경로는 해당 경로를 선언한 환경 파일의 디렉터리를 기준으로 해석됩니다. 기본 작업 공간이 클론 모드를 사용하더라도 추가 작업 공간은 직접 마운트됩니다.

### 자동화에서 환경 재사용하기

커밋된 같은 환경을 대화형 개발과 자동화된 작업에 사용할 수 있습니다. 개발자는 `run`으로 에이전트에 연결합니다.

```console
$ sbx env run
```

자동화에서는 연결하지 않고 샌드박스를 만들고, 그 안에서 명령을 실행한 뒤 제거할 수 있습니다.

```console
$ sbx env create --force
$ sbx env exec -- npm test
$ sbx env rm --force
```

`create`와 `run`에서 `--force`는 이후 호출에 대한 동의를 기록하지 않고 해당 호출의 계획을 승인합니다. 무인으로 `create`나 `run`을 실행할 때마다 이 플래그를 사용하세요. `rm`에서 `--force`는 삭제 계획을 승인하고 샌드박스가 사용 중이더라도 제거합니다. 클라우드에서 무인으로 실행하려면 `run --detach`를 사용하여 대화형 에이전트에 연결하지 않고 샌드박스를 시작하세요.

`secrets` 아래의 명령과 볼트 참조는 호스트에서 확인되므로 자동화 러너가 참조된 도구와 인증을 제공해야 합니다. 시크릿 값은 환경 파일 밖에 남아 있습니다.

## 환경 계획 검토하기

`sbx env create`, `sbx env run`, `sbx env rm`은 환경이 샌드박스 밖에서 만드는 변경 사항을 표시하고, 적용하기 전에 승인을 요청합니다. 계획에는 호스트 명령, 자격 증명, 바인딩, MCP 등록, 디렉터리, 키트, 게시된 포트, 샌드박스 옵션, 환경 변수가 포함됩니다.

아무것도 변경하거나 승인하거나 기록하지 않고 적용 계획을 확인하려면 `sbx env plan`을 실행합니다.

```console
$ sbx env plan
```

계획은 환경 파일을 환경이 마지막으로 적용된 상태 및 호스트의 리소스와 비교합니다. 변경되지 않았고 이미 승인된 리소스는 생략합니다. 리터럴 시크릿 값은 SHA-256 다이제스트로 표시됩니다. 시크릿 참조, 호스트 명령, 환경 변수, 포트, 경로, 바인딩 도메인은 검토할 수 있도록 그대로 표시됩니다.

변경 사항은 환경 파일과 같은 키와 중첩 구조 아래에 나타납니다. 예를 들어 다음 계획은 `GOFLAGS`를 `-mod=mod`에서 `-mod=readonly`로 변경합니다.

```text
   env:
~    GOFLAGS: -mod=mod -> -mod=readonly
```

계획을 승인하기 전에 각 항목 옆의 기호를 확인하세요.

| 기호 | 항목을 적용할 때의 효과 |
| ------ | ---------------------------- |
| `+` | 리소스 추가 |
| `~` | 리소스 변경 |
| `-` | 리소스 삭제 |
| `>` | 호스트 명령 다시 실행 |
| `!` | 더 이상 선언되지 않은 리소스를 삭제하지 않고 추적 중지 |

대화형 승인은 `sbx` 상태 디렉터리 아래에 환경별로 기록됩니다. 호스트 명령이 없는 계획은 환경이 변경되거나 리소스가 없어질 때까지 이후 호출에서 메시지 없이 적용됩니다. `--force`로 제공한 승인은 해당 호출에만 적용됩니다.

### 호스트 명령 승인하거나 건너뛰기

수명 주기 명령, 자격 증명 `command` 소스, 로컬 MCP 명령이 들어 있는 계획은 명령 텍스트가 바뀌지 않았더라도 기본적으로 호출할 때마다 승인이 필요합니다. 한 번의 호출을 승인하려면 `--force`를, 수명 주기 및 MCP 명령을 건너뛰려면 `--skip-host-commands`를 사용하세요. 명령이 바뀔 때까지 승인을 기억하게 하려면 [`env.rememberHostCommands`](settings.md#envrememberhostcommands)를 켭니다.

```console
$ sbx settings set env.rememberHostCommands true
```

수명 주기 명령이나 로컬 MCP 명령 없이 환경을 실행하려면 다음을 사용합니다.

```console
$ sbx env run --skip-host-commands
```

이 플래그는 계획 승인을 요청하기 전에 이전에 승인된 MCP 명령도 비활성화합니다. 계획을 취소하거나 데몬을 다시 시작해도 비활성화된 상태로 유지됩니다. 다시 활성화하려면 플래그 없이 `sbx env run`을 실행하고 계획을 승인하세요. 자격 증명 `command` 소스는 해당 시크릿이 필요할 때 계속 실행됩니다.

## 환경 상태를 잃은 후 복구하기

`sbx env run`이 로컬 샌드박스에 대해 "agrees with everything this environment declares"이지만 "nothing was done"이라고 보고하면, 샌드박스는 여전히 존재하지만 `sbx`가 이 환경에 속하는지 확인할 수 없는 상태입니다. 업그레이드나 상태 재설정으로 환경의 기록이 사라진 후에 발생할 수 있습니다.

삭제하고 다시 만들지 않고 그 샌드박스를 계속 사용하려면 같은 환경 파일 경로와 샌드박스 이름으로 대화형 터미널에서 `sbx env run`을 실행합니다. 이 명령은 샌드박스를 환경에 편입(adopt)할지 묻습니다. 환경이 관리하기를 원하는 샌드박스가 맞을 때만 확인한 다음 환경 계획을 검토하고 승인하세요. 이후 실행에서는 그 샌드박스를 인식하며 `sbx env rm`으로 제거할 수 있습니다.

자동화된 실행이 이 오류로 실패하면 자동화를 다시 시도하기 전에 이 복구를 대화형으로 완료하세요. `--force`는 계획을 승인하지만 편입을 확인하지는 않습니다. 편입은 `sbx env run`만 제안하며, 샌드박스가 환경의 선언과 일치할 때만 제안합니다.

## 환경 업데이트하기

`env`의 변경 사항은 새 에이전트 세션에 적용됩니다. 실행 중인 클라우드 에이전트에 다시 연결하면 프로세스는 기존 환경을 유지합니다. 로컬 샌드박스의 경우 `sbx env run`은 선언된 MCP 서버의 변경 사항도 적용합니다.

키트, 시크릿, 바인딩, 리소스 제한의 변경 사항은 생성할 때 적용됩니다. 로컬 마운트, 포트, 기타 샌드박스 생성 옵션도 마찬가지입니다. 이러한 변경 사항을 적용하려면 작업을 저장하고 환경을 제거한 다음 다시 만드세요.

`entrypoint`와 `cmd`의 변경 사항은 샌드박스를 다시 만들지 않아도 `sbx env run`을 실행할 때마다 적용됩니다. `agent`도 변경한다면 해당 에이전트의 기본값을 상속하는 부분적인 시작 명령 재정의를 사용하기 전에 환경을 다시 만드세요. 동등한 에이전트 이름과 별칭은 다시 만들 필요가 없습니다.

## 환경 제거하기

샌드박스를 만들 때 사용한 파일로 `sbx env rm`을 실행합니다. 제거를 승인하기 전에 삭제 계획을 검토하세요.

`sbx --cloud env rm`을 실행하기 전에 작업을 밖으로 복사하거나 커밋을 푸시하세요. 제거하면 샌드박스와 환경이 프로비저닝한 시크릿이 삭제됩니다. 클라우드 시크릿 저장소에서 상속된 자격 증명은 계속 사용할 수 있습니다.

로컬 환경의 경우 `sbx env rm`을 실행하기 전에 `sbx stop <SANDBOX_NAME>`으로 샌드박스를 중지합니다. 실행 중인 샌드박스를 제거하고 승인을 건너뛰려면 `sbx env rm --force`를 사용합니다. 삭제 계획에는 파일에서 더 이상 선언하지 않는 것을 포함하여 샌드박스 범위의 모든 시크릿과 레지스트리 자격 증명이 포함됩니다. 제거하면 환경이 등록한 로컬 MCP 명령도 삭제됩니다. 호스트 전역 원격 MCP 등록은 다른 샌드박스에서 계속 사용할 수 있습니다.

전역 자격 증명 바인딩은 [`--prune-bindings`](#bindings)를 전달하지 않는 한 유지됩니다.

### 생성 실패 후 정리하기

클라우드 생성에서 해결되지 않은 요청이 보고되면 첫 요청 후 23시간 이내에 원래의 선언과 자격 증명으로 같은 명령을 다시 시도하세요. 로컬 저널을 유지하고 복구 메시지를 따르세요. CLI는 요청이 해결될 때까지 제거를 차단합니다.

로컬 환경에서는 샌드박스를 만들기 전에 시크릿 프로비저닝, 바인딩 업데이트, MCP 서버 등록이 이루어집니다. 샌드박스 생성이 실패하면 범위가 지정된 시크릿이 남고, 바인딩과 MCP 등록도 남을 수 있습니다. 범위가 지정된 시크릿을 제거하려면 같은 경로로 `sbx env rm`을 실행하세요. 선언된 전역 바인딩도 제거하려면 `--prune-bindings`를 전달합니다. 원격 MCP 등록은 정리 후에도 남습니다. 환경 MCP 명령 등록을 제거할 수 없으면 [충돌하는 MCP 등록 복구하기](#recover-a-conflicting-mcp-registration)를 따르세요.

## 파일 레퍼런스

### 최상위 필드

같은 스키마가 두 대상을 모두 설명합니다. *로컬 전용*으로 표시된 필드는 로컬 런타임의 기능을 구성합니다. 클라우드 샌드박스에서는 클라우드 CLI를 사용하여 [포트를 노출](../cloud/usage.md#expose-a-port)하거나 [MCP 서버를 로드](../cloud/usage.md#load-an-mcp-server)하세요.

| 필드 | 유형 | 필수 | 기본값 | 설명 |
| --- | --- | --- | --- | --- |
| `schemaVersion` | string | 예 | 없음 | 스키마 버전. 지원되는 값은 `"1"` |
| `name` | string | 아니요 | 에이전트와 작업 공간 또는 프로젝트 디렉터리 이름 | 샌드박스 이름. `--name`으로 재정의됨 |
| `agent` | string | 예 | 없음 | 기본 제공 에이전트 또는 에이전트 키트의 이름 |
| `entrypoint` | 문자열 목록 | 아니요 | 에이전트 기본값 | `run`의 시작 실행 파일과 고정 인수. [시작 명령 설정하기](#set-the-launch-command) 참고 |
| `cmd` | 문자열 목록 | 아니요 | 에이전트 기본값 | `entrypoint` 뒤에 붙는 기본 인수. `--` 뒤의 인수가 이 목록을 대체 |
| `args` | map | 아니요 | 없음 | 환경 인수. [`args`](#args) 참고 |
| `kits` | list | 아니요 | 없음 | 생성할 때 설치할 키트. [`kits`](#kits) 참고 |
| `workspace` | string 또는 object | 아니요 | 호스트 마운트 없음 | 로컬 전용. 기본 작업 공간. [`workspace`](#workspace) 참고 |
| `additionalWorkspaces` | list | 아니요 | 없음 | 로컬 전용. 마운트할 추가 디렉터리. [`additionalWorkspaces`](#additionalworkspaces) 참고 |
| `mounts` | 문자열 map | 아니요 | 없음 | 로컬 전용. 키트가 선언한 마운트의 호스트 디렉터리. [`mounts`](#mounts) 참고 |
| `env` | 문자열 map | 아니요 | 없음 | 샌드박스의 환경 변수 |
| `sandboxOptions` | object | 아니요 | 없음 | 생성 옵션. [`sandboxOptions`](#sandboxoptions) 참고 |
| `secrets` | map | 아니요 | 없음 | 서비스 자격 증명. [`secrets`](#secrets) 참고 |
| `bindings` | map | 아니요 | 없음 | 자격 증명 주입 승인. [`bindings`](#bindings) 참고 |
| `registries` | map | 아니요 | 없음 | 로컬 전용. 레지스트리 풀 자격 증명. [`registries`](#registries) 참고 |
| `mcp` | object | 아니요 | 없음 | 로컬 전용. MCP 서버. [`mcp`](#mcp) 참고 |
| `ports` | list | 아니요 | 없음 | 로컬 전용. 포트 매핑. [`ports`](#ports) 참고 |
| `lifecycle` | object | 아니요 | 없음 | 호스트 명령. [`lifecycle`](#lifecycle) 참고 |

### `args`

`args`는 인수 이름을 해당 선언에 매핑합니다. 이름은 문자나 밑줄로 시작해야 하며 문자, 숫자, 밑줄, 하이픈을 포함할 수 있습니다. 각 선언은 `default`와 `required: true` 중 정확히 하나를 설정해야 합니다.

| 필드          | 타입            | 기본값  | 설명                                                              |
| ------------- | --------------- | ------- | ----------------------------------------------------------------- |
| `default`     | 문자열          | 없음    | 명령이 인수를 제공하지 않을 때 사용하는 값                        |
| `required`    | 불리언          | `false` | 명령이 반드시 인수를 제공하도록 요구                              |
| `description` | 문자열          | 없음    | 명령 출력에 표시되는 설명                                         |
| `enum`        | 문자열 목록     | 없음    | 인수에 허용되는 값                                                |
| `pattern`     | 문자열          | 없음    | 인수 값 전체와 대조하는 Go(`RE2`) 표현식                          |

`enum`과 `pattern`은 함께 사용할 수 없습니다.

### `kits`

`kits`에는 로컬 디렉터리, ZIP 아카이브, OCI 레지스트리 참조, `git+https://` 또는 `git+ssh://` 접두사가 붙은 Git URL을 지정할 수 있습니다. 키트는 도구를 설치하고, 샌드박스를 구성하고, 에이전트에 프로젝트별 지침을 제공할 수 있습니다. [기본 제공 에이전트에 믹스인을 추가](#add-mixins-to-a-built-in-agent)하는 방법을 참고하세요.

환경 파일은 키트를 선택하고 샌드박스의 호스트 리소스를 구성합니다. 패키지 자체는 키트 디스크립터가 정의합니다. 환경 파일의 `schemaVersion`은 키트 디스크립터의 스키마 버전과 무관합니다.

명시적 상대 경로는 그 경로를 선언한 환경 파일의 디렉터리를 기준으로 해석됩니다. 여기에는 `.`, `..`, `./` 또는 `../`로 시작하는 경로, `.zip`으로 끝나는 상대 경로가 포함됩니다. `organization/kit`처럼 접두사가 없는 참조는 그대로 레지스트리 참조로 취급됩니다.

키트에 인수를 전달하려면 객체 항목을 사용합니다. `source`를 키트 참조로 설정하고 `args` 아래에 키트의 인수 이름과 값을 매핑합니다.

```yaml
kits:
  - source: ./kits/tool
    args:
      version: ${{ env.args.channel }}
```

원격 키트 소스는 [`kit.allowedSources`](settings.md#kitallowedsources) 설정과 일치해야 합니다. Docker Hub는 기본적으로 허용됩니다. `docker/sbx-kits-contrib`의 Git 키트를 사용하려면 해당 소스를 추가합니다.

```console
$ sbx settings set kit.allowedSources '["docker.io/","github.com/docker/"]'
```

이 설정은 허용 목록 전체를 대체하므로 유지하려는 기존 소스도 모두 포함하세요. 재현 가능한 설정을 위해 Git 키트는 `ref` URL 매개변수로, OCI 키트는 변경 불가능한 태그나 다이제스트로 고정하세요.

### `workspace`

`workspace`를 문자열로 지정하면 경로를 의미합니다. 클론 모드에는 객체 형식을 사용합니다. 호스트 바인드 마운트 없이 샌드박스를 생성하려면 `workspace`를 생략합니다. 이를 선언하는 환경 파일이 있는 디렉터리를 마운트하려면 `workspace: .`을 설정합니다.

로컬 샌드박스의 작업 공간 경로는 [호스트 마운트 제한](settings.md#mountsallowsensitivestate)과 [조직 파일 시스템 정책](../../ai-governance/organization/policies/filesystem.md)을 모두 충족해야 합니다. 정책은 호스트 경로와 필요한 읽기 또는 쓰기 액세스 여부에 따라 마운트를 차단할 수 있습니다. 이러한 검사는 읽기 전용 마운트를 포함한 `additionalWorkspaces`와 명시적인 키트 `mounts` 바인딩에도 적용됩니다.

환경 파일의 배치와 쓰기 보호는 [환경 파일 보호하기](#protect-the-environment-file)를 참고하세요.

| 필드    | 타입    | 필수     | 기본값  | 설명                                                            |
| ------- | ------- | -------- | ------- | --------------------------------------------------------------- |
| `path`  | 문자열  | 예       | 없음    | 작업 공간 디렉터리. 상대 경로는 선언한 파일의 디렉터리를 기준으로 해석 |
| `clone` | 불리언  | 아니요   | `false` | 비공개 클론 사용. `sbx create --clone`과 동일                    |

`--clone` 또는 `--clone=false`를 사용하면 `create`나 `run`을 한 번 호출할 때에 한해 `workspace.clone`을 재정의할 수 있습니다.

### `additionalWorkspaces`

추가 작업 공간은 각각 기본 작업 공간 다음에 마운트됩니다. 상대 경로는 그 경로를 선언한 환경 파일의 디렉터리를 기준으로 해석됩니다.

| 필드       | 타입    | 필수     | 기본값                       | 설명                                   |
| ---------- | ------- | -------- | ---------------------------- | -------------------------------------- |
| `path`     | 문자열  | 예       | 없음                         | 마운트할 디렉터리                      |
| `target`   | 문자열  | 아니요   | 샌드박스 내부의 호스트 경로  | 샌드박스 내부의 절대 POSIX 경로        |
| `readOnly` | 불리언  | 아니요   | `false`                      | 디렉터리를 읽기 전용으로 마운트        |

예를 들어 공유 라이브러리 디렉터리를 선택한 경로에 읽기 전용으로 마운트하려면 다음과 같이 합니다.

```yaml
workspace: .
additionalWorkspaces:
  - path: ../shared-libs
    target: /workspace/libs
    readOnly: true
```

샌드박스 내부에서 호스트 경로를 그대로 사용하려면 `target`을 생략합니다. `sbx create` 및 `sbx run`과 동일한 [대상 제한](../usage.md#multiple-workspaces)이 적용됩니다.

### `mounts`

`mounts`는 로컬 샌드박스에서 [키트가 선언한 호스트 마운트](../use-kits.md#choose-directories-for-kit-host-mounts)에 사용할 호스트 디렉터리를 선택합니다. 키트가 선언한 각 샌드박스 경로를 기존 호스트 디렉터리에 매핑합니다. 상대 호스트 경로는 그 경로를 선언한 환경 파일을 기준으로 해석됩니다.

```yaml
mounts:
  /home/agent/history: ./history
```

대상은 선택한 키트 중 하나가 선언한 `host-mount@1` 경로와 일치해야 합니다. 바인딩은 샌드박스가 생성될 때 적용됩니다.

### `sandboxOptions`

`cpus`와 `memory`는 두 대상 모두에 적용됩니다. 클라우드 샌드박스에서는 요청한 리소스가 [클라우드 크기](../cloud/usage.md#choose-resources-and-platform)와 일치해야 합니다. 아래의 나머지 옵션은 로컬 샌드박스를 구성합니다.

| 필드          | 타입            | 기본값   | 설명                                                  |
| ------------- | --------------- | -------- | ----------------------------------------------------- |
| `template`    | 문자열          | 없음     | 사용자 지정 샌드박스 템플릿 이미지                    |
| `memory`      | 문자열          | 없음     | `8g`나 `512m` 같은 메모리 제한                         |
| `cpus`        | 정수            | `0`      | CPU 수. `0`은 호스트 기본값을 선택                     |
| `pullPolicy`  | 문자열          | `always` | 이미지 풀 정책: `always`, `missing` 또는 `never`       |
| `profile`     | 문자열          | 없음     | 거버넌스 프로필 이름                                  |
| `skills`      | 문자열          | 데몬 기본값 | 공유 에이전트 스킬 저장소 액세스: `off`, `readonly` 또는 `readwrite` |
| `display`     | 불리언          | `false`  | 그래픽 애플리케이션용 디스플레이 소켓 프로비저닝      |
| `fuse`        | 불리언          | `sandbox.fuse` 설정 | FUSE 파일 시스템 마운트. 로컬 전용 |
| `gpu`         | 불리언          | `false`  | 호스트 GPU를 샌드박스로 패스스루                       |
| `usb`         | 문자열 목록     | 없음     | 샌드박스로 패스스루할 USB 장치 선택자                 |
| `writableEnvFiles` | 불리언     | `false`  | 샌드박스가 공유 환경 파일에 쓸 수 있도록 허용. 로컬 전용 |

로컬 샌드박스에서 `cpus: 0`은 호스트 CPU를 모두 할당합니다. 단, Linux arm64 호스트에서는 기본값이 최대 16으로 제한됩니다. 더 많이 할당하려면 `cpus`를 사용 가능한 호스트 CPU 수 이내의 명시적인 개수로 설정합니다. `sbx create`나 `sbx run`으로 샌드박스를 직접 생성할 때는 `--cpus`로 똑같이 재정의할 수 있습니다.

`skills`는 공유 [에이전트 스킬](../workflows/agent-skills.md) 저장소에 대한 액세스를 제어합니다. 마운트를 생략하려면 `off`, 저장소를 읽기 전용으로 마운트하려면 `readonly`, 샌드박스가 공유 스킬을 수정할 수 있게 하려면 `readwrite`로 설정합니다. 생략하면 데몬의 기본값을 사용하며, 조직에서 재정의하지 않는 한 기본값은 `readonly`입니다.

이 샌드박스의 FUSE 액세스를 비활성화하려면 `fuse`를 `false`로 설정합니다. 기본값과 변경 사항이 적용되는 시점은 [`sandbox.fuse` 설정](settings.md#sandboxfuse)을 참고하세요.

### `lifecycle`

`lifecycle` 블록은 사용자 권한으로 호스트에서 실행되는 명령을 선언합니다. 작업 공간 생성, 픽스처 준비, 상태 보관처럼 샌드박스 외부에서 이루어져야 하는 작업에 수명 주기 명령을 사용합니다.

```yaml
lifecycle:
  initialize:
    - name: Prepare workspace
      command: test -d web-app || git clone https://github.com/example/web-app
      timeout: 5m
  postCreate:
    - command: ./scripts/seed-fixtures.sh
      workdir: web-app
  preRemove:
    - command: ./scripts/archive-state.sh
```

수명 주기 단계는 다음 시점에 실행됩니다.

| 단계         | 시점                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `initialize` | 다른 생성 또는 실행 작업 전. `create`와 `run`을 실행할 때마다 실행됨                                              |
| `postCreate` | 새 샌드박스가 생성된 후. `run`의 경우 연결 전. 기존 샌드박스에 연결할 때는 실행되지 않음                          |
| `preRemove`  | 제거를 승인한 후 `sbx`가 리소스를 삭제하기 전. 실패하면 경고를 표시하고 제거를 계속함                             |

`sbx env exec`를 사용할 때의 수명 주기 동작은 [환경 샌드박스 생성하기](#create-an-environment-sandbox)를 참고하세요.

한 단계 안의 명령은 순서대로 실행되며 처음 실패한 지점에서 중단됩니다. `initialize` 명령은 두 번 이상 실행해도 안전하게 만드세요.

`preRemove` 명령이 끝나면 `sbx`가 삭제 계획을 다시 생성합니다. 승인된 계획에 포함되지 않았던 변경이 명령으로 인해 생겼다면 제거가 중단됩니다.

각 명령에는 `command`가 필요하며 다음 필드를 사용할 수 있습니다.

| 필드      | 타입   | 기본값            | 설명                                                                           |
| --------- | ------ | ----------------- | ------------------------------------------------------------------------------ |
| `name`    | 문자열 | 명령 텍스트       | 진행 상황과 계획 출력에 표시되는 레이블                                        |
| `command` | 문자열 | 없음              | 사용자의 셸에 전달되는 명령                                                    |
| `workdir` | 문자열 | 프로젝트 디렉터리 | 호스트 작업 디렉터리. 상대 경로는 첫 번째 파일의 디렉터리를 기준으로 해석      |
| `timeout` | 문자열 | 없음              | `90s`나 `5m` 같은 최대 실행 시간                                                |

명령은 `sbx` 프로세스의 환경을 상속하며 다음 변수를 받습니다.

| 변수 | 값 |
| -------- | ----- |
| `SBX_LIFECYCLE_PHASE` | 명령을 실행하는 단계: `initialize`, `postCreate` 또는 `preRemove` |
| `SBX_ENV_FILE` | 병합 순서상 마지막 환경 파일의 절대 경로 |
| `SBX_ENV_FILES` | 병합 순서대로 나열한 모든 환경 파일의 절대 경로. macOS와 Linux에서는 `:`, Windows에서는 `;`로 구분 |
| `SBX_ENV_DIR` | 기본 호스트 작업 디렉터리로 사용되는 [프로젝트 디렉터리](#project-directory) |
| `SBX_SANDBOX_NAME` | `--name` 재정의를 반영한 최종 샌드박스 이름 |
| `SBX_AGENT` | 최종 에이전트 이름 |
| `SBX_WORKSPACE` | 호스트의 기본 작업 공간 경로. 클라우드 환경을 포함하여 작업 공간을 선언하지 않은 경우 비어 있음 |

클라우드 환경에서는 수명 주기 명령이 실행하는 `sbx` 명령이 클라우드 모드와 선택한 엔드포인트를 상속합니다. 예를 들어 수명 주기 명령의 `sbx cp`는 `--cloud`가 없어도 클라우드를 대상으로 합니다. 클라우드 만료 시에는 `preRemove`가 호출되지 않습니다. 샌드박스가 만료되기 전에 필요한 작업을 저장하세요.

환경 파일의 `env` 값과 확인된 시크릿은 호스트 명령에 전달되지 않습니다.

### `secrets`

`secrets`는 서비스 이름을 시크릿 소스에 매핑합니다. 각 항목은 `value`, `ref`, `command` 중 정확히 하나를 설정해야 합니다. 시크릿은 환경이 생성될 때 샌드박스 범위로 저장됩니다.

| 필드       | 타입    | 기본값  | 설명                                                                         |
| ---------- | ------- | ------- | ---------------------------------------------------------------------------- |
| `value`    | 문자열  | 없음    | 리터럴 시크릿 값                                                             |
| `ref`      | 문자열  | 없음    | `op://Vault/Item/field` 같은 볼트 URI                                         |
| `command`  | 문자열  | 없음    | 표준 출력이 시크릿이 되는 호스트 셸 명령                                     |
| `snapshot` | 불리언  | `false` | 호스트에서 `ref`나 `command`를 한 번 확인하고 결과를 리터럴로 저장            |
| `refresh`  | 문자열  | 없음    | `on-demand`나 `55m` 같은 `ref` 또는 `command`의 확인 정책                     |
| `backend`  | 문자열  | 자동    | `ref`의 확인 도구: `sdk` 또는 `cli`                                         |
| `noVerify` | 불리언  | `false` | 프로비저닝 중 `ref`나 `command`가 확인되는지 검증하는 단계를 건너뜀            |

!!! warning "Warning"

    리터럴 `value`는 파일에 대한 읽기 액세스 권한이 있는 모든 사람에게 보입니다. `ref`와 함께 볼트 URI를 사용하거나 `command`로 런타임에 값을 가져오세요.

```yaml
secrets:
  anthropic:
    ref: op://Private/Anthropic/api-key
    refresh: 55m
  github:
    command: gh auth token
```

시크릿 명령은 호스트의 새 임시 디렉터리에서 실행됩니다. 상대 도우미 경로는 그 디렉터리를 기준으로 해석됩니다. 도우미와 그 의존성은 쓰기 가능한 샌드박스 마운트 외부에 두세요. 절대 경로를 사용하거나, 호스트 `PATH`에 절대 경로 항목을 두거나, 도우미의 비공개 디렉터리로 명시적으로 이동하세요. [동적 시크릿 소스](credentials/secret-sources.md#use-a-dynamic-secret-source)를 참고하세요.

기본 제공 1Password 및 AWS Secrets Manager 참조도 임시 디렉터리에서 실행되며, 호스트 `PATH`의 절대 경로 디렉터리에 제공자 도구가 있어야 합니다. 제공자 구성 요구 사항은 [동적 시크릿 소스](credentials/secret-sources.md#use-a-dynamic-secret-source)를 참고하세요.

클라우드 환경은 생성 시 클라우드 시크릿 저장소에서 자격 증명을 선택합니다. 특정 서비스에 대해 샌드박스 범위의 시크릿은 계정 기본값보다 우선하고, 환경 파일의 항목은 둘 다보다 우선합니다. `secrets` 필드에는 클라우드에서 지원되는 [기본 제공 서비스](credentials/index.md#built-in-services)를 지정할 수 있습니다. 클라우드에서 `ref`나 `command`를 사용하려면 `snapshot: true`를 설정합니다.

```yaml
secrets:
  github:
    command: gh auth token
    snapshot: true
```

명령은 계획이 승인된 후 호스트에서 실행됩니다. 확인된 값은 리터럴 시크릿으로 저장되며 새로 고쳐지지 않습니다. 값을 교체하려면 환경을 다시 생성하세요. 스냅샷은 로컬 환경에서도 작동합니다. 스냅샷에는 `refresh`나 `noVerify`를 설정할 수 없습니다. 클라우드 스냅샷은 볼트 참조에 CLI 확인 도구를 사용하며 `backend: sdk`를 지원하지 않습니다.

### `bindings`

`bindings`는 서비스별로 자격 증명 주입 도메인을 승인합니다. 환경은 이러한 승인을 사용자의 전역 `credentials.yaml`에 병합합니다. 각 서비스에는 `apiKey` 블록, `oauth` 블록 또는 둘 다를 포함할 수 있습니다. 각 블록에는 `domains` 목록이 있습니다.

```yaml
bindings:
  github:
    apiKey:
      domains:
        - api.github.com
```

클라우드 환경의 경우 CLI는 클라우드 서비스가 키트의 자격 증명 바인딩을 지원하는지와 필요한 주입 도메인이 승인되었는지도 확인합니다.

`sbx env rm`은 기본적으로 전역 바인딩을 보존합니다. 환경 파일이 선언한 모든 서비스 바인딩을 제거하려면 `--prune-bindings`를 전달합니다.

!!! warning "Warning"

    `--prune-bindings`는 환경 파일에 선언된 모든 서비스의 전역 바인딩 항목 전체를 삭제합니다. 이는 해당 서비스 바인딩을 공유하는 다른 샌드박스에 영향을 줄 수 있습니다.

### `registries`

`registries`는 레지스트리 호스트 이름을 풀 자격 증명에 매핑합니다. 각 항목에는 `secret`이 필요하며 선택적으로 `username`을 지정할 수 있습니다. 두 필드 모두 `value`, `ref`, `command` 중 정확히 하나를 포함하는 시크릿 소스를 받습니다.

`username`을 생략하면 `sbx`는 토큰만 있는 자격 증명을 저장합니다. GHCR과 GitLab 같은 레지스트리는 토큰만 있는 자격 증명을 허용합니다.

```yaml
registries:
  ghcr.io:
    secret:
      command: gh auth token
```

### `mcp`

`mcp.servers` 목록은 서버를 기본 제공 [MCP 게이트웨이](../mcp-gateway.md)에 등록하고 샌드박스에 추가합니다. `url`로 등록한 원격 서버는 호스트 전역으로 유지되며 `sbx env rm` 후에도 남아 있습니다. 로컬 환경에서 `command`로 등록한 서버는 해당 환경에 속하며 그 환경의 샌드박스에서만 실행할 수 있습니다.

| 필드      | 타입            | 필수     | 기본값  | 설명                                                            |
| --------- | --------------- | -------- | ------- | --------------------------------------------------------------- |
| `name`    | 문자열          | 예       | 없음    | 서버 이름                                                       |
| `url`     | 문자열          | 아니요   | 없음    | 원격 서버 URL, 레지스트리 참조 또는 OCI 참조                     |
| `command` | 문자열          | 아니요   | 없음    | 로컬 stdio 서버용 명령                                           |
| `args`    | 문자열 목록     | 아니요   | 없음    | `command`에 전달되는 인수                                       |

각 서버는 `url`과 `command` 중 정확히 하나를 설정해야 합니다.

호스트에 이미 등록된 서버를 재사용하려면 [환경 생성 시 등록된 서버 로드하기](../mcp-gateway.md#load-registered-servers-when-creating-an-environment)에서 `postCreate` 수명 주기 예제를 참고하세요.

#### 로컬 MCP 명령 승인하기

`command` 서버는 재시작 후를 포함하여 샌드박스의 MCP 게이트웨이가 시작될 때마다 사용자의 권한으로 호스트에서 실행됩니다. 환경 계획은 등록 전에 확인된 실행 파일과 인수를 보여 줍니다. 승인은 실행 파일 경로를 고정하지만, 실행 파일이나 스크립트 또는 이들이 로드하는 패키지의 내용은 고정하지 않습니다. 이러한 파일은 쓰기 가능한 샌드박스 마운트 외부에 두세요.

`initialize` 명령이 실행 파일을 생성하거나 확인된 경로를 변경하면 `sbx`는 초기화 후 확인된 MCP 명령을 승인하도록 요청합니다. 이 승인을 거부하면 완료된 초기화 작업은 그대로 남지만 명령은 등록되지 않습니다. `--force`는 해당 호출에서 두 단계를 모두 승인합니다.

파일에서 명령을 제거하고 환경을 적용하면 등록이 취소됩니다. `sbx env rm`은 환경의 명령 등록을 제거합니다.

#### 충돌하는 MCP 등록 복구하기

환경은 수동으로 등록되었거나 다른 환경이 등록한 명령을 넘겨받을 수 없으며, 실행 파일과 인수가 일치하더라도 마찬가지입니다. 파일을 적용하기 전에 다른 서버 이름을 선택하거나 충돌하는 등록을 제거하세요.

레거시 등록이나 손상된 등록의 경우, 데몬을 중지한 다음 저장된 등록만 제거합니다.

```console
$ sbx daemon stop
$ sbx mcp rm --registration-only -- <SERVER_NAME>
```

여러 샌드박스 소유 등록이 같은 이름을 공유하는 경우 `--sandbox`로 소유 샌드박스를 선택합니다.

```console
$ sbx daemon stop
$ sbx mcp rm --registration-only --sandbox <SANDBOX_NAME> -- <SERVER_NAME>
```

이 명령은 손상된 샌드박스 범위 레코드를 포함하여 선택한 샌드박스의 등록만 제거하고 다른 소유자의 등록은 보존합니다. 범위가 지정되지 않은 레코드의 경우 샌드박스를 선택하려면 유효하고 읽을 수 있는 소유권 메타데이터가 필요합니다. `--sandbox`로는 범위가 지정되지 않은 손상된 레코드를 복구할 수 없습니다.

데몬을 중지하면 데몬의 샌드박스 게이트웨이가 중단됩니다. 등록만 제거하는 작업은 저장된 자격 증명을 삭제하거나 이미 실행 중인 MCP 프로세스를 중지하지 않습니다. 샌드박스에 명령을 등록하고 승인하려면 환경을 다시 적용하세요.

### `ports`

`ports`는 환경이 생성될 때 샌드박스 포트를 게시합니다. 키트가 노출하지만 이 목록에서 생략된 포트에는 임시 호스트 포트가 할당됩니다.

| 필드       | 타입    | 필수     | 기본값                               | 설명                                            |
| ---------- | ------- | -------- | ------------------------------------ | ----------------------------------------------- |
| `sandbox`  | 정수    | 예       | 없음                                 | 1부터 65535까지의 샌드박스 포트                 |
| `host`     | 정수    | 아니요   | 임시 포트                            | 1부터 65535까지의 호스트 포트                   |
| `protocol` | 문자열  | 아니요   | `tcp4`, 또는 IPv6 `hostIP`의 경우 `tcp6` | `tcp`, `tcp4`, `tcp6`, `udp`, `udp4` 또는 `udp6` |
| `hostIP`   | 문자열  | 아니요   | 루프백                               | 바인딩할 호스트 인터페이스                      |

IPv4와 IPv6를 모두 바인딩하려면 `protocol: tcp`를 설정합니다. 명시적 주소는 해당 IP 패밀리만 바인딩하므로 듀얼 스택 바인딩을 사용하려면 `hostIP`를 설정하지 않은 상태로 두세요.

포트를 게시할 수 없으면 샌드박스 생성이 실패하고 새 샌드박스가 제거됩니다.

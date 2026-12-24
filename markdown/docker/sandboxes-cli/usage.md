<!-- 원문: https://docs.docker.com/sandboxes-cli/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용법

`sbx`를 사용하여 컴퓨터의 샌드박스를 관리합니다. 클라우드 샌드박스를 관리하려면 같은 명령에 `--cloud`를 추가하세요. 클라우드 시작 옵션과 만료는 [클라우드 샌드박스 사용하기](cloud/usage.md)를 참고하세요. 작업별 안내는 [워크플로 패턴](workflows/index.md)을 참고하세요. 스크립트에서 `sbx`를 사용하려면 [명령 출력 파싱하기](workflows/automation.md#parse-command-output)를 참고하세요.

## 로그인

터미널에서 로그인합니다.

```console
$ sbx login
```

브라우저를 사용할 수 없는 스크립트나 CI 러너에서는 [CI 및 헤드리스 사용](workflows/automation.md)을 참고하세요.

첫 코딩 에이전트의 경우 시작할 때 [모델 소스를 선택](start.md)하세요.

## 시작, 중지, 제거

터미널을 떠난 뒤에도 다시 찾을 수 있도록 이름을 지정하여 샌드박스를 시작합니다.

```console
$ sbx run --name my-sandbox shell
```

클라우드 샌드박스의 경우 `sbx --cloud run --name my-sandbox shell`을 사용하세요. 다음 명령은 컴퓨터에서 실행합니다. 만든 샌드박스에 해당하는 열을 사용하세요.

| 작업 | 로컬 | 클라우드 |
| --- | --- | --- |
| 샌드박스 목록 표시 | `sbx ls` | `sbx --cloud ls` |
| 샌드박스 살펴보기 | `sbx inspect my-sandbox` | `sbx --cloud inspect my-sandbox` |
| 중지하고 파일 유지 | `sbx stop my-sandbox` | `sbx --cloud stop my-sandbox` |
| 다시 연결 | `sbx run --name my-sandbox` | `sbx --cloud attach my-sandbox` |
| 제거 | `sbx rm my-sandbox` | `sbx --cloud rm my-sandbox` |

클라우드 중지를 요청한 후 `sbx --cloud ls`를 확인하여 중지되었는지 확인하세요. 볼륨이 연결된 클라우드 샌드박스는 [영구 볼륨 사용하기](cloud/usage.md#use-persistent-volumes)를 참고하세요.

제거를 확인하기 전에 [보관할 파일을 저장](../sandboxes/lifecycle.md#keep-your-files)하세요. 어떤 로컬 키트 볼륨이 남는지 보려면 `sbx volume ls --sandbox my-sandbox`를 실행하세요.

### 샌드박스 다시 만들기

새 컨테이너 파일 시스템으로 시작하려면 샌드박스를 제거하고 다시 실행하세요. 이름을 재사용하면 [보존된 키트 볼륨](use-kits.md#keep-kit-data-when-recreating-a-sandbox)이 다시 연결될 수 있습니다.

```console
$ sbx stop my-sandbox
$ sbx rm my-sandbox
$ sbx run claude
```

### 여러 샌드박스 제거하기

중지된 로컬 샌드박스를 모두 제거하려면 `sbx prune`을 사용하세요. 실행 중인 샌드박스는 절대 제거되지 않습니다. 제거될 샌드박스를 미리 보거나 지난 일주일 안에 중지된 샌드박스를 제외할 수 있습니다.

```console
$ sbx prune --dry-run
$ sbx prune --filter until=168h
```

`until` 필터는 샌드박스가 중지된 시간을 사용합니다. `168h` 같은 기간, RFC 3339 타임스탬프 또는 Unix 타임스탬프를 받습니다. 이전의 `since=<duration>` 필터도 계속 지원됩니다.

플래그 없이 `sbx prune`을 실행하면 확인을 거쳐 중지된 샌드박스를 모두 제거합니다.

실행 중인 샌드박스를 포함하여 모든 로컬 샌드박스를 확인 없이 제거하려면 다음과 같이 합니다.

```console
$ sbx rm --all --force
```

### 에이전트가 종료될 때 샌드박스 제거하기

일회용 세션에는 `sbx run`에 `--rm`을 전달하세요. 에이전트가 종료되면 확인 프롬프트 없이 샌드박스가 제거됩니다.

```console
$ sbx run --rm claude
```

샌드박스는 에이전트가 어떻게 종료되든 제거되며, `sbx run`은 에이전트의 종료 상태로 종료됩니다. `sbx run`이 샌드박스를 만들었는데 에이전트가 시작에 실패한 경우에도 샌드박스가 제거됩니다. `--rm`으로 기존 샌드박스에 다시 연결하면 해당 샌드박스는 에이전트 세션이 끝난 후에만 제거됩니다.

`--rm`은 샌드박스를 제거할 시점을 알기 위해 연결된 에이전트 세션이 필요하므로 `--detach` 또는 `--detach-keys`와 함께 사용할 수 없습니다.

## 에이전트에 인수 전달하기

에이전트 플래그, 프롬프트, 하위 명령은 `--` 뒤에 넣으세요. `--` 앞의 옵션은 샌드박스를 구성하고, 뒤의 인수는 에이전트에 전달됩니다.

```console
$ sbx run claude -- "explain this project"
$ sbx run claude -- --model sonnet
$ sbx run --name my-project -- --model sonnet
```

전달된 인수가 없으면 에이전트는 기본 시작 명령을 사용합니다. 첫 번째로 전달된 인수가 플래그이면(`-`로 시작하면) 실행기가 기본값을 유지하고 인수를 추가합니다. 프롬프트를 전달하면서 기본 권한 플래그를 유지하려면 플래그를 먼저 넣으세요.

```console
$ sbx run codex -- --dangerously-bypass-approvals-and-sandbox "fix the build"
```

프롬프트나 하위 명령으로 시작하면 기본 명령 인수(`CMD`)를 대체하지만 이미지의 엔트리포인트 인수(`ENTRYPOINT`)는 유지합니다. 엔트리포인트에 하위 명령이 포함되어 있으면 그 하위 명령을 반복하지 말고 프롬프트를 전달하세요.

에이전트의 시작 기본값 없이 다른 하위 명령을 실행하려면 `sbx exec`로 실행 중인 샌드박스에서 에이전트를 직접 실행하세요. 예를 들면 다음과 같습니다.

```console
$ sbx exec -it <sandbox-name> <agent> <subcommand>
```

시작 명령과 에이전트별 옵션은 [에이전트 페이지](agents/index.md)를 참고하세요.

## 작업 공간 선택하기

디렉터리를 공유할지, 파일을 샌드박스 안에 둘지 결정하는 데 도움이 필요하면 [작업 공간과 파일](../sandboxes/workspaces.md)을 참고하세요.

작업 공간 경로를 전달하지 않으면 `sbx run`은 현재 디렉터리를 마운트합니다. 다른 디렉터리를 마운트하려면 경로를 전달하세요.

```console
$ sbx run claude
$ sbx run claude ~/my-project
```

첫 번째 작업 공간 경로가 기본 작업 공간입니다. 에이전트는 그곳에서 시작하고 `sbx exec`는 이를 기본 작업 디렉터리로 사용합니다. 호스트 디렉터리는 샌드박스 안의 같은 절대 경로에 마운트됩니다. `sbx run`에 경로를 전달하지 않으면 현재 디렉터리가 기본 작업 공간이 됩니다.

`sbx create`에서 작업 공간 경로는 선택 사항입니다. 경로를 생략하면 호스트 작업 공간 바인드 마운트가 없는 샌드박스가 만들어지며, 이후 이름으로 샌드박스에 연결합니다.

```console
$ sbx create --name scratch claude
$ sbx run --name scratch
```

마운트 없는 샌드박스에서 에이전트는 템플릿 이미지의 작업 디렉터리에서 시작합니다. Docker가 제공하는 템플릿은 `/home/agent/workspace`를 사용합니다. 이곳의 파일은 중지하고 다시 시작해도 유지되지만 샌드박스를 제거하면 삭제됩니다. 다시 연결할 수 있도록 샌드박스에 이름을 지정하고, [`sbx cp`](#copy-files-between-host-and-sandbox)를 사용하여 샌드박스와 호스트 사이에 파일을 전송하세요.

## 샌드박스에 다시 연결하고 이름 지정하기

샌드박스는 에이전트가 종료된 후에도 유지됩니다. 같은 작업 공간 경로를 다시 실행하면 새 샌드박스를 만들지 않고 기존 샌드박스에 다시 연결합니다.

```console
$ sbx run claude ~/my-project  # creates sandbox
$ sbx run claude ~/my-project  # reconnects to same sandbox
```

샌드박스에 명시적인 이름을 지정하려면 `--name`을 사용하세요.

```console
$ sbx run --name my-project claude
```

이름이 지정된 샌드박스가 있으면 어떤 작업 디렉터리에서든 `sbx run --name`으로 다시 연결할 수 있습니다. 다시 연결할 때는 에이전트 이름을 생략할 수 있습니다.

```console
$ sbx run --name my-project        # re-attaches from anywhere
$ sbx run claude --name my-project # same, with agent confirmed
```

같은 작업 공간에 대해 여러 샌드박스를 실행하려면 각각 다른 이름을 지정하세요.

```console
$ sbx run claude --name feature ~/my-project
$ sbx run claude --name spike ~/my-project
```

## 연결하지 않고 만들기

[`sbx run`](https://docs.docker.com/reference/cli/sbx/run/)은 샌드박스를 만들고 에이전트에 연결합니다. 현재 디렉터리를 마운트한 샌드박스를 연결하지 않고 만들려면 다음과 같이 합니다.

```console
$ sbx create --name my-project claude .
```

마운트 없는 샌드박스를 만들려면 경로를 생략하세요. 나중에 `sbx run --name`으로 연결합니다.

```console
$ sbx create --name scratch claude
$ sbx run --name scratch
```

`sbx create`가 완료된 후 로컬 샌드박스는 실행을 유지하는 세션이 없으면 자동으로 중지됩니다. 파일과 구성은 유지됩니다. `sbx run --name <sandbox-name>`을 실행하면 샌드박스가 다시 시작되고 에이전트에 연결됩니다.

### 샌드박스를 백그라운드에서 계속 실행하기

예를 들어 [게시된 포트](#publish-ports)에서 애플리케이션을 제공하기 위해 모든 세션이 끝난 후에도 샌드박스를 계속 실행하려면 `sbx run --detach`(`-d`)로 시작하세요. 이 명령은 에이전트 세션을 열지 않고 샌드박스를 시작한 뒤 ID를 출력하고 반환합니다.

```console
$ sbx run -d --name my-project claude .
```

분리된 샌드박스는 `sbx stop`으로 중지하거나 `sbx rm`으로 제거할 때까지 계속 실행됩니다. `sbx run --name`으로 연결하거나 `sbx exec`로 명령을 실행할 수 있으며, 이러한 세션이 끝난 후에도 계속 실행됩니다.

`sbx create`로 만든 샌드박스 같은 기존 샌드박스에 `sbx run -d --name <sandbox-name>`을 실행하면 해당 샌드박스가 영구적으로 분리 모드로 전환됩니다. 기본 동작으로 돌아가려면 샌드박스를 제거하고 다시 만드세요.

## 환경 변수 설정하기

!!! note "Note"

    `-e`/`--env` 및 `--env-file` 플래그를 사용하려면 `sbx` 버전 0.39.0 이상이 필요합니다.

샌드박스에 환경 변수를 설정하려면 `sbx run` 또는 `sbx create`에 `-e` 또는 `--env`를 전달하세요.

```console
$ sbx run -e LOG_LEVEL=debug claude
```

호스트 환경에서 값을 복사하려면 값 없이 변수 이름만 지정하세요.

```console
$ export API_URL=https://api.example.com
$ sbx run -e API_URL claude
```

여러 변수를 로드하려면 하나 이상의 환경 파일을 전달하세요.

```console
$ sbx create --name my-project --env-file .env.sandbox claude .
```

이 플래그는 `docker run`의 우선순위 규칙을 따릅니다. `-e`로 전달한 값은 환경 파일의 값을 재정의합니다. 여러 환경 파일을 전달하면 뒤 파일의 값이 앞 파일의 같은 변수를 재정의합니다.

두 명령 중 하나로 샌드박스를 만들면 변수가 샌드박스와 함께 저장됩니다. 이 변수는 `sbx run`으로 시작한 에이전트 세션에서도 사용할 수 있습니다. `sbx run`이 기존 샌드박스에 다시 연결할 때는 샌드박스에 저장된 환경을 변경하지 않고 해당 에이전트 세션에만 변수가 적용됩니다. 명령 하나에만 변수를 설정하려면 `sbx exec -e` 또는 `sbx exec --env-file`을 사용하세요.

기존 샌드박스의 이후 세션에서도 변수를 유지하려면 `/etc/sandbox-persistent.sh`에 export 문을 추가하세요.

```console
$ sbx exec <sandbox-name> bash -c "echo 'export INTERNAL_API_URL=https://api.example.com' >> /etc/sandbox-persistent.sh"
```

`bash -c` 래퍼는 `>>` 리디렉션이 호스트가 아니라 샌드박스 안에서 실행되도록 합니다. 이 파일은 대화형 세션과 `sbx run`으로 시작한 에이전트를 포함하여 샌드박스 안에서 Bash가 시작될 때 읽어 들입니다. `sbx exec`에 직접 전달한 명령은 셸을 시작하지 않습니다. 해당 명령에 영구 환경 파일의 변수가 필요하면 `bash -c`로 감싸세요.

파일에 추가한 변수는 그 이후에 시작된 세션과 에이전트에만 적용됩니다. 새 값을 반영하려면 실행 중인 에이전트를 다시 시작하거나 샌드박스를 중지했다가 시작하세요.

환경 변수는 샌드박스 안의 프로세스가 읽을 수 있습니다. API 키와 기타 자격 증명의 경우, 지원되는 서비스에는 [`sbx secret set`](configuration/credentials/index.md#store-a-secret)을 사용하고 알려진 호스트로 전송되는 자격 증명에는 실험적인 [`sbx secret set-custom`](configuration/credentials/custom-secrets.md)을 사용하세요. 그러면 호스트 측 프록시가 에이전트에 노출하지 않고 실제 값을 주입할 수 있습니다.

## 샌드박스 안에서 명령 실행하기

실행 중인 샌드박스 안에서 셸을 열려면 [`sbx exec`](https://docs.docker.com/reference/cli/sbx/exec/)를 사용하세요.

```console
$ sbx exec -it <sandbox-name> bash
```

`--workdir`이 없으면 명령은 샌드박스의 기본 작업 공간에서 시작됩니다. 마운트 없는 샌드박스에서는 컨테이너 이미지의 작업 디렉터리에서 시작됩니다.

`sbx exec`는 명령을 포그라운드에서 실행합니다. 분리 실행(`-d` 또는 `--detach`)은 지원되지 않습니다. 로컬과 클라우드의 `sbx exec`와 `sbx env exec`는 모두 `--detach-keys`를 거부합니다. exec 세션에서는 이 플래그를 생략하세요.

## 샌드박스 연결 확인하기

에이전트가 서비스에 접근할 수 없으면 샌드박스 안에서 요청을 다시 시도하세요. 터미널에서 샌드박스의 네트워크 로그에 해당 대상이 있는지 확인합니다. `my-sandbox` 대신 샌드박스 이름을 사용하세요.

| 작업 | 로컬 | 클라우드 |
| --- | --- | --- |
| 허용되거나 차단된 연결 보기 | `sbx policy log my-sandbox` | `sbx --cloud policy log my-sandbox` |
| 샌드박스의 규칙 목록 표시 | `sbx policy ls my-sandbox` | `sbx --cloud policy ls my-sandbox` |

연결이 차단되었다면 로그의 호스트와 포트를 활성 규칙과 비교하세요. 로컬 샌드박스에서는 [연결하기 전에 대상을 확인](../ai-governance/local/test-monitor.md#check-whether-a-destination-is-allowed)할 수도 있습니다. 클라우드 샌드박스에서 규칙을 변경하고 결과를 확인하려면 [클라우드 네트워크 정책 관리하기](cloud/network-policy.md)를 참고하세요.

## 대화형 모드

하위 명령 없이 `sbx`를 실행하면 대화형 터미널 대시보드가 열립니다.

```console
$ sbx
```

대시보드는 모든 샌드박스를 실시간 상태, CPU 및 메모리 사용량과 함께 카드로 표시합니다. 여기에서 다음 작업을 할 수 있습니다.

- 샌드박스 **만들기**(`c`).
- 샌드박스 **시작 또는 중지**(`s`).
- 에이전트 세션에 **연결**(`Enter`). `sbx run`과 같습니다.
- 샌드박스 안에서 **셸 열기**(`x`). `sbx exec`와 같습니다.
- 샌드박스 **제거**(`r`).

대시보드에는 샌드박스의 아웃바운드 연결을 모니터링하고 네트워크 규칙을 관리할 수 있는 네트워크 거버넌스 패널도 있습니다. `tab`을 사용하여 샌드박스 패널과 네트워크 패널을 전환하세요.

네트워크 패널에서는 연결 로그를 살펴보고, 특정 호스트를 허용하거나 차단하고, 사용자 지정 네트워크 규칙을 추가할 수 있습니다. 모든 키보드 단축키를 보려면 `?`를 누르세요.

선택 프롬프트와 텍스트 프롬프트에서 Enter를 누르면 기본값을 수락합니다. Ctrl-D는 프롬프트를 취소합니다. 필수 확인을 거절하면 0이 아닌 종료 상태를 반환합니다.

## Git 작업 공간 모드

기본 작업 공간이 Git 저장소이면 샌드박스를 만들 때 샌드박스가 저장소를 받는 방식을 선택합니다.

- 직접 모드는 `sbx run`의 기본값입니다. `sbx create`에 작업 공간 경로를 전달할 때도 적용됩니다. 에이전트는 작업 트리에 대한 읽기-쓰기 접근 권한을 가지며 변경 사항이 호스트에 즉시 나타납니다.
- [클론 모드](#clone-mode)는 `--clone`을 사용합니다. 에이전트는 샌드박스 안의 별도 Git 클론을 편집합니다. 변경 사항은 사용자가 페치하거나 에이전트가 푸시할 때까지 그 안에 머뭅니다. 호스트 저장소도 `/run/sandbox/source`에서 사용할 수 있지만 읽기 권한만 있습니다.

브랜치 전략, 샌드박스에서 작업 페치하기, 병렬 에이전트 워크플로에 대한 안내는 [Git 워크플로](workflows/git.md)를 참고하세요. 각 모드의 보안 모델은 [작업 공간 격리](../sandboxes/security/isolation.md#workspace-isolation)를 참고하세요.

### 클론 모드

클론 모드 샌드박스를 만들려면 실행하거나 만들 때 `--clone`을 전달하세요.

```console
$ sbx run --clone claude .
```

샌드박스를 백그라운드에서 만들고 나중에 연결할 수도 있습니다.

```console
$ sbx create --clone --name my-sandbox claude .
$ sbx run --name my-sandbox
```

클론 모드에는 생성 시점에 몇 가지 제약이 있습니다.

- 클론 모드는 생성할 때 고정됩니다. 기존 샌드박스를 클론 모드로 전환하려면 제거한 다음 `sbx create --clone`으로 다시 만드세요.
- 클론은 생성 시점에 호스트 저장소가 체크아웃한 참조를 따릅니다. 브랜치가 자동으로 생성되지 않습니다.
- 기본 작업 공간은 Git 저장소여야 합니다. Git이 아닌 작업 공간에서는 `--clone`을 생략하세요.
- 주 워크트리가 아닌 Git 워크트리 안에서는 클론 모드가 거부됩니다. 읽기 전용 바인드 마운트는 워크트리의 `.git` 포인터 파일을 확인할 수 없습니다. 대신 주 저장소 체크아웃에서 `sbx create --clone <agent> .`을 실행하세요.
- 클론 모드 샌드박스를 제거하면 샌드박스 안의 클론이 삭제됩니다. 제거하기 전에 보관할 커밋을 페치하거나 푸시하세요.

## 여러 작업 공간

주 작업 공간과 함께 추가 디렉터리를 샌드박스에 마운트할 수 있습니다. 첫 번째 경로가 기본 작업 공간입니다. 에이전트는 여기에서 시작하고, `--clone`을 사용하면 샌드박스의 컨테이너 내부 Git 클론이 이 디렉터리에서 채워집니다. 추가 작업 공간은 항상 직접 마운트됩니다.

기본적으로 직접 마운트된 각 작업 공간은 호스트와 같은 절대 경로에 나타납니다. 추가 작업 공간을 읽기 전용으로 마운트하려면 `:ro`를 덧붙이세요. 에이전트가 수정해서는 안 되는 참고 자료나 공유 라이브러리에 유용합니다.

```console
$ sbx run claude ~/project-a ~/shared-libs:ro ~/docs:ro
```

추가 작업 공간의 샌드박스 경로를 선택하려면 `sbx run` 또는 `sbx create`에서 `PATH:TARGET[:ro]`를 사용하세요.

```console
$ sbx run claude ~/project-a ~/shared-libs:/workspace/libs:ro
```

이 명령은 `~/shared-libs`를 샌드박스 안의 `/workspace/libs`에 읽기 전용으로 마운트합니다. 기본 작업 공간에는 대상 경로를 지정할 수 없습니다.

대상 경로는 콜론이나 NUL 바이트가 없는, `/` 이외의 절대 POSIX 경로여야 합니다. 추가 작업 공간마다 서로 다른 대상 경로를 선택하세요. 대상 경로는 기본 작업 공간 경로나 예약된 스킬 경로와 일치하면 안 됩니다. 클론 모드에서는 클론 디렉터리 밖에 있어야 하고 `/run/sandbox/source`와 일치하면 안 됩니다.

별도의 프로젝트를 나란히 실행할 수도 있습니다. 작업이 끝나면 사용하지 않는 샌드박스를 제거하여 디스크 공간을 회수하세요.

```console
$ sbx run claude ~/project-a
$ sbx run claude ~/project-b
$ sbx rm <sandbox-name>       # when finished
```

## 호스트와 샌드박스 간에 파일 복사하기

호스트와 샌드박스 사이에 파일이나 디렉터리를 복사하려면 [`sbx cp`](https://docs.docker.com/reference/cli/sbx/cp/)를 사용하세요. 생성된 출력, 로그, 설정 파일처럼 마운트된 작업 공간에 속하지 않는 일회성 파일에 유용합니다. 샌드박스 경로는 절대 경로여야 합니다. `sbx cp`는 `.` 같은 상대 경로를 샌드박스의 기본 작업 디렉터리를 기준으로 확인하지 않습니다.

예를 들어 Docker가 제공하는 에이전트 템플릿이 사용하는 기본 작업 디렉터리로 또는 그 디렉터리에서 파일을 복사합니다.

```console
$ sbx cp ./config.json my-sandbox:/home/agent/workspace/
$ sbx cp my-sandbox:/home/agent/workspace/output.log ./
$ sbx cp ./src/ my-sandbox:/home/agent/workspace/src
```

클라우드 샌드박스에서 같은 로그를 가져오려면 다음과 같이 합니다.

```console
$ sbx --cloud cp my-sandbox:/home/agent/workspace/output.log ./
```

디렉터리, 실행 파일, 심볼릭 링크를 클라우드에서 복사하는 방법은 [파일 전송하기](cloud/usage.md#transfer-files)를 참고하세요.

복사하는 한쪽은 `SANDBOX:PATH`를 사용해야 합니다. 두 샌드박스 사이의 직접 복사는 지원되지 않습니다.

## 포트 게시하기

샌드박스는 [네트워크가 격리](../sandboxes/security/isolation.md)되어 있으므로 기본적으로 브라우저나 로컬 도구가 샌드박스 안에서 실행 중인 서버에 접근할 수 없습니다. 포트 매핑 `8080:3000`은 샌드박스 포트 3000을 호스트 포트 8080에 게시합니다.

필요한 포트를 알고 있다면 샌드박스를 만들 때 게시하세요.

```console
$ sbx run --publish 8080:3000 --name my-sandbox claude
```

기존 샌드박스의 경우 서비스를 실행 중인 에이전트 또는 `sbx exec` 세션을 열어 둔 상태로 다른 터미널에서 `sbx port publish`를 사용하여 호스트의 트래픽을 전달하세요.

```console
$ sbx port publish my-sandbox 8080:3000
$ open http://localhost:8080
```

포트를 게시하면 매핑이 저장되지만 샌드박스가 계속 실행되지는 않습니다. 중지된 로컬 샌드박스에 게시하면 명령이 샌드박스를 시작하고 매핑을 적용합니다. 샌드박스가 분리 모드이거나 다른 세션이 연결되지 않는 한 명령이 종료된 직후 다시 중지됩니다.

포트 매핑은 중지하고 다시 시작해도 유지됩니다. 샌드박스가 중지된 동안에는 전달이 멈추고, 다시 시작하면 다시 게시하지 않아도 재개됩니다. 서버도 샌드박스 안에서 실행 중이어야 합니다. 에이전트 및 exec 세션이 끝난 후에도 서비스에 접근할 수 있게 하려면 [샌드박스를 백그라운드에서 계속 실행](#keep-a-sandbox-running-in-the-background)하세요.

OS가 할당하는 호스트 포트와 재시작 시의 포트 매핑은 [로컬 서비스](workflows/development.md#accessing-services-in-the-sandbox)를 참고하세요.

`sbx ls`는 각 샌드박스 옆에 활성 포트 매핑을 표시합니다.

```console
$ sbx ls
SANDBOX      AGENT    STATUS      PORTS                       WORKSPACE         CREATED
my-sandbox   claude   ● running   127.0.0.1:8080->3000/tcp4    /home/user/proj    2m
```

포트 전달을 중지하려면 다음과 같이 합니다.

```console
$ sbx port unpublish my-sandbox 8080:3000
```

`sbx run`은 기존 샌드박스에 다시 연결할 때 `--publish`를 무시합니다. 해당 샌드박스의 포트를 게시하려면 `sbx port publish`를 사용하세요.

## 유지되는 항목

샌드박스를 제거하기 전에 [필요한 파일을 저장](../sandboxes/lifecycle.md#keep-your-files)하세요. [공유 에이전트 스킬 저장소](workflows/agent-skills.md)는 호스트에 남습니다. 키트가 영구 스토리지를 사용하는 경우 보존된 볼륨의 목록을 표시하고 다시 연결하는 명령은 [샌드박스를 다시 만들 때 키트 데이터 유지하기](use-kits.md#keep-kit-data-when-recreating-a-sandbox)를 참고하세요.

컨테이너 파일 시스템의 변경 사항을 담아 두려면 [템플릿으로 저장](#saving-a-sandbox-as-a-template)하세요. 소스로 정의된 재현 가능한 환경이 필요하면 [키트를 작성](../sandboxes/kits/author/index.md)하세요.

## 샌드박스를 템플릿으로 저장하기

도구나 구성을 대화형으로 설정한 후 샌드박스의 컨테이너 파일 시스템을 재사용 가능한 템플릿 이미지로 저장할 수 있습니다. 템플릿에는 이미지 콘텐츠가 들어 있으며, 자격 증명과 네트워크 규칙 같은 런타임 설정은 여전히 에이전트 키트가 제공합니다. 여기의 예제에서는 기본 제공 에이전트로 템플릿을 재사용합니다.

저장된 템플릿은 샌드박스 전체의 백업이 아닙니다. 호스트 작업 공간과 `/var/lib/docker`의 Docker 저장소를 포함하여 마운트된 파일 시스템은 포함되지 않습니다. 이러한 마운트의 데이터는 따로 저장하세요.

!!! warning "Warning"

    샌드박스를 저장하면 컨테이너 파일 시스템의 파일이 담기며, 여기에는 그곳에 저장된 시크릿도 포함됩니다. API 키, 토큰 또는 기타 자격 증명을 샌드박스에 수동으로 추가했다면 저장된 템플릿에 포함되어 템플릿을 배포받는 모든 사람과 공유됩니다. 자격 증명이 템플릿에 들어가지 않게 하려면 대신 `sbx secret set`으로 관리하세요. 프록시가 런타임에 자격 증명을 주입하므로 파일 시스템에 기록되지 않습니다. 자세한 내용은 [자격 증명 관리하기](configuration/credentials/index.md)를 참고하세요.

### 저장과 재사용

샌드박스를 중지한 다음(또는 CLI가 프롬프트를 표시하게 한 다음) 이름과 태그를 지정하여 저장합니다.

```console
$ sbx template save my-sandbox my-template:v1
```

이미지는 샌드박스 런타임의 로컬 이미지 저장소에 저장됩니다. `-t` 플래그로 이 이미지에서 새 샌드박스를 만드세요.

```console
$ sbx run -t my-template:v1 claude
```

### 템플릿 목록 표시와 제거

샌드박스 런타임의 로컬 이미지 저장소에 있는 태그된 템플릿 이미지의 목록을 표시합니다.

```console
$ sbx template ls
```

더 이상 필요하지 않은 템플릿을 제거합니다.

```console
$ sbx template rm my-template:v1
```

제거하려는 로컬 이미지가 기본 목록에 나타나지 않으면 태그가 없는 이미지일 수 있습니다. 태그가 없는 이미지를 포함하고 다이제스트를 표시하세요.

```console
$ sbx template ls --all --digests
```

목록에 있는 이미지 ID 또는 저장소 다이제스트를 사용하여 이미지를 제거합니다.

```console
$ sbx template rm <IMAGE_ID>
```

```console
$ sbx template rm <REPOSITORY>@sha256:<DIGEST>
```

템플릿을 고유하게 식별할 수 있다면 이미지 ID의 앞부분만 사용해도 됩니다. `--all`과 `--digests` 플래그는 로컬 템플릿에만 적용됩니다. 모든 목록 옵션은 [`sbx template ls` 레퍼런스](https://docs.docker.com/reference/cli/sbx/template/ls/)를 참고하세요.

### 내보내기와 가져오기

저장된 템플릿을 공유하거나 다른 컴퓨터로 옮기려면 tar 파일로 내보내세요.

```console
$ sbx template save my-sandbox my-template:v1 --output my-template.tar
```

다른 컴퓨터에서 tar 파일을 로드하여 사용합니다.

```console
$ sbx template load my-template.tar
$ sbx run -t my-template:v1 claude
```

### 제한 사항

에이전트 구성 파일은 샌드박스를 만들 때 항상 다시 생성됩니다. `/home/agent/.claude/settings.json`과 `/home/agent/.claude.json` 같은 사용자 수준 에이전트 구성 파일의 변경 사항은 저장된 템플릿에 유지되지 않습니다.

저장된 템플릿이 `sbx run`에 지정한 에이전트와 다른 에이전트용으로 빌드된 경우 CLI는 권장 명령과 함께 stderr에 경고를 출력합니다. 예를 들어 Claude 샌드박스를 저장하고 `codex`로 실행하면 `sbx run -t my-template:v1 claude`를 제안합니다.

## 템플릿 로드하기

레지스트리의 템플릿 이미지로 샌드박스를 만들려면 전체 이미지 참조를 `--template`에 전달하세요. 이미지가 준비된 대상 에이전트를 사용하세요.

```console
$ sbx run --template docker.io/my-org/my-template:v1 claude
```

Docker 명령과 달리 `sbx`는 이미지 참조에 Docker Hub 도메인(`docker.io`)을 자동으로 추가하지 않습니다. 사용할 수 있는 이미지와 기본 제공 에이전트 워크플로는 [기본 이미지](../sandboxes/kits/author/base-images.md)를 참고하세요.

!!! note "Note"

    Docker Sandboxes가 사용하는 Docker 데몬은 레지스트리에서 템플릿을 직접 풀하며, 호스트에 있는 로컬 Docker 데몬의 이미지 저장소를 공유하지 않습니다. Docker Hub 이미지 풀을 조직의 레지스트리 인프라를 통해 라우팅하려면 [레지스트리 미러](configuration/registry-mirror.md)를 구성하세요.

!!! important "Important"

    Docker Hub의 경우 `sbx`는 `sbx login` 세션을 재사용하여 비공개 이미지를 풀합니다. 다른 레지스트리(GitHub Container Registry, ECR, ACR, 자체 호스팅 Nexus 등)의 경우 샌드박스를 실행하기 전에 [`sbx secret set --registry`](configuration/credentials/registry-access.md)로 풀 자격 증명을 저장하세요.

    ```console
    $ gh auth token | sbx secret set --registry ghcr.io --password-stdin
    ```

    저장된 자격 증명이 없으면 Docker Hub 이외의 레지스트리에서 풀할 때 익명으로 처리되며 비공개 이미지는 풀에 실패합니다.

로컬에서 빌드한 이미지는 레지스트리에서 풀하는 대신 이미지를 tar로 저장하여 샌드박스 런타임에 직접 로드하세요.

```console
$ docker image save my-org/my-template:v1 -o my-template.tar
$ sbx template load my-template.tar
$ sbx run --template my-org/my-template:v1 claude
```

`sbx template load`는 tar를 샌드박스 런타임의 이미지 저장소로 가져오므로 샌드박스를 만드는 시점에 레지스트리에서 이미지에 접근할 수 있을 필요가 없습니다.

### 템플릿 캐싱

샌드박스를 만들 때 `sbx`는 기본적으로 레지스트리에서 템플릿 이미지를 확인하고 없거나 업데이트된 레이어를 다운로드합니다. 풀에 실패했지만 이미지가 로컬에 캐시되어 있으면 캐시된 이미지를 사용할 수 있습니다. 캐시된 이미지는 샌드박스를 만들고 삭제해도 유지되며 `sbx reset`을 실행하면 지워집니다.

### 에이전트 업데이트하기

에이전트 템플릿에는 특정 에이전트 버전이 포함되어 있으며, 에이전트의 최신 릴리스와 다를 수 있습니다. `sbx` CLI를 업데이트하거나 업데이트된 템플릿을 풀해도 기존 샌드박스 안의 에이전트는 업데이트되지 않습니다.

설치된 에이전트를 업데이트하려면 샌드박스 셸이나 `sbx exec`를 통해 샌드박스 안에서 해당 에이전트의 문서에 나온 업데이트 명령을 실행하세요. 업데이트된 버전을 사용하려면 에이전트 세션을 다시 시작하세요. 업데이트는 샌드박스를 중지하고 시작해도 유지되지만 샌드박스를 제거하면 삭제됩니다. 업데이트된 에이전트를 다른 샌드박스에서 재사용하려면 [템플릿으로 저장](#saving-a-sandbox-as-a-template)하세요.

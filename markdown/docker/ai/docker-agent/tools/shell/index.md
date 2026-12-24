<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/shell/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Shell 도구

_사용자 환경에서 임의의 셸 명령을 실행합니다._

## 개요

shell 도구를 사용하면 에이전트가 임의의 셸 명령을 동기적으로 실행할 수 있습니다. 가장 강력한 도구 중 하나로, 에이전트가 빌드를 실행하고, 의존성을 설치하고, API를 조회하고, 시스템과 상호 작용할 수 있게 해 줍니다. 각 호출은 격리된 새 셸 세션에서 실행되며, 호출 사이에 상태가 유지되지 않습니다.

명령의 기본 타임아웃은 30초이며, `--yolo`를 사용하지 않는 한 사용자 확인이 필요합니다. 서버, 감시 프로세스, 그 밖에 오래 실행되는 명령에는 `shell`과 함께 [`background_jobs`](../background-jobs/index.md) 도구 세트를 추가하세요.

### 셸 인터프리터 감지

shell 도구는 확인된 셸 인터프리터(예: `bash`, `zsh`, `powershell`, `pwsh`, `cmd`)를 자동으로 감지하여, 모델에 제공하는 설명에 운영 체제(Linux, macOS, Windows)와 함께 그 이름을 표시합니다. 이를 통해 모델이 호스트 환경에 맞는 올바른 셸 구문을 사용할 수 있습니다.

예를 들면 다음과 같습니다.

- bash를 사용하는 Linux: "Executes the given shell command with bash on Linux."
- PowerShell 5.1을 사용하는 Windows: "Executes the given shell command with powershell on Windows. Windows PowerShell dialect. Chain commands with ";" (not "&&"; "&&" is a parse error on 5.1). POSIX utilities are not available — use Select-String (not grep), Select-Object -First N (not head), -Last N (not tail), Measure-Object -Line (not wc -l), Get-Content (not cat), Expand-Archive (not gunzip/tar). "ls -la" fails — use "ls" or "Get-ChildItem"."
- cmd.exe를 사용하는 Windows: "Executes the given shell command with cmd on Windows. cmd.exe syntax, not POSIX. No POSIX utilities (grep, head, tail, wc, cat), no POSIX flags on built-ins, and variable expansion uses %VAR% (not $VAR)."

각 설명은 정적 힌트가 다루지 않는 예외 상황에 대해 모델이 `get_environment_info`를 사용하도록 안내하기도 합니다. 이렇게 하면 모델이 Windows에서 POSIX 구문을 가정하거나 그 반대의 경우로 낭비되는 턴이 줄어듭니다.

### ACP 클라이언트 실행

ACP 모드에서 터미널 지원을 알리는 클라이언트는 구성된 `shell` 도구를 호스트 하위 프로세스가 아니라 클라이언트 터미널을 통해 실행합니다. 어댑터는 `/bin/sh` 또는 Windows 시스템 `cmd.exe`의 절대 경로를 사용하고, 클라이언트와 에이전트의 플랫폼 및 경로가 일치해야 하며, 구성된 환경 재정의만 전달하고, 제한된 크기의 출력 끝부분만 보존하며, `sudo_askpass`를 지원하지 않습니다. 터미널 기능이 없으면 네이티브 동작은 변하지 않으며, 클라이언트 실패가 네이티브 폴백을 유발하는 일은 없습니다. 정리, 취소, 생성 결과를 알 수 없는 경우의 제한 사항은 [ACP 클라이언트 터미널](../../features/acp/index.md#client-terminals)을 참고하세요.

### 셸 방언 오류 교정

그래도 명령이 알려진 셸 방언 오류로 실패하면(예: PowerShell의 `'&&' is not a valid statement separator`, `cmd.exe`/`pwsh`의 "not recognized" 오류, Windows에서의 POSIX 방식 `2>/dev/null` 리디렉션), 도구는 출력 앞에 `[shell-hint]` 줄을 추가하여 모델이 다시 시도하기 전에 올바른 구문을 안내합니다. 힌트는 확인된 셸에 따라 제한되므로 실제로 방언이 맞지 않을 때만 표시됩니다(예: PowerShell의 `&&` 힌트는 `&&`를 기본 지원하는 `pwsh`에서는 표시되지 않습니다).

### TUI의 명령 미리 보기

TUI에서는 여러 줄 셸 명령이 구문 강조와 함께 표시됩니다. 명령이 히어독(예: `python3 - <<'PY'`)이나 인라인 플래그(Python과 셸은 `-c`, Node는 `-e`/`--eval`, Ruby와 Perl은 `-e`)를 통해 일반적인 인터프리터(`python`/`python3`, `node`/`nodejs`, `ruby`, `perl`, `sh`/`bash`/`zsh`)용 스크립트를 감싸는 경우, 포함된 스크립트는 자체 언어로, 이를 둘러싼 명령은 bash로 강조됩니다. 강조는 표시용일 뿐이며 실행되는 명령을 변경하지 않습니다.

## 구성

```yaml
toolsets:
  - type: shell
```

### 옵션

| 속성           | 타입    | 설명                                                                                                |
| -------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `env`          | object  | 모든 셸 명령에 설정할 환경 변수                                                                     |
| `sudo_askpass` | boolean | `sudo` 비밀번호를 묻는 프롬프트를 사용합니다([Sudo 지원](#sudo-support) 참고). 기본값은 `false`입니다. |

### 사용자 지정 환경 변수

```yaml
toolsets:
  - type: shell
    env:
      MY_VAR: "value"
      PATH: "${env.PATH}:/custom/bin"
```

### 명령 분류

모든 셸 명령은 승인 결정 전에 내장된 분류 체계에 따라 분류되며, 따로 활성화할 필요가 없습니다. [`run_background_job`](../background-jobs/index.md#command-classification)의 `cmd`에도 같은 분류가 적용됩니다.

- **파괴적인 명령과 일치**(`rm -rf <path>`, `docker volume rm`, `mkfs`, `dd if=… of=/dev/<disk>` 등): `blast_radius`(`low` / `medium` / `high`) 및 `category` 태그와 함께 `destructive` 레이블이 붙습니다. TUI 확인 대화 상자는 영향 범위를 색상 배지로 표시합니다.
- **안전하다고 알려진 읽기**(`ls`, `cat`, `git status`, `git diff`, `gh pr view`, `go env`, `docker ps`, `docker logs`, `kubectl get` 등): `safe` 레이블이 붙습니다.
- **그 밖의 모든 것**: `unknown` 레이블이 붙습니다.

각 레이블의 의미는 세션의 [안전 모드](../../configuration/permissions/index.md#safety-modes)가 결정합니다. `strict`는 모든 것에 확인을 요청하고, `balanced`는 안전한 명령을 자동 실행하고 destructive/unknown 명령에는 확인을 요청하며, `restricted`는 안전한 명령을 자동 실행하고 destructive/unknown 명령은 묻지 않고 거부하며(무인 실행을 위한 실패 시 차단), `autonomous`는 모든 것을 실행합니다. 사용자 지정 권한 규칙은 항상 모드보다 우선합니다.

읽기 패턴에는 숫자로 지정한 `head`/`tail` 개수와 `sed -n '10,20p' file` 같은 숫자 sed 출력 주소도 포함됩니다. 임의의 sed 프로그램은 안전 목록에 없습니다. GitHub 읽기 명령에서는 브라우저/감시 플래그가 제외되고, Go 환경 조회에서는 구성 쓰기(`-w`/`-u`)가 제외됩니다. 출력을 쓰거나 외부 diff/텍스트 변환 도우미를 실행하는 플래그는 Git log 계열 읽기에서 제외됩니다. 거부된 플래그를 숨길 수 있는 확장은 unknown으로 유지됩니다.

제자리에서 수정하는 포매터(`gofmt -w`, `goimports -w`), `tee` 쓰기, 프로세스 종료(`pkill`, `killall`), 추가적인 Git 강제/삭제 변형에는 destructive 레이블이 붙습니다. 일반적인 빌드, 테스트, 스크립트, 작업 실행기는 인식된 파괴적 작업을 포함하지 않는 한 unknown으로 유지됩니다.

복합 셸 명령(`a && b`, `a; b`, `a | b`)과 명령 치환(zsh의 `=(...)`와 fish의 `(...)` 포함)은 안전 허용 목록과 절대 대조되지 않으며, 파괴적인 부분이 하나라도 있으면 확인 요청으로 넘어갑니다. 전체 분류 체계는 [`pkg/safety/safety_patterns.json`](https://github.com/docker/docker-agent/blob/main/pkg/safety/safety_patterns.json)에 있습니다.

전체 예제는 [`examples/safety_modes.yaml`](https://github.com/docker/docker-agent/blob/main/examples/safety_modes.yaml)을 참고하세요. 기존 `safer: true` 도구 세트 플래그는 구성 버전 15에서 제거되었습니다. 버전 15 이상을 선언하는 구성(최신 스키마로 해석되는 버전 없는 구성 포함)에 이 플래그가 있으면 이제 `unknown field "safer"` 오류로 로드에 실패합니다. v1.117.0부터 아무 효과가 없었으므로 삭제하세요. `version: "14"` 이하로 고정된 구성은 여전히 이 플래그를 받아들이고 조용히 무시합니다.

### Sudo 지원

기본적으로 셸 명령에는 제어 터미널이 없으므로, 비밀번호가 필요한 `sudo` 명령은 타임아웃될 때까지 멈춰 있습니다(에이전트는 보통 포기하고 수동 지침을 출력하는 방식으로 대신합니다).

sudo 권한 상승 흐름을 활성화하려면 `sudo_askpass: true`로 설정하세요.

```yaml
toolsets:
  - type: shell
    sudo_askpass: true
```

활성화하면 `sudo` 명령이 호스트 UI를 통해 비밀번호를 묻습니다(입력은 가려집니다). 비밀번호는 표준 `SUDO_ASKPASS` 메커니즘을 통해 세션별 비공개 소켓으로 `sudo`에 전달되며, 명령줄이나 로그에 기록되거나 에이전트가 저장하는 일은 없습니다.

브리지 환경 변수(`SUDO_ASKPASS`, `CAGENT_ASKPASS_SOCKET`, `CAGENT_ASKPASS_TOKEN`)는 `sudo`를 호출하는 명령에만 추가되지만, 그러한 명령 안에서는 `sudo`뿐 아니라 모든 자식 프로세스가 볼 수 있습니다. 이 변수에는 비밀번호가 아니라 소켓 경로와 세션 토큰이 들어 있습니다. 소켓은 `0700` 디렉터리에 있으므로 자신의 사용자만 접근할 수 있습니다.

참고 및 제한 사항은 다음과 같습니다.

- Unix 전용입니다. 이 플래그는 Windows에서 효과가 없습니다.
- 대화형 UI 전용입니다. 헤드리스/비대화형 실행에서는 프롬프트가 자동으로 거절되고 `sudo`는 이전처럼 실패합니다.
- POSIX 셸(`sh`, `bash`, `zsh` 등)에서 단순한 `sudo ...` 호출만 처리됩니다. 절대 경로(`/usr/bin/sudo`)로, `env sudo`를 통해, 중첩된 스크립트 안에서, 또는 POSIX가 아닌 셸(예: `fish`)에서 호출된 `sudo`는 가로채지 않으며 이전처럼 동작합니다.
- 캐싱은 `sudo` 자체의 것입니다. 각 셸 도구 호출은 제어 터미널이 없는 새 셸에서 실행되므로 `sudo`의 자격 증명 캐시는 별도의 도구 호출 사이에 유지되지 않습니다. 따라서 `sudo`를 사용하는 셸 명령마다 한 번씩 비밀번호를 묻습니다. 단일 명령 안에서 여러 `sudo` 호출(예: `sudo a && sudo b`)은 `sudo` 자체의 타임스탬프 구성에 따라 보통 프롬프트 하나를 공유합니다.
- 프롬프트에는 명령의 타임아웃 안에 답해야 합니다. 입력을 기다릴 수 있는 `sudo` 명령에는 `timeout` 매개변수를 늘리세요.
- 프롬프트는 순차적으로 처리됩니다. 단일 명령이 두 개의 `sudo` 호출을 병렬로 실행하면(예: `sudo a & sudo b`), 대화 상자 두 개를 한꺼번에 여는 대신 두 번째 호출이 첫 번째 프롬프트에 답할 때까지 기다립니다.

## 사용 가능한 도구

shell 도구 세트는 도구 하나를 노출합니다.

| 도구 이름 | 설명                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `shell`   | 명령을 동기적으로 실행하고 완료되면 결합된 출력을 반환합니다.                |

### `shell` 매개변수

| 매개변수  | 타입    | 필수     | 설명                                                                      |
| --------- | ------- | -------- | ------------------------------------------------------------------------- |
| `cmd`     | string  | ✓        | 실행할 셸 명령입니다.                                                     |
| `cwd`     | string  | ✗        | 명령을 실행할 작업 디렉터리입니다(기본값: `.`).                           |
| `timeout` | integer | ✗        | 호출별 실행 타임아웃(초)입니다(기본값: `30`).                             |

!!! warning "Warning"

    **안전**

    shell 도구는 에이전트에 시스템 셸에 대한 전체 접근 권한을 부여합니다. 무한 루프를 방지하려면 shell 도구를 사용하는 에이전트에 항상 `max_iterations`를 설정하세요. 개발용 에이전트에는 보통 20~50이 적당합니다. 추가 격리를 위해서는 [샌드박스 모드](../../configuration/sandbox/index.md)를 사용하세요.

!!! note "Note"

    **도구 확인**

    기본적으로 Docker Agent는 셸 명령을 실행하기 전에 사용자 확인을 요청합니다. 모든 도구 호출을 자동 승인하려면 `--yolo`를 사용하세요.

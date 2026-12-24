<!-- 원문: https://docs.docker.com/sandboxes-cli/workflows/automation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CI에서 샌드박스 실행하기

이 페이지에서는 CI의 로컬 샌드박스를 설명합니다. 로컬 가상화 없이 클라우드에서 실행하려면 [연결하지 않고 실행하기](../cloud/usage.md#run-without-attaching)를 참고하세요.

브라우저를 사용할 수 없는 CI 환경과 스크립트에서는 Docker 개인 액세스 토큰(PAT)으로 인증합니다.

```console
$ echo "$DOCKER_PAT" | sbx login --username <your-docker-id> --password-stdin
```

[Docker 계정 설정](https://app.docker.com/settings/personal-access-tokens)에서 최소 **Read** 범위를 가진 PAT를 생성합니다.

인증이 필요한 명령을 실행하기 전에 로그인하세요. 읽기 전용 명령과 `--force`로 실행한 명령은 대화형 로그인 절차를 열지 않습니다. `sbx create`나 `sbx run`을 호출하기 전에 작업 공간 디렉터리를 만드세요. 터미널이 없으면 작업 공간 디렉터리가 없을 때 이 명령들이 실패합니다.

`sbx create`로 샌드박스를 백그라운드에서 만들고, `sbx exec`로 에이전트 작업을 실행한 다음, 끝나면 샌드박스를 제거합니다.

```console
$ sbx create --name ci-task --clone claude .
$ sbx exec ci-task -- claude --dangerously-skip-permissions -p "Review the code and commit your changes"
$ git fetch sandbox-ci-task
$ sbx rm --force ci-task
```

에이전트 자격 증명(API 키, GitHub 토큰)을 전역 시크릿으로 미리 구성해 두면 CI 러너가 만드는 모든 샌드박스에서 사용할 수 있습니다. 관련 환경 변수가 이미 CI 환경에 설정되어 있다면(각 서비스가 읽는 변수는 [기본 제공 서비스 표](../configuration/credentials/index.md#built-in-services) 참고) 한 번에 모두 가져옵니다.

```console
$ sbx secret import --all
```

기존에 저장된 항목을 덮어쓰려면 `--force`를 추가합니다. CI 제공자의 시크릿 저장소에서 값을 전달하려면 `-t`를 사용합니다. 예를 들어 GitHub Actions 단계에서는 다음과 같습니다.

```yaml
- run: sbx secret set anthropic --force -t "${{ secrets.ANTHROPIC_API_KEY }}"
```

## 정리와 종료 코드

`sbx exec`는 실행한 명령의 종료 상태를 반환합니다. 샌드박스가 없는 경우처럼 명령을 실행하지 못하면 125를 반환합니다. 로컬 샌드박스 안에 실행 파일이 없으면 127을 반환합니다. 재시도 여부를 결정하기 전에 표준 오류에서 원인을 확인하세요.

확인에는 터미널 입력이 필요합니다. `echo y`처럼 답을 파이프로 전달해도 작업이 확인되지 않습니다. 스크립트에서 확인을 건너뛰려면 `--force`를 제공하는 명령에 이 플래그를 사용하세요. `sbx logout`에는 실행 중인 로컬 데몬이 없더라도 `--yes` 또는 `-y`를 사용합니다. `sbx kit builder history rm`도 `--force` 플래그가 Buildx로 전달되기 때문에 `--yes` 또는 `-y`를 사용합니다.

확인이 필요한 명령은 표준 입력이 터미널이 아니면 종료 상태 1로 실패합니다. 확인을 거절해도 0이 아닌 종료 코드를 반환합니다. 스크립트를 계속할지 결정할 때 이를 완료되지 않은 작업으로 처리하세요.

반복 가능한 정리를 위해 리소스를 제거하기 전에 어떤 리소스가 있는지 확인하세요. 예를 들어 `sbx mcp rm`은 등록되지 않은 서버에 대해 `--force`를 사용해도 실패하므로 먼저 `sbx mcp ls`를 사용합니다. 마찬가지로 `sbx secret rm`은 선택자와 일치하는 시크릿이 없으면 실패하므로 시크릿을 제거하기 전에 `sbx secret ls`로 일치 항목을 확인하세요.

## 명령 출력 파싱하기

구조화된 출력을 지원하는 명령에는 `--format json` 또는 `--format yaml`을 사용하세요. 사람이 읽기 위한 표와 메시지는 릴리스마다 바뀔 수 있습니다. 결과는 표준 출력으로 나갑니다. 오류, 경고, 힌트, 진행 상황은 표준 오류로 나갑니다.

```console
$ sbx ls --json | jq -r '.[].name'
$ sbx prune --dry-run --format yaml
```

`--json`은 `--format json`의 별칭입니다. 공유 출력 플래그가 있는 명령에서 `--format`, `--json`, `--quiet`(`-q`)는 `--json`과 `--format json`이 같은 형식을 요청하더라도 함께 사용할 수 없습니다. 지원되지 않는 형식 값은 거부됩니다. `sbx events --json`은 줄바꿈으로 구분된 JSON을 출력하고, `sbx mcp auth --format text|json`은 명령 고유의 형식을 사용합니다.

`sbx diagnose --format json`과 `--format yaml`에서 `checks`의 각 항목에는 고정된 `id`가 있습니다. 스크립트에서는 `id`로 검사를 식별하세요. `name` 필드는 표시용 텍스트이며 릴리스마다 바뀔 수 있습니다.

게시된 포트를 나열하려면 `sbx port ls SANDBOX --json`을 사용합니다. 로컬 샌드박스에서 각 활성 바인딩에는 `host_ip`, `host_port`, `sandbox_port`, `protocol`이 포함됩니다. 클라우드 샌드박스에서 `sandbox_port`와 공개 `url`을 얻으려면 `sbx --cloud port ls SANDBOX --json`을 사용합니다. `sbx port publish`와 `sbx port unpublish`의 JSON 출력에는 값이 `published` 또는 `unpublished`인 `action` 필드가 포함됩니다.

표 제목 없이 식별자 목록을 얻으려면 `--quiet` 또는 `-q`를 사용합니다.

| 명령 | 출력 |
| --- | --- |
| `sbx policy ls -q` | 로컬 규칙 ID. `--cloud`를 사용하면 대신 네트워크 패턴. |
| `sbx settings ls -q` | 설정 키. |
| `sbx policy approval ls -q` | 승인 ID. |

샌드박스 생성 진행 상황을 표시하지 않으려면 `sbx run --no-progress`를 사용합니다. 로컬 샌드박스에서 `run` 또는 `exec`와 함께 `--no-progress`를 사용하면 자동 시작 메시지도 표시되지 않습니다. 경고, 오류, 그리고 `sbx run --detach`의 샌드박스 ID를 비롯한 명령 결과는 계속 표시됩니다. 클라우드 `exec`는 `--no-progress`를 지원하지 않습니다.

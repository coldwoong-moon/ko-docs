<!-- 원문: https://docs.langchain.com/langsmith/sandbox-cli | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Sandbox CLI

명령줄에서 LangSmith 샌드박스를 만들고, 검사하고, 연결하고, 터널링합니다.

[LangSmith CLI](langsmith-cli.md)에는 스냅샷 생성, 샌드박스 부팅, 명령 실행, 대화형 셸 열기, 샌드박스로의 TCP 연결 터널링을 위한 샌드박스 명령이 포함되어 있습니다.

Sandbox CLI 명령에는 LangSmith CLI `v0.2.26` 이상이 필요합니다.

## 설치하고 인증하기

LangSmith CLI를 설치하거나 업그레이드합니다.

```bash
curl -fsSL https://cli.langsmith.com/install.sh | sh
langsmith self-update
```

LangSmith API 키로 CLI를 인증하고, 그 키가 속한 환경을 가리키게 합니다.

```bash
export LANGSMITH_API_KEY="<LANGSMITH_API_KEY>"
export LANGSMITH_ENDPOINT="<LANGSMITH_ENDPOINT>"
```

`LANGSMITH_ENDPOINT`의 기본값은 `https://api.smith.langchain.com`(GCP US)입니다. [BYOC](https://docs.langchain.com/langsmith/byoc)에서는 데이터 플레인 URL로, [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)에서는 인스턴스 URL로, 다른 Cloud 리전에서는 [해당 리전의 API URL](create-account-api-key.md#configure-the-sdk)로 설정하세요.

CLI 출력은 기본적으로 사람이 읽기 쉬운 표입니다. 스크립트에서 사용할 수 있는 출력을 얻으려면 `--format json`을 추가하세요.

```bash
langsmith --format json sandbox list
```

## 전체 워크플로

샌드박스를 만든 다음 그 안에서 명령을 실행합니다.

```bash
langsmith sandbox create my-vm

langsmith sandbox exec my-vm -- python --version
```

`create`는 샌드박스를 부팅하고 `ready`가 보고되면 반환하므로 다음 명령을 바로 실행할 수 있습니다. 별도의 대기 단계는 없습니다. 샌드박스가 시작되는 즉시 대화형 셸로 들어가려면 `--console`을 전달하세요.

샌드박스 사용을 마치면 삭제합니다.

```bash
langsmith sandbox delete my-vm
```

## 스냅샷 관리하기

Docker 이미지로 스냅샷을 빌드합니다.

```bash
langsmith sandbox snapshot build my-snapshot \
  --docker-image ubuntu:24.04 \
  --capacity 8gb
```

`build`는 빌드를 큐에 넣고 스냅샷의 `status`와 함께 즉시 반환합니다. `ready`가 보고될 때까지 `langsmith sandbox snapshot get <SNAPSHOT_ID>`를 폴링하세요. `--capacity`의 기본값은 `4gb`이고 상한은 `64gb`입니다.

비공개 이미지의 경우 먼저 레지스트리를 만든 다음([비공개 레지스트리](sandbox-snapshots.md#private-registries) 참고) `--registry-id`로 ID를 전달합니다.

```bash
langsmith sandbox snapshot build internal-python \
  --docker-image registry.example.com/internal/python:3.12 \
  --registry-id "$REGISTRY_ID"
```

특정 [CPU 아키텍처](sandbox-snapshots.md#build-for-a-cpu-architecture)용으로 빌드하려면 `--architecture`에 `amd64`나 `arm64`를 전달하세요. 생략하면 배포의 기본 아키텍처용으로 스냅샷이 빌드됩니다. 이 플래그에는 LangSmith CLI `v0.7.1` 이상이 필요하며, `snapshot list`는 각 스냅샷의 아키텍처를 표시합니다.

LangSmith Cloud에서 `arm64` 빌드는 AWS US 리전에서만 실행되므로, 이 예제를 실행하기 전에 `LANGSMITH_ENDPOINT`를 `https://aws.api.smith.langchain.com`으로 설정하세요.

```bash
langsmith sandbox snapshot build my-snapshot-arm64 \
  --docker-image ubuntu:24.04 \
  --architecture arm64
```

실행 중인 샌드박스에서 파일 시스템을 캡처합니다.

```bash
langsmith sandbox snapshot capture ml-ready --box my-vm
```

스냅샷을 나열하고, 검사하고, 삭제합니다.

```bash
langsmith sandbox snapshot list
langsmith sandbox snapshot get <SNAPSHOT_ID>
langsmith sandbox snapshot delete <SNAPSHOT_ID>
```

## 샌드박스 관리하기

기본 런타임으로 샌드박스를 만듭니다. 재사용 가능한 사용자 지정 스냅샷에서 부팅하려는 경우에만 `--snapshot-id`를 추가하세요.

```bash
langsmith sandbox create my-vm --rootfs-capacity 8gb
```

`--vcpus`와 `--memory`로 샌드박스의 크기를 정합니다. 메모리는 vCPU당 4GiB로 CPU에 연동되며 그 목표의 50% 이내여야 하므로, 2 vCPU 샌드박스는 4~12GiB를 받습니다. `--memory`를 생략하면 이 비율을 따릅니다.

```bash
langsmith sandbox create my-vm --vcpus 2 --memory 8gb
```

`amd64` 호스트나 `arm64` 호스트에서 실행하려면 `--architecture`를 전달하세요. 이 플래그에는 LangSmith CLI `v0.7.1` 이상이 필요합니다. 생략하면 샌드박스는 스냅샷의 아키텍처에서, 기본 런타임의 경우 배포의 기본 아키텍처에서 실행됩니다. LangSmith Cloud에서 `arm64`는 AWS US 리전에서만 사용할 수 있고(`LANGSMITH_ENDPOINT`를 `https://aws.api.smith.langchain.com`으로 설정), BYOC 데이터 플레인은 `amd64`만 실행합니다. 셀프 호스팅 배포에서는 운영하는 샌드박스 호스트에 따라 다릅니다. 자세한 내용은 [CPU 아키텍처 선택하기](sandbox-sdk.md#choose-a-cpu-architecture)를 참고하세요.

```bash
langsmith sandbox create my-arm-vm --architecture arm64
```

샌드박스를 나열하고 검사합니다.

```bash
langsmith sandbox list
langsmith sandbox get my-vm
```

샌드박스를 중지해 리소스를 일찍 해제합니다. 파일 시스템은 보존되며 다음 `exec`, `console` 또는 서비스 요청이 자동으로 깨우므로 별도로 실행할 시작 단계는 없습니다.

```bash
langsmith sandbox stop my-vm
langsmith sandbox exec my-vm -- echo awake
```

리소스나 프록시 구성을 업데이트합니다.

```bash
langsmith sandbox update my-vm --rootfs-capacity 16gb
langsmith sandbox update my-vm --proxy-config @proxy.json
```

리소스 변경은 샌드박스가 다음에 부팅될 때 적용됩니다. 프록시 구성 변경은 즉시 적용됩니다.

### 프록시 구성

샌드박스 인증 프록시를 구성하려면 `create`나 `update`에서 `--proxy-config @proxy.json`을 사용하세요. 로컬 파일에 원시 비밀을 두는 대신 워크스페이스 비밀을 사용해 자격 증명을 주입하는 것이 좋습니다.

```json
{
  "rules": [
    {
      "name": "openai",
      "match_hosts": ["api.openai.com"],
      "match_paths": [],
      "headers": [
        {
          "name": "Authorization",
          "type": "workspace_secret",
          "value": "Bearer {OPENAI_API_KEY}"
        }
      ],
      "enabled": true
    }
  ],
  "access_control": {
    "allow_list": ["api.openai.com"],
    "deny_list": []
  }
}
```

프록시 규칙에 대한 자세한 내용은 [샌드박스 인증 프록시](sandbox-auth-proxy.md)를 참고하세요.

## 명령 실행하기

일회성 명령에는 `sandbox exec`를 사용합니다.

```bash
langsmith sandbox exec my-vm -- uname -a
langsmith sandbox exec my-vm -- ls -la /
langsmith sandbox exec my-vm -- cat /etc/os-release
```

`--` 뒤의 모든 내용은 명령으로 샌드박스에 전송됩니다. CLI는 stdout을 stdout으로, stderr를 stderr로 출력하고 샌드박스 명령의 종료 코드로 종료됩니다.

## 대화형 콘솔 열기

PTY 기반 대화형 셸에는 `sandbox console`을 사용합니다.

```bash
langsmith sandbox console my-vm
langsmith sandbox console my-vm --shell /bin/sh
```

로컬 SSH 에이전트를 콘솔 세션으로 전달할 수 있습니다.

```bash
langsmith sandbox console my-vm --forward-ssh-agent
```

`--forward-ssh-agent`를 사용하려면 로컬에 `SSH_AUTH_SOCK`이 설정되어 있어야 합니다. 대화형 콘솔 세션은 Windows에서 지원되지 않으므로 대신 SSH 접근을 사용하세요.

## 파일을 링크로 공유하기

브라우저 탭이나 API 키를 보낼 수 없는 다른 대상을 위해, LangSmith 자격 증명 없이 샌드박스에서 파일 하나를 다운로드하는 링크를 발급합니다.

```bash
langsmith sandbox generate-download-url my-vm --path /app/report.csv
```

시간 제한을 설정하려면 `--expires-in-seconds`를 사용하세요. 지원되는 파일 유형을 다운로드하지 않고 브라우저에 표시하려면 `--content-type`과 `--content-disposition inline`을 추가하세요. LangSmith Cloud에서 링크는 파일의 사본을 제공합니다. 업데이트를 공유하려면 파일 쓰기가 끝난 뒤 새 링크를 생성하세요. 제한 사항과 레거시 동작은 [샌드박스 다운로드 링크](sandbox-download-links.md)를 참고하세요.

## TCP 포트 터널링하기

샌드박스 안에서 수신 대기하는 서비스로 전달하는 로컬 TCP 포트가 필요할 때 `sandbox tunnel`을 사용하세요. 데이터베이스, 언어 서버, 사용자 지정 프로토콜, `localhost`를 예상하는 로컬 도구에 유용합니다.

샌드박스에서 서비스를 시작한 다음 터널링합니다.

```bash
langsmith sandbox exec my-vm -- sh -c 'cd /tmp && nohup python -m http.server 8000 > /tmp/http.log 2>&1 &'
langsmith sandbox tunnel my-vm --remote-port 8000 --local-port 18000
```

그런 다음 로컬에서 연결합니다.

```bash
curl http://127.0.0.1:18000
```

`--local-port`를 생략하면 CLI는 `--remote-port`와 같은 값을 사용합니다.

```bash
langsmith sandbox tunnel my-vm --remote-port 5432
```

터널 프로세스는 포그라운드에 남아 있습니다. `Ctrl+C`로 중지하세요.

이름 대신 샌드박스 URL로 터널링할 수도 있습니다.

```bash
langsmith sandbox tunnel \
  --url <SANDBOX_URL> \
  --remote-port 5432
```

!!! tip

    브라우저에서 열거나 팀원과 공유하려는 HTTP 애플리케이션에는 [샌드박스 서비스 URL](sandbox-service-urls.md)을 사용하세요. 원시 TCP 프로토콜이나 로컬 개발 도구에는 터널을 사용하세요.

## SSH 접근 설정하기

`sandbox ssh-setup`을 사용해 `ssh`, `scp`, `rsync`, `sftp` 같은 표준 SSH 도구가 샌드박스 터널을 거치도록 구성합니다.

```bash
langsmith sandbox ssh-setup my-vm
langsmith sandbox ssh-setup my-vm --identity ~/.ssh/id_ed25519.pub
```

이 명령은 SSH 공개 키를 샌드박스에 업로드하고, 사용할 수 있으면 샌드박스 호스트 키를 가져오고, `~/.ssh/config`에 `Host sandbox-<name>` 블록을 쓰고, `~/.ssh/known_hosts_sandboxes`에 샌드박스 호스트 키를 씁니다.

설정한 뒤 다음과 같이 연결합니다.

```bash
ssh sandbox-my-vm
```

샌드박스 이미지는 포트 `22`에서 `sshd`를 실행해야 합니다. `sshd`가 실행 중이 아니면 `ssh-setup`이 경고하며, 샌드박스 안에서 시작할 때까지 SSH 연결이 동작하지 않습니다.

!!! warning

    `ssh-setup`은 로컬 SSH 구성을 수정하고 `langsmith sandbox tunnel`을 호출하는 `ProxyCommand`를 씁니다. CLI 인증 방식에 따라 생성된 블록에 자격 증명이나 자격 증명에 대한 참조가 포함될 수 있습니다. 신뢰할 수 있는 머신에서만 실행하고, 생성된 SSH 구성 블록을 커밋하거나 공유하지 마세요.

## 명령 레퍼런스

| 명령 | 설명 |
| --- | --- |
| `langsmith sandbox snapshot list` | 스냅샷을 나열합니다. |
| `langsmith sandbox snapshot build <name> --docker-image <image>` | Docker 이미지로 스냅샷을 빌드합니다. |
| `langsmith sandbox snapshot capture <name> --box <sandbox>` | 실행 중인 샌드박스에서 스냅샷을 캡처합니다. |
| `langsmith sandbox snapshot get <snapshot-id>` | 스냅샷을 검사합니다. |
| `langsmith sandbox snapshot delete <snapshot-id>` | 스냅샷을 삭제합니다. |
| `langsmith sandbox create <name>` | 기본 런타임으로 샌드박스를 만듭니다. |
| `langsmith sandbox list` | 샌드박스를 나열합니다. |
| `langsmith sandbox get <name>` | 샌드박스를 검사합니다. |
| `langsmith sandbox update <name>` | 샌드박스 리소스나 프록시 구성을 업데이트합니다. |
| `langsmith sandbox stop <name>` | 파일 시스템 상태를 보존하면서 실행 중인 샌드박스를 중지합니다. 이후의 `exec`, `console` 또는 서비스 요청이 다시 깨웁니다. |
| `langsmith sandbox delete <name>` | 샌드박스를 삭제합니다. |
| `langsmith sandbox exec <name> -- <command>` | 샌드박스 안에서 일회성 명령을 실행합니다. |
| `langsmith sandbox console <name>` | 샌드박스 안에서 대화형 셸을 엽니다. |
| `langsmith sandbox generate-download-url <name> --path <path>` | 자격 증명 없이 샌드박스 파일 하나를 다운로드하는 링크를 발급합니다. |
| `langsmith sandbox tunnel <name> --remote-port <port>` | 로컬 TCP 포트를 샌드박스 포트로 전달합니다. |
| `langsmith sandbox ssh-setup <name>` | `sandbox tunnel --stdio`를 통한 로컬 SSH 접근을 구성합니다. |

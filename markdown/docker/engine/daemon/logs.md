<!-- 원문: https://docs.docker.com/engine/daemon/logs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데몬 로그 읽기

데몬 로그는 문제를 진단하는 데 도움이 될 수 있습니다. 운영 체제 구성과 사용하는 로깅 하위 시스템에 따라 로그는 몇 가지 위치 가운데 하나에 저장될 수 있습니다.

| 운영 체제                    | 위치 |
| :--------------------------- | :--- |
| Linux                        | `journalctl -xu docker.service` 명령을 사용합니다(또는 Linux 배포판에 따라 `/var/log/syslog`나 `/var/log/messages`를 읽습니다). |
| macOS(Docker Desktop)        | `~/Library/Containers/com.docker.docker/Data/log/vm/init.log` |
| Windows(WSL2)                | `%LOCALAPPDATA%\Docker\log\vm\init.log` |
| Windows(Windows 컨테이너)    | 로그가 Windows 이벤트 로그에 있습니다. |

macOS와 Windows(WSL2)에서 Docker Desktop은 데몬 로그(`dockerd`, `containerd`, 그 밖의 VM 서비스)를 JSON 형식의 단일 다중화 `init.log` 파일에 씁니다. 각 줄에는 서비스를 식별하는 `"component"` 필드가 있습니다. 로그를 따라가며 보려면 터미널을 열고 `-f` 플래그와 함께 `tail` 명령을 사용합니다. `CTRL+c`로 명령을 종료할 때까지 로그가 출력됩니다.

```console
$ tail -f ~/Library/Containers/com.docker.docker/Data/log/vm/init.log
{"component":"dockerd","level":"debug","msg":"attach: stdout: begin","time":"2021-07-28T10:21:21.497642089Z"}
{"component":"dockerd","level":"debug","msg":"attach: stderr: begin","time":"2021-07-28T10:21:21.497714291Z"}
...
^C
```

`dockerd` 출력만 필터링하려면 다음과 같이 합니다.

```console
$ grep '"component":"dockerd"' ~/Library/Containers/com.docker.docker/Data/log/vm/init.log
```

## 디버깅 활성화하기

디버깅을 활성화하는 방법은 두 가지입니다. 권장하는 방법은 `daemon.json` 파일에서 `debug` 키를 `true`로 설정하는 것입니다. 이 방법은 모든 Docker 플랫폼에서 동작합니다.

1. 일반적으로 `/etc/docker/`에 있는 `daemon.json` 파일을 편집합니다. 파일이 아직 없으면 만들어야 할 수 있습니다. macOS나 Windows에서는 파일을 직접 편집하지 마세요. 대신 Docker Desktop 설정을 통해 파일을 편집하세요.

2. 파일이 비어 있으면 다음을 추가합니다.

    ```json
    {
      "debug": true
    }
    ```

    파일에 이미 JSON이 있으면 `"debug": true` 키만 추가하되, 닫는 괄호 앞의 마지막 줄이 아니라면 줄 끝에 쉼표를 추가하도록 주의합니다. 또한 `log-level` 키가 설정되어 있으면 `info`나 `debug`로 설정되어 있는지 확인합니다. `info`가 기본값이며, 가능한 값은 `debug`, `info`, `warn`, `error`, `fatal`입니다.

3. 데몬에 `HUP` 시그널을 보내 구성을 다시 로드하게 합니다. Linux 호스트에서는 다음 명령을 사용합니다.

    ```console
    $ sudo kill -SIGHUP $(pidof dockerd)
    ```

    Windows 호스트에서는 Docker를 다시 시작합니다.

이 절차를 따르는 대신 Docker 데몬을 중지하고 디버그 플래그 `-D`를 사용해 수동으로 다시 시작할 수도 있습니다. 하지만 그러면 호스트의 시작 스크립트가 만드는 환경과 다른 환경으로 Docker가 다시 시작될 수 있어 디버깅이 더 어려워질 수 있습니다.

## 스택 트레이스를 강제로 기록하기

데몬이 응답하지 않으면 데몬에 `SIGUSR1` 시그널을 보내 전체 스택 트레이스를 강제로 기록하게 할 수 있습니다.

- **Linux**:

    ```console
    $ sudo kill -SIGUSR1 $(pidof dockerd)
    ```

- **Windows Server**:

    [docker-signal](https://github.com/moby/docker-signal)을 다운로드합니다.

    `Get-Process dockerd`로 dockerd의 프로세스 ID를 가져옵니다.

    `--pid=<PID of daemon>` 플래그로 실행 파일을 실행합니다.

이렇게 하면 스택 트레이스가 강제로 기록되지만 데몬은 중지되지 않습니다. 데몬 로그에는 스택 트레이스가 표시되거나, 파일에 기록된 경우 스택 트레이스가 있는 파일의 경로가 표시됩니다.

데몬은 `SIGUSR1` 시그널을 처리하고 스택 트레이스를 로그에 덤프한 뒤 계속 동작합니다. 스택 트레이스를 사용해 데몬 안의 모든 고루틴과 스레드의 상태를 파악할 수 있습니다.

## 스택 트레이스 보기

다음 방법 가운데 하나로 Docker 데몬 로그를 볼 수 있습니다.

- `systemctl`을 사용하는 Linux 시스템에서 `journalctl -u docker.service`를 실행합니다.
- 오래된 Linux 시스템에서는 `/var/log/messages`, `/var/log/daemon.log`, `/var/log/docker.log`를 봅니다.

!!! note "Note"

    Docker Desktop for Mac이나 Docker Desktop for Windows에서는 스택 트레이스를 수동으로 생성할 수 없습니다. 하지만 문제가 발생하면 Docker 작업 표시줄 아이콘을 클릭하고 **Troubleshoot**을 선택해 Docker에 정보를 보낼 수 있습니다.

Docker 로그에서 다음과 같은 메시지를 찾습니다.

```text
...goroutine stacks written to /var/run/docker/goroutine-stacks-2017-06-02T193336z.log
```

Docker가 이런 스택 트레이스와 덤프를 저장하는 위치는 운영 체제와 구성에 따라 다릅니다. 때로는 스택 트레이스와 덤프에서 바로 유용한 진단 정보를 얻을 수 있습니다. 그렇지 않으면 문제 진단에 도움을 받기 위해 이 정보를 Docker에 제공할 수 있습니다.

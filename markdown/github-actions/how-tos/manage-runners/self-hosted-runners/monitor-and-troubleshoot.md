<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/monitor-and-troubleshoot | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너 모니터링과 문제 해결

자체 호스팅 러너를 모니터링해 활동을 확인하고 일반적인 문제를 진단할 수 있습니다.

## 액세스 수준 확인하기

조직이 소유한 리포지토리에 대해 자체 호스팅 러너를 만들지 못할 수 있습니다.

조직 소유자는 리포지토리 수준 자체 호스팅 러너를 만들 수 있는 리포지토리를 선택할 수 있습니다.

자세한 내용은 [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#limiting-the-use-of-self-hosted-runners)를 참고하세요.

## 자체 호스팅 러너의 상태 확인하기

자체 호스팅 러너는 GitHub의 리포지토리, 조직 또는 엔터프라이즈 계정 설정에 있을 수 있습니다. 자체 호스팅 러너를 관리하려면 자체 호스팅 러너가 추가된 위치에 따라 다음 권한이 있어야 합니다.

- **사용자 리포지토리:** 리포지토리 소유자여야 합니다.
- **조직:** 조직 소유자여야 합니다.
- **조직 리포지토리:** 조직 소유자이거나 리포지토리에 대한 관리자 액세스 권한이 있어야 합니다.

1. 조직이나 리포지토리에서 기본 페이지로 이동해 **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **Runners**를 클릭합니다.

1. "Runners" 아래에서 러너의 이름, 레이블, 상태를 포함한 등록된 러너의 목록을 볼 수 있습니다.

    상태는 다음 중 하나일 수 있습니다.

    - **Idle:** 러너가 GitHub에 연결되어 있으며 작업을 실행할 준비가 되었습니다.
    - **Active:** 러너가 현재 작업을 실행하고 있습니다.
    - **Offline:** 러너가 GitHub에 연결되어 있지 않습니다. 머신이 오프라인이거나, 자체 호스팅 러너 애플리케이션이 머신에서 실행되고 있지 않거나, 자체 호스팅 러너 애플리케이션이 GitHub와 통신할 수 없기 때문일 수 있습니다.

## 네트워크 연결 문제 해결하기

### 자체 호스팅 러너의 네트워크 연결 확인하기

자체 호스팅 러너 애플리케이션의 `config` 스크립트를 `--check` 매개변수와 함께 사용해 자체 호스팅 러너가 GitHub의 필요한 모든 네트워크 서비스에 액세스할 수 있는지 확인할 수 있습니다.

`--check` 외에 스크립트에 다음 두 인수를 제공해야 합니다.

- GitHub 리포지토리, 조직 또는 엔터프라이즈의 URL을 지정한 `--url`. 예: `--url https://github.com/octo-org/octo-repo`
- `workflow` 범위가 있어야 하는 개인용 액세스 토큰(클래식) 또는 워크플로 읽기 및 쓰기 액세스 권한이 있는 세분화된 개인용 액세스 토큰의 값을 지정한 `--pat`. 예: `--pat ghp_abcd1234`. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)를 참고하세요.

예를 들면 다음과 같습니다.

=== "macOS"

    ```shell
    ./config.sh --check --url URL --pat ghp_abcd1234
    ```

=== "Linux"

    ```shell
    ./config.sh --check --url URL --pat ghp_abcd1234
    ```

=== "Windows"

    ```powershell
    config.cmd --check --url https://github.com/YOUR-ORG/YOUR-REPO --pat GHP_ABCD1234
    ```

스크립트는 각 서비스를 테스트하고 각각에 대해 `PASS` 또는 `FAIL`을 출력합니다. 실패한 확인이 있으면 해당 확인의 로그 파일에서 문제에 대한 자세한 내용을 볼 수 있습니다. 로그 파일은 러너 애플리케이션을 설치한 `_diag` 디렉터리에 있으며, 각 확인의 로그 파일 경로는 스크립트의 콘솔 출력에 표시됩니다.

실패한 확인이 있으면 자체 호스팅 러너 머신이 모든 통신 요구 사항을 충족하는지도 확인해야 합니다. 자세한 내용은 [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)를 참고하세요.

### TLS 인증서 확인 비활성화하기

기본적으로 자체 호스팅 러너 애플리케이션은 GitHub의 TLS 인증서를 확인합니다. 네트워크 문제가 발생하면 테스트 목적으로 TLS 인증서 확인을 비활성화할 수 있습니다.

자체 호스팅 러너 애플리케이션에서 TLS 인증서 확인을 비활성화하려면 자체 호스팅 러너 애플리케이션을 구성하고 실행하기 전에 `GITHUB_ACTIONS_RUNNER_TLS_NO_VERIFY` 환경 변수를 `1`로 설정하세요.

=== "Linux"

    ```shell
    export GITHUB_ACTIONS_RUNNER_TLS_NO_VERIFY=1
    ./config.sh --url https://github.com/YOUR-ORG/YOUR-REPO --token
    ./run.sh
    ```

=== "macOS"

    ```shell
    export GITHUB_ACTIONS_RUNNER_TLS_NO_VERIFY=1
    ./config.sh --url https://github.com/YOUR-ORG/YOUR-REPO --token
    ./run.sh
    ```

=== "Windows"

    ```powershell
    [Environment]::SetEnvironmentVariable('GITHUB_ACTIONS_RUNNER_TLS_NO_VERIFY', '1')
    ./config.cmd --url https://github.com/YOUR-ORG/YOUR-REPO --token
    ./run.cmd
    ```

!!! warning "Warning"

    TLS는 자체 호스팅 러너 애플리케이션과 GitHub 사이의 개인 정보 보호와 데이터 무결성을 제공하므로 TLS 확인을 비활성화하는 것은 권장되지 않습니다. 자체 호스팅 러너의 운영 체제 인증서 저장소에 GitHub 인증서를 설치하는 것이 좋습니다. GitHub 인증서를 설치하는 방법에 대한 안내는 운영 체제 공급업체에 확인하세요.

!!! note "Note"

    Azure 프라이빗 네트워킹을 사용하는 GitHub 호스팅 대형 러너의 경우 [조직의 GitHub 호스팅 러너용 프라이빗 네트워킹 구성하기](https://docs.github.com/en/organizations/managing-organization-settings/configuring-private-networking-for-github-hosted-runners-in-your-organization#prerequisites)의 TLS 가로채기 요구 사항을 참고하세요.

## 자체 호스팅 러너 애플리케이션 로그 파일 검토하기

자체 호스팅 러너 애플리케이션의 상태와 활동을 모니터링할 수 있습니다. 로그 파일은 러너 애플리케이션을 설치한 `_diag` 디렉터리에 보관되며, 애플리케이션이 시작될 때마다 새 로그가 생성됩니다. 파일 이름은 `Runner_`로 시작하고 그 뒤에 애플리케이션이 시작된 시점의 UTC 타임스탬프가 붙습니다.

!!! warning "Warning"

    임시 러너의 러너 애플리케이션 로그 파일은 문제 해결과 진단 목적으로 외부에 전달하고 보존해야 합니다. 임시 러너와 자체 호스팅 러너의 자동 크기 조정에 대한 자세한 내용은 [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md#ephemeral-runners-for-autoscaling)를 참고하세요.

워크플로 작업 실행에 대한 자세한 로그는 `Worker_` 파일을 설명하는 다음 섹션을 참고하세요.

## 작업의 로그 파일 검토하기

자체 호스팅 러너 애플리케이션은 처리하는 각 작업에 대해 자세한 로그 파일을 만듭니다. 이러한 파일은 러너 애플리케이션을 설치한 `_diag` 디렉터리에 저장되며 파일 이름은 `Worker_`로 시작합니다.

=== "Linux"

    ## journalctl을 사용해 자체 호스팅 러너 애플리케이션 서비스 확인하기

    서비스를 사용해 애플리케이션을 실행하는 Linux 기반 자체 호스팅 러너의 경우 `journalctl`을 사용해 실시간 활동을 모니터링할 수 있습니다. 기본 systemd 기반 서비스는 `actions.runner.<org>-<repo>.<runnerName>.service`라는 이름 지정 규칙을 사용합니다. 이 이름은 80자를 초과하면 잘리므로, 서비스 이름을 찾는 권장 방법은 *.service* 파일을 확인하는 것입니다. 예를 들면 다음과 같습니다.

    ```shell
    $ cat ~/actions-runner/.service
    actions.runner.octo-org-octo-repo.runner01.service
    ```

    서비스가 다른 곳에 설치되어 이 방법이 실패하면 실행 중인 서비스 목록에서 서비스 이름을 찾을 수 있습니다. 예를 들어 대부분의 Linux 시스템에서는 `systemctl` 명령을 사용할 수 있습니다.

    ```shell
    $ systemctl --type=service | grep actions.runner
    actions.runner.octo-org-octo-repo.hostname.service loaded active running GitHub Actions Runner (octo-org-octo-repo.hostname)
    ```

    `journalctl`을 사용해 자체 호스팅 러너의 실시간 활동을 모니터링할 수 있습니다.

    ```shell
    sudo journalctl -u actions.runner.octo-org-octo-repo.runner01.service -f
    ```

    이 출력 예에서는 `runner01`이 시작되고, `testAction`이라는 작업을 받은 다음, 결과 상태를 표시하는 것을 볼 수 있습니다.

    ```shell
    Feb 11 14:57:07 runner01 runsvc.sh[962]: Starting Runner listener with startup type: service
    Feb 11 14:57:07 runner01 runsvc.sh[962]: Started listener process
    Feb 11 14:57:07 runner01 runsvc.sh[962]: Started running service
    Feb 11 14:57:16 runner01 runsvc.sh[962]: √ Connected to GitHub
    Feb 11 14:57:17 runner01 runsvc.sh[962]: 2020-02-11 14:57:17Z: Listening for Jobs
    Feb 11 16:06:54 runner01 runsvc.sh[962]: 2020-02-11 16:06:54Z: Running job: testAction
    Feb 11 16:07:10 runner01 runsvc.sh[962]: 2020-02-11 16:07:10Z: Job testAction completed with result: Succeeded
    ```

    `systemd` 구성을 보려면 `/etc/systemd/system/actions.runner.<org>-<repo>.<runnerName>.service`에서 서비스 파일을 찾을 수 있습니다.
    자체 호스팅 러너 애플리케이션 서비스를 사용자 지정하려면 이 파일을 직접 수정하지 마세요. [자체 호스팅 러너 애플리케이션을 서비스로 구성하기](configure-the-application.md#customizing-the-self-hosted-runner-service)에 설명된 안내를 따르세요.

=== "macOS"

    ## `launchd`를 사용해 자체 호스팅 러너 애플리케이션 서비스 확인하기

    애플리케이션을 서비스로 실행하는 macOS 기반 자체 호스팅 러너의 경우 `launchctl`을 사용해 실시간 활동을 모니터링할 수 있습니다. 기본 launchd 기반 서비스는 `actions.runner.<org>-<repo>.<runnerName>`이라는 이름 지정 규칙을 사용합니다. 이 이름은 80자를 초과하면 잘리므로, 서비스 이름을 찾는 권장 방법은 러너 디렉터리의 *.service* 파일을 확인하는 것입니다.

    ```shell
    % cat ~/actions-runner/.service
    /Users/exampleUsername/Library/LaunchAgents/actions.runner.octo-org-octo-repo.runner01.plist
    ```

    `svc.sh` 스크립트는 `launchctl`을 사용해 애플리케이션이 실행 중인지 확인합니다. 예를 들면 다음과 같습니다.

    ```shell
    $ ./svc.sh status
    status actions.runner.example.runner01:
    /Users/exampleUsername/Library/LaunchAgents/actions.runner.example.runner01.plist
    Started:
    379 0 actions.runner.example.runner01
    ```

    결과 출력에는 프로세스 ID와 애플리케이션의 `launchd` 서비스 이름이 포함됩니다.

    `launchd` 구성을 보려면 `/Users/exampleUsername/Library/LaunchAgents/actions.runner.<repoName>.<runnerName>.service`에서 서비스 파일을 찾을 수 있습니다.
    자체 호스팅 러너 애플리케이션 서비스를 사용자 지정하려면 이 파일을 직접 수정하지 마세요. [자체 호스팅 러너 애플리케이션을 서비스로 구성하기](configure-the-application.md#customizing-the-self-hosted-runner-service)에 설명된 안내를 따르세요.

=== "Windows"

    ## PowerShell을 사용해 자체 호스팅 러너 애플리케이션 서비스 확인하기

    애플리케이션을 서비스로 실행하는 Windows 기반 자체 호스팅 러너의 경우 PowerShell을 사용해 실시간 활동을 모니터링할 수 있습니다. 서비스는 `GitHub Actions Runner (<org>-<repo>.<runnerName>)`이라는 이름 지정 규칙을 사용합니다. 러너 디렉터리의 *.service* 파일을 확인해 서비스 이름을 찾을 수도 있습니다.

    ```powershell
    PS C:\actions-runner> Get-Content .service
    actions.runner.octo-org-octo-repo.runner01.service
    ```

    Windows *Services* 애플리케이션(`services.msc`)에서 러너의 상태를 볼 수 있습니다. PowerShell을 사용해 서비스가 실행 중인지 확인할 수도 있습니다.

    ```powershell
    PS C:\actions-runner> Get-Service "actions.runner.octo-org-octo-repo.runner01.service" | Select-Object Name, Status
    Name                                                  Status
    ----                                                  ------
    actions.runner.octo-org-octo-repo.runner01.service    Running
    ```

    PowerShell을 사용해 자체 호스팅 러너의 최근 활동을 확인할 수 있습니다. 이 출력 예에서는 애플리케이션이 시작되고, `testAction`이라는 작업을 받은 다음, 결과 상태를 표시하는 것을 볼 수 있습니다.

    ```powershell
    PS C:\actions-runner> Get-EventLog -LogName Application -Source ActionsRunnerService

       Index Time          EntryType   Source                 InstanceID Message
       ----- ----          ---------   ------                 ---------- -------
         136 Mar 17 13:45  Information ActionsRunnerService          100 2020-03-17 13:45:48Z: Job Greeting completed with result: Succeeded
         135 Mar 17 13:45  Information ActionsRunnerService          100 2020-03-17 13:45:34Z: Running job: testAction
         134 Mar 17 13:41  Information ActionsRunnerService          100 2020-03-17 13:41:54Z: Listening for Jobs
         133 Mar 17 13:41  Information ActionsRunnerService          100 û Connected to GitHub
         132 Mar 17 13:41  Information ActionsRunnerService            0 Service started successfully.
         131 Mar 17 13:41  Information ActionsRunnerService          100 Starting Actions Runner listener
         130 Mar 17 13:41  Information ActionsRunnerService          100 Starting Actions Runner Service
         129 Mar 17 13:41  Information ActionsRunnerService          100 create event log trace source for actions-runner service
    ```

## 자동 업데이트 프로세스 모니터링하기

자체 호스팅 러너가 특정 버전 기준보다 낮아지면 작업을 처리할 수 없으므로 자동 업데이트 프로세스를 정기적으로 확인하는 것이 좋습니다. 자체 호스팅 러너 애플리케이션은 자동으로 업데이트되지만, 이 프로세스에는 운영 체제나 다른 소프트웨어에 대한 업데이트가 포함되지 않으므로 이러한 업데이트는 별도로 관리해야 합니다.

`Runner_` 로그 파일에서 업데이트 활동을 볼 수 있습니다. 예를 들면 다음과 같습니다.

```shell
[Feb 12 12:37:07 INFO SelfUpdater] An update is available.
```

또한 러너 애플리케이션을 설치한 `_diag` 디렉터리에 있는 *SelfUpdate* 로그 파일에서 더 많은 정보를 찾을 수 있습니다.

=== "Linux"

    ## 자체 호스팅 러너의 컨테이너 문제 해결하기

    ### Docker가 설치되어 있는지 확인하기

    작업에 컨테이너가 필요하면 자체 호스팅 러너는 Linux 기반이어야 하며 Docker가 설치되어 있어야 합니다. 자체 호스팅 러너에 Docker가 설치되어 있고 서비스가 실행 중인지 확인하세요.

    `systemctl`을 사용해 서비스 상태를 확인할 수 있습니다.

    ```shell
    $ sudo systemctl is-active docker.service
    active
    ```

    Docker가 설치되어 있지 않으면 이에 의존하는 액션이 다음 오류와 함께 실패합니다.

    ```shell
    [2020-02-13 16:56:10Z INFO DockerCommandManager] Which: 'docker'
    [2020-02-13 16:56:10Z INFO DockerCommandManager] Not found.
    [2020-02-13 16:56:10Z ERR  StepsRunner] Caught exception from step: System.IO.FileNotFoundException: File not found: 'docker'
    ```

    ### Docker 권한 확인하기

    작업이 다음 오류와 함께 실패하는 경우가 있습니다.

    ```shell
    dial unix /var/run/docker.sock: connect: permission denied
    ```

    이 경우 자체 호스팅 러너의 서비스 계정에 Docker 서비스를 사용할 권한이 있는지 확인하세요. `systemd`에서 자체 호스팅 러너의 구성을 확인해 이 계정을 식별할 수 있습니다. 예를 들면 다음과 같습니다.

    ```shell
    $ sudo systemctl show -p User actions.runner.octo-org-octo-repo.runner01.service
    User=runner-user
    ```

### 러너에 설치된 Docker 엔진 확인하기

빌드가 다음 오류와 함께 실패하는 경우가 있습니다.

```shell
Error: Input required and not supplied: java-version
```

이 경우 자체 호스팅 러너에 어떤 Docker 엔진이 설치되어 있는지 확인하세요. 액션의 입력을 Docker 컨테이너로 전달하기 위해 러너는 이름에 대시가 포함될 수 있는 환경 변수를 사용합니다. Docker 엔진이 바이너리 실행 파일이 아니라 셸 래퍼나 링크인 경우(예: `snap`을 사용해 Linux에 설치한 Docker 엔진) 액션이 입력을 가져오지 못할 수 있습니다. 이 오류를 해결하려면 다른 Docker 엔진을 사용하도록 자체 호스팅 러너를 구성하세요.

Docker 엔진이 `snap`을 사용해 설치되었는지 확인하려면 `which` 명령을 사용합니다. 다음 예에서 Docker 엔진은 `snap`을 사용해 설치되었습니다.

```shell
$ which docker
/snap/bin/docker
```

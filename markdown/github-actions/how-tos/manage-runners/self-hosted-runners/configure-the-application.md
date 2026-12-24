<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/configure-the-application | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너 애플리케이션을 서비스로 구성하기

머신이 시작될 때 러너 애플리케이션이 자동으로 시작되도록 자체 호스팅 러너 애플리케이션을 서비스로 구성할 수 있습니다.

=== "Linux"

    !!! note "Note"

        자체 호스팅 러너 애플리케이션을 서비스로 구성하려면 먼저 GitHub에 러너를 추가해야 합니다.
        자세한 내용은 [자체 호스팅 러너 추가하기](add-runners.md)를 참고하세요.

    `systemd`를 사용하는 Linux 시스템에서는 러너를 성공적으로 추가한 후 생성되는 `svc.sh` 스크립트를 사용해 애플리케이션을 서비스로 설치하고 관리할 수 있습니다.

    러너 머신에서 자체 호스팅 러너 애플리케이션을 설치한 디렉터리에서 셸을 엽니다. 아래 명령을 사용해 자체 호스팅 러너 서비스를 설치하고 관리합니다.

=== "Windows"

    !!! note "Note"

        Windows에서 자체 호스팅 러너 애플리케이션을 서비스로 구성하는 것은 애플리케이션 구성 프로세스의 일부입니다. 이미 자체 호스팅 러너 애플리케이션을 구성했지만 서비스로 구성하도록 선택하지 않은 경우, GitHub에서 러너를 제거하고 애플리케이션을 다시 구성해야 합니다. 애플리케이션을 다시 구성할 때 애플리케이션을 서비스로 구성하는 옵션을 선택하세요.

        자세한 내용은 [자체 호스팅 러너 제거하기](remove-runners.md)와 [자체 호스팅 러너 추가하기](add-runners.md)를 참고하세요.

    Windows **Services** 애플리케이션에서 러너 서비스를 관리하거나 PowerShell을 사용해 아래 명령을 실행할 수 있습니다.

=== "macOS"

    !!! note "Note"

        자체 호스팅 러너 애플리케이션을 서비스로 구성하려면 먼저 GitHub에 러너를 추가해야 합니다.
        자세한 내용은 [자체 호스팅 러너 추가하기](add-runners.md)를 참고하세요.

    러너 머신에서 자체 호스팅 러너 애플리케이션을 설치한 디렉터리에서 셸을 엽니다. 아래 명령을 사용해 자체 호스팅 러너 서비스를 설치하고 관리합니다.

===! "Linux"

    ## 서비스 설치하기

    1. 자체 호스팅 러너 애플리케이션이 현재 실행 중이면 중지합니다.
    1. 다음 명령으로 서비스를 설치합니다.

        ```shell
        sudo ./svc.sh install
        ```

    1. 또는 이 명령에 선택적 `user` 인수를 지정해 다른 사용자로 서비스를 설치할 수 있습니다.

        ```shell
        ./svc.sh install USERNAME
        ```

=== "macOS"

    ## 서비스 설치하기

    1. 자체 호스팅 러너 애플리케이션이 현재 실행 중이면 중지합니다.
    1. 다음 명령으로 서비스를 설치합니다.

        ```shell
        ./svc.sh install
        ```

## 서비스 시작하기

다음 명령으로 서비스를 시작합니다.

=== "Linux"

    ```shell
    sudo ./svc.sh start
    ```

    !!! note "Note"

        `needrestart`가 활성화된 Debian 기반 Linux 시스템(예: Debian 또는 Ubuntu)에서는 러너 서비스를 무시하도록 구성해 워크플로 작업 중에 `needrestart`가 러너 서비스를 다시 시작하지 않게 할 수 있습니다. 다음 명령을 실행하세요.

        ```bash
        echo '$nrconf{override_rc}{qr(^actions\.runner\..+\.service$)} = 0;' | sudo tee /etc/needrestart/conf.d/actions_runner_services.conf
        ```

=== "Windows"

    ```shell
    Start-Service "actions.runner.*"
    ```

=== "macOS"

    ```shell
    ./svc.sh start
    ```

## 서비스 상태 확인하기

다음 명령으로 서비스 상태를 확인합니다.

=== "Linux"

    ```shell
    sudo ./svc.sh status
    ```

=== "Windows"

    ```shell
    Get-Service "actions.runner.*"
    ```

=== "macOS"

    ```shell
    ./svc.sh status
    ```

자체 호스팅 러너의 상태를 보는 방법에 대한 자세한 내용은 [자체 호스팅 러너 모니터링과 문제 해결](monitor-and-troubleshoot.md)을 참고하세요.

## 서비스 중지하기

다음 명령으로 서비스를 중지합니다.

=== "Linux"

    ```shell
    sudo ./svc.sh stop
    ```

=== "Windows"

    ```shell
    Stop-Service "actions.runner.*"
    ```

=== "macOS"

    ```shell
    ./svc.sh stop
    ```

## 서비스 제거하기

1. 서비스가 현재 실행 중이면 중지합니다.
1. 다음 명령으로 서비스를 제거합니다.

    === "Linux"

        ```shell
        sudo ./svc.sh uninstall
        ```

    === "Windows"

        ```shell
        Remove-Service "actions.runner.*"
        ```

    === "macOS"

        ```shell
        ./svc.sh uninstall
        ```

=== "Linux"

    ## 자체 호스팅 러너 서비스 사용자 지정하기

    위의 기본 `systemd` 서비스 구성을 사용하지 않으려면 사용자 지정 서비스를 만들거나 선호하는 서비스 메커니즘을 사용할 수 있습니다. `actions-runner/bin/actions.runner.service.template`에 있는 `serviced` 템플릿을 참조로 사용하는 것을 고려하세요. 사용자 지정 서비스를 사용하는 경우 자체 호스팅 러너 서비스는 항상 `runsvc.sh` 진입점을 사용해 호출해야 합니다.

=== "macOS"

    ## 자체 호스팅 러너 서비스 사용자 지정하기

    위의 기본 launchd 서비스 구성을 사용하지 않으려면 사용자 지정 서비스를 만들거나 선호하는 서비스 메커니즘을 사용할 수 있습니다. `actions-runner/bin/actions.runner.plist.template`에 있는 `plist` 템플릿을 참조로 사용하는 것을 고려하세요. 사용자 지정 서비스를 사용하는 경우 자체 호스팅 러너 서비스는 항상 `runsvc.sh` 진입점을 사용해 호출해야 합니다.

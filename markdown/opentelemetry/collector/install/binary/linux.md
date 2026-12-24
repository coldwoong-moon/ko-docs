<!-- 원문: https://opentelemetry.io/docs/collector/install/binary/linux/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Linux에 컬렉터 설치하기

모든 컬렉터 릴리스에는 Linux amd64/arm64/i386 시스템용 APK, DEB, RPM 패키지가 포함되어 있다. 설치 후 기본 구성은 `/etc/otelcol/config.yaml`에서 찾을 수 있다.

> 참고: 자동 서비스 구성에는 `systemd`가 필요하다.

## DEB 설치 {#deb-설치}

Debian 시스템에서 시작하려면 다음 명령을 실행한다.

=== "AMD64"

    ```sh
    sudo apt-get update
    sudo apt-get -y install wget
    wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_amd64.deb
    sudo dpkg -i otelcol_0.167.0_linux_amd64.deb
    ```

=== "ARM64"

    ```sh
    sudo apt-get update
    sudo apt-get -y install wget
    wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_arm64.deb
    sudo dpkg -i otelcol_0.167.0_linux_arm64.deb
    ```

=== "i386"

    ```sh
    sudo apt-get update
    sudo apt-get -y install wget
    wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_386.deb
    sudo dpkg -i otelcol_0.167.0_linux_386.deb
    ```


## RPM 설치 {#rpm-설치}

Red Hat 시스템에서 시작하려면 다음 명령을 실행한다.

=== "AMD64"

    ```sh
    sudo yum update
    sudo yum -y install wget systemctl
    wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_amd64.rpm
    sudo rpm -ivh otelcol_0.167.0_linux_amd64.rpm
    ```

=== "ARM64"

    ```sh
    sudo yum update
    sudo yum -y install wget systemctl
    wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_arm64.rpm
    sudo rpm -ivh otelcol_0.167.0_linux_arm64.rpm
    ```

=== "i386"

    ```sh
    sudo yum update
    sudo yum -y install wget systemctl
    wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_386.rpm
    sudo rpm -ivh otelcol_0.167.0_linux_386.rpm
    ```


## 수동 설치 {#수동-설치}

다양한 아키텍처용 Linux [릴리스][releases]가 제공된다. 바이너리 파일을 다운로드하여 머신에 수동으로 설치할 수 있다.

=== "AMD64"

    ```sh
    curl --proto '=https' --tlsv1.2 -fOL https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_amd64.tar.gz
    tar -xvf otelcol_0.167.0_linux_amd64.tar.gz
    ```

=== "ARM64"

    ```sh
    curl --proto '=https' --tlsv1.2 -fOL https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_arm64.tar.gz
    tar -xvf otelcol_0.167.0_linux_arm64.tar.gz
    ```

=== "i386"

    ```sh
    curl --proto '=https' --tlsv1.2 -fOL https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_386.tar.gz
    tar -xvf otelcol_0.167.0_linux_386.tar.gz
    ```

=== "ppc64le"

    ```sh
    curl --proto '=https' --tlsv1.2 -fOL https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v0.167.0/otelcol_0.167.0_linux_ppc64le.tar.gz
    tar -xvf otelcol_0.167.0_linux_ppc64le.tar.gz
    ```


## 자동 서비스 구성 {#자동-서비스-구성}

오픈텔레메트리 컬렉터가 `systemd` 서비스로 실행되면 기본적으로 `/etc/otelcol/config.yaml` 구성 파일로 시작한다.

이 설정을 변경하려면 `systemd` 환경 파일인 `/etc/otelcol/otelcol.conf`에서 `OTELCOL_OPTIONS` 변수를 편집하면 된다. 같은 파일에서 `otelcol` 서비스에 대한 추가 환경 변수를 정의할 수도 있다. 지원되는 옵션의 전체 목록을 보려면 다음 명령을 실행한다.

```sh
/usr/bin/otelcol --help
```

컬렉터 구성 파일(`config.yaml`)이나 환경 파일(`otelcol.conf`)을 수정한 경우 변경 사항을 적용하려면 서비스를 다시 시작해야 한다.

```sh
sudo systemctl restart otelcol
```

`otelcol` 서비스의 로그 출력을 확인하려면 다음을 실행한다.

```sh
sudo journalctl -u otelcol
```

[releases]: https://github.com/open-telemetry/opentelemetry-collector-releases/releases

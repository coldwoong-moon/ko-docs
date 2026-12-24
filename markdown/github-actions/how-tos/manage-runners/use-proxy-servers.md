<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/use-proxy-servers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 러너에서 프록시 서버 사용하기

GitHub와의 안전한 통신을 위해 격리된 환경의 러너가 프록시 서버를 사용하도록 구성할 수 있습니다.

## Linux 및 Windows 러너의 프록시 구성하기

러너가 프록시 서버를 통해 통신해야 하는 경우 환경 변수나 시스템 수준 구성을 사용해 프록시 설정을 구성할 수 있습니다.

| 변수 | 설명 | 예 |
| ------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `https_proxy` | HTTPS 트래픽의 프록시 URL입니다. 필요한 경우 기본 인증을 포함할 수 있습니다. | `http://proxy.local`<br>`http://192.168.1.1:8080`<br>`http://username:password@proxy.local` |
| `http_proxy` | HTTP 트래픽의 프록시 URL입니다. 필요한 경우 기본 인증을 포함할 수 있습니다. | `http://proxy.local`<br>`http://192.168.1.1:8080`<br>`http://username:password@proxy.local` |
| `no_proxy` | 프록시를 우회해야 하는 호스트나 IP 주소의 쉼표로 구분된 목록입니다. 일부 클라이언트는 호스트 이름이 아닌 IP로 직접 연결할 때만 IP 주소를 적용합니다. | `example.com`<br>`example.com,myserver.local:443,example.org` |

프록시 환경 변수는 러너 애플리케이션이 시작될 때 읽히므로 러너 애플리케이션을 구성하거나 시작하기 전에 환경 변수를 설정해야 합니다. 프록시 구성이 변경되면 러너 애플리케이션을 다시 시작해야 합니다.

Windows 머신에서 프록시 환경 변수 이름은 대소문자를 구분하지 않습니다. Linux와 macOS 머신에서는 모두 소문자인 환경 변수를 사용하는 것이 좋습니다. Linux나 macOS에서 `https_proxy`와 `HTTPS_PROXY`처럼 소문자와 대문자로 된 환경 변수가 모두 있으면 자체 호스팅 러너 애플리케이션은 소문자 환경 변수를 사용합니다.

자체 호스팅 러너와 GitHub 간의 연결은 HTTPS(포트 443)를 통해 이루어집니다.

!!! warning "Warning"

    자체 호스팅 러너는 `no_proxy` 환경 변수에서 IP 주소와 CIDR 범위를 사용하는 것을 지원하지 않습니다. GitHub Enterprise Server 인스턴스가 IP 주소를 사용하고 해당 주소에 대해 프록시를 우회하도록 `no_proxy`를 구성해도 러너는 여전히 연결에 실패합니다.
    IP 주소를 사용해 GitHub Enterprise Server 인스턴스에 액세스하고 연결이 프록시를 우회해야 하는 경우, 해당 IP 주소가 `no_proxy`에 나열되어 있더라도 러너는 연결에 실패합니다.

### 구성 예

!!! note "Note"

    문제를 방지하려면 사용하는 운영 체제와 셸의 동작에 관계없이 환경 변수가 대소문자를 구분하는 것으로 취급하는 것이 좋습니다.

#### Linux 및 macOS

러너의 프록시 환경 변수를 설정합니다.

```shell
export https_proxy=http://proxy.local:8080
export http_proxy=http://proxy.local:8080
export no_proxy=example.com,localhost,127.0.0.1
```

#### Windows

Windows에서는 환경 변수를 설정하거나 [netsh 명령](https://learn.microsoft.com/en-us/windows/win32/winhttp/netsh-exe-commands#set-advproxy)을 사용해 프록시 설정을 구성할 수 있습니다.
netsh 방식은 WinHTTP API를 사용하는 애플리케이션과 서비스에 적용됩니다.

프라이빗 네트워킹을 사용하는 러너에는 여전히 환경 변수 설정이 필요합니다. netsh도 구성해야 하는지는 워크플로에서 사용하는 애플리케이션에 따라 다릅니다.

```shell
netsh winhttp set advproxy setting-scope=machine settings={\"Proxy\":\"proxy.local:8080\",\"ProxyBypass\":\"168.63.129.16;169.254.169.254\",\"AutoconfigUrl\":\"\",\"AutoDetect\":false} 
```

사용자 지정 이미지를 생성하는 동안 이를 구성할 때는 `setting-scope=machine`을 사용해 재부팅 후와 VM 이미징 중에도 프록시 설정이 유지되도록 하세요.

### 프록시 설정을 영구적으로 만들기

사용자 지정 이미지를 생성하는 동안 이러한 환경 변수를 설정할 때는 재부팅이나 이미지 재빌드 후에도 구성이 유지되도록 하세요.

#### Linux 및 macOS

변수를 `/etc/environment`에 씁니다.

```shell
 echo 'http_proxy=http://proxy.local' >> /etc/environment
```

#### Windows

시스템 전체 환경 변수를 설정합니다.

```shell
[Environment]::SetEnvironmentVariable("http_proxy", "http://proxy.local", "Machine")
```

## Azure 러너의 프록시 구성하기

러너가 자체 호스팅 러너로 또는 프라이빗 네트워킹으로 배포된 GitHub 호스팅 대형 러너로 Azure에서 호스팅되는 경우, 네트워크 격리를 유지하면서 GitHub 서비스에 대한 아웃바운드 연결을 허용하도록 프록시를 구성해야 할 수 있습니다.

러너가 필요한 Azure 서비스에 액세스할 수 있도록 Azure 메타데이터 및 관리 IP를 `no_proxy` 목록에 추가해야 합니다. 이러한 엔드포인트를 통해 Azure VM은 올바르게 작동하는 데 필요한 구성 및 ID 정보를 가져올 수 있습니다.

두 Azure IP는 다음과 같습니다.

- 168.63.129.16([Azure IP 주소 168.63.129.16 개요](https://learn.microsoft.com/en-us/azure/virtual-network/what-is-ip-address-168-63-129-16?tabs=linux) 참고)
- 169.254.169.254([Azure Instance Metadata Service](https://learn.microsoft.com/en-us/azure/virtual-machines/instance-metadata-service?tabs=linux) 참고)

## .env 파일을 사용해 프록시 구성 설정하기

!!! note "Note"

    GitHub 호스팅 러너에서는 `.env` 파일을 사용해 프록시 구성을 설정할 수 없습니다.

자체 호스팅 러너에서는 자체 호스팅 러너 애플리케이션 디렉터리(러너 소프트웨어를 다운로드하고 압축을 푼 디렉터리)의 `.env` 파일에 변수를 추가해 프록시 설정을 구성할 수 있습니다. 이 방식은 러너가 시스템 계정에서 서비스로 실행되도록 구성된 경우에 유용합니다. 러너가 시작되면 프록시 구성을 위해 `.env`에 설정된 변수를 읽습니다.

### `.env` 프록시 구성 예

```shell
https_proxy=http://proxy.local:8080
no_proxy=example.com,myserver.local:443
```

## Docker 컨테이너의 프록시 구성 설정하기

워크플로에서 Docker 컨테이너 액션이나 서비스 컨테이너를 사용하는 경우, 위의 환경 변수를 설정하는 것 외에 프록시 서버를 사용하도록 Docker도 구성해야 할 수 있습니다.

필요한 Docker 구성에 대한 자세한 내용은 Docker 문서의 [Configure Docker to use a proxy server](https://docs.docker.com/network/proxy/)를 참고하세요.

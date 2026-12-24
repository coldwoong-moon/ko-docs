<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/settings-management/configure-json-file/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# JSON 파일로 Settings Management 구성하기

**구독:** Business<br>
**대상:** 관리자

Settings Management를 사용하면 `admin-settings.json` 파일로 조직 전체의 Docker Desktop 설정을 구성하고 강제할 수 있습니다. 이를 통해 Docker Desktop 환경을 표준화하고 모든 사용자에게 일관된 구성을 보장합니다.

## 사전 요구 사항

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- 조직의 [로그인 강제](../../enforce-sign-in/index.md)
- Docker Business 구독

Docker Desktop은 사용자가 Docker Business 구독이 있는 계정으로 로그인한 경우에만 `admin-settings.json` 파일을 적용합니다. 설정이 확실히 적용되도록, 이 파일이 있으면 로그인이 필요합니다.

사용자가 Business 계정으로 로그인할 때까지 Docker Desktop은 로그인하라는 메시지를 표시하고 설정을 적용하지 않습니다. 특정 조직으로 로그인하도록 요구하려면 [로그인 강제](../../enforce-sign-in/index.md) 방법을 사용하세요.

## 1단계: 설정 파일 만들기

`admin-settings.json` 파일은 두 가지 방법으로 만들 수 있습니다.

- `--admin-settings` 설치 프로그램 플래그를 사용하여 파일을 자동으로 생성합니다.

    - [Mac](../../../setup/install/mac-install.md#install-from-the-command-line) 설치 가이드
    - [Windows](../../../setup/install/windows-install.md#install-from-the-command-line) 설치 가이드

- 직접 만들어(BOM 없는 UTF-8) 다음 위치에 배치합니다.

    - Mac: `/Library/Application Support/com.docker.docker/admin-settings.json`
    - Windows: `C:\ProgramData\DockerDesktop\admin-settings.json`
    - Linux: `/usr/share/docker-desktop/admin-settings.json`

!!! important "Important"

    무단 변경을 방지하려면 보호된 디렉터리에 파일을 배치하세요. 조직 전체에 대규모로 파일을 배포하려면 Jamf와 같은 모바일 디바이스 관리(MDM) 도구를 사용하세요.

## 2단계: 설정 구성하기

!!! tip "Tip"

    사용 가능한 설정, 지원되는 플랫폼, 함께 사용할 수 있는 구성 방법의 전체 목록은 [설정 레퍼런스](settings-reference.md)를 참고하세요.

`admin-settings.json` 파일은 구조화된 키를 사용하여 구성 가능한 설정과 값의 강제 여부를 정의합니다.

각 설정은 사용자 권한을 제어하는 `locked` 필드를 지원합니다.

- `locked`가 `true`로 설정되면 사용자는 Docker Desktop, CLI 또는 구성 파일에서 해당 값을 변경할 수 없습니다.
- `locked`가 `false`로 설정되면 값은 기본 제안처럼 작동하며 사용자가 여전히 업데이트할 수 있습니다.

기존 설치에서 사용자가 이미 `settings-store.json`, `settings.json` 또는 `daemon.json`에서 해당 값을 사용자 지정한 경우, `locked`가 `false`로 설정된 설정은 무시됩니다.

### 그룹화된 설정

Docker Desktop은 일부 설정을 하나로 묶어 단일 토글로 전체 섹션을 제어합니다. 여기에는 다음이 포함됩니다.

- Enhanced Container Isolation(ECI): 전체 기능을 활성화/비활성화하는 기본 토글(`enhancedContainerIsolation`)을 사용하며, 특정 구성을 위한 하위 설정이 있습니다.
- Kubernetes: 기본 토글(`kubernetes.enabled`)을 사용하며, 클러스터 구성을 위한 하위 설정이 있습니다.
- Docker Scout: `scout` 객체 아래에 설정을 그룹화합니다.

그룹화된 설정을 구성할 때는 다음과 같이 합니다.

1. 기본 토글을 설정하여 기능을 활성화합니다.
1. 해당 그룹의 하위 설정을 구성합니다.
1. 기본 토글을 잠그면 사용자는 해당 그룹의 어떤 설정도 수정할 수 없습니다.

`enhancedContainerIsolation`의 예:

```json
"enhancedContainerIsolation": {
  "locked": true,  // This locks the entire ECI section
  "value": true,   // This enables ECI
  "dockerSocketMount": {  // These are sub-settings
    "imageList": {
      "images": ["docker.io/testcontainers/ryuk:*"]
    }
  }
}
```

### `admin-settings.json` 파일 예시

다음 샘플은 일반적인 엔터프라이즈 설정이 구성된 `admin-settings.json` 파일입니다. 이 예시를 [`admin-settings.json` 구성](#admin-settingsjson-configurations)과 함께 템플릿으로 사용할 수 있습니다.

```json
{
  "configurationFileVersion": 2,
  "exposeDockerAPIOnTCP2375": {
    "locked": true,
    "value": false
  },
  "proxy": {
    "locked": true,
    "mode": "system",
    "http": "",
    "https": "",
    "exclude": [],
    "windowsDockerdPort": 65000,
    "enableKerberosNtlm": false,
    "pac": "",
    "embeddedPac": ""
  },
  "containersProxy": {
    "locked": true,
    "mode": "manual",
    "http": "",
    "https": "",
    "exclude": [],
    "pac": "",
    "embeddedPac": "",
    "transparentPorts": ""
  },
  "enhancedContainerIsolation": {
    "locked": true,
    "value": true,
    "dockerSocketMount": {
      "imageList": {
        "images": [
          "docker.io/localstack/localstack:*",
          "docker.io/testcontainers/ryuk:*"
        ]
      },
      "commandList": {
        "type": "deny",
        "commands": ["push"]
      }
    }
  },
  "linuxVM": {
    "wslEngineEnabled": {
      "locked": false,
      "value": false
    },
    "dockerDaemonOptions": {
      "locked": false,
      "value": "{\"debug\": false}"
    },
    "vpnkitCIDR": {
      "locked": false,
      "value": "192.168.65.0/24"
    }
  },
  "kubernetes": {
    "locked": false,
    "enabled": false,
    "showSystemContainers": false,
    "imagesRepository": ""
  },
  "windowsContainers": {
    "dockerDaemonOptions": {
      "locked": false,
      "value": "{\"debug\": false}"
    }
  },
  "disableUpdate": {
    "locked": false,
    "value": false
  },
  "analyticsEnabled": {
    "locked": false,
    "value": true
  },
  "extensionsEnabled": {
    "locked": true,
    "value": false
  },
  "scout": {
    "locked": false,
    "sbomIndexing": true,
    "useBackgroundIndexing": true
  },
  "allowBetaFeatures": {
    "locked": false,
    "value": false
  },
  "blockDockerLoad": {
    "locked": false,
    "value": true
  },
  "filesharingAllowedDirectories": [
    {
      "path": "$HOME",
      "sharedByDefault": true
    },
    {
      "path": "$TMP",
      "sharedByDefault": false
    }
  ],
  "useVirtualizationFrameworkVirtioFS": {
    "locked": true,
    "value": true
  },
  "useVirtualizationFrameworkRosetta": {
    "locked": true,
    "value": true
  },
  "useGrpcfuse": {
    "locked": true,
    "value": true
  },
  "displayedOnboarding": {
    "locked": true,
    "value": true
  },
  "desktopTerminalEnabled": {
    "locked": false,
    "value": false
  },
  "enableInference": {
    "locked": false,
    "value": true
  },
  "enableInferenceTCP": {
    "locked": false,
    "value": true
  },
  "enableInferenceTCPPort": {
    "locked": true,
    "value": 12434
  },
  "enableInferenceCORS": {
    "locked": true,
    "value": ""
  },
  "enableInferenceGPUVariant": {
    "locked": true,
    "value": true
  },
  "portBindingBehavior": {
    "locked": true,
    "value": "default-port-binding"
  }
}
```

## 3단계: 설정 적용하기

설정은 Docker Desktop을 다시 시작하고 사용자가 로그인한 후에 적용됩니다.

신규 설치의 경우:

1. Docker Desktop을 실행합니다.
1. Docker 계정으로 로그인합니다.

기존 설치의 경우:

1. Docker Desktop을 완전히 종료합니다.
1. Docker Desktop을 다시 실행합니다.

!!! important "Important"

    Docker Desktop을 완전히 종료하고 다시 열어야 합니다. 메뉴에서 다시 시작하는 것만으로는 충분하지 않습니다.

## `admin-settings.json` 구성

다음 표에서는 `admin-settings.json` 파일에서 사용할 수 있는 모든 설정을 설명합니다.

!!! note "Note"

    일부 설정은 플랫폼별로 다르거나 최소 Docker Desktop 버전이 필요합니다. 요구 사항은 버전 열을 확인하세요.

### 일반 설정

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `configurationFileVersion` | | 구성 파일 형식의 버전을 지정합니다. | |
| `analyticsEnabled` | | `value`를 false로 설정하면 Docker Desktop이 Docker에 사용 통계를 전송하지 않습니다. | |
| `disableUpdate` | | `value`를 true로 설정하면 Docker Desktop 업데이트 확인과 알림이 비활성화됩니다. | |
| `blockDockerLoad` | | `value`를 `true`로 설정하면 사용자는 더 이상 [`docker load`](../../../../reference/cli/docker/image/load.md)를 실행할 수 없으며, 실행하려고 하면 오류가 표시됩니다. | |
| `displayedOnboarding` | | `value`를 `true`로 설정하면 새 사용자에게 온보딩 설문이 표시되지 않습니다. `value`를 `false`로 설정하면 아무 효과가 없습니다. | |
| `desktopTerminalEnabled` | | `value`를 `false`로 설정하면 개발자가 Docker 터미널을 사용하여 호스트 머신과 상호 작용하거나 Docker Desktop에서 직접 명령을 실행할 수 없습니다. | |
| `exposeDockerAPIOnTCP2375` | Windows 전용 | 지정된 포트에 Docker API를 노출합니다. `value`를 true로 설정하면 Docker API가 포트 2375에 노출됩니다. 참고: 인증되지 않은 연결이므로 적절한 방화벽 규칙으로 보호되는 경우에만 활성화해야 합니다. | |
| `silentModulesUpdate` | | `value`를 `true`로 설정하면 Docker Desktop이 다시 시작할 필요가 없는 구성 요소를 자동으로 업데이트합니다. 예를 들면 Docker CLI나 Docker Scout 구성 요소가 있습니다. | |

### 확장

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `extensionsEnabled` | | `value`를 false로 설정하면 Docker Extensions가 비활성화됩니다. | |
| `onlyMarketplaceExtensions` | | `value`를 true로 설정하면 개발자가 명령줄을 통해 다른 확장을 설치하지 못하도록 차단됩니다. | |
| `extensionsPrivateMarketplace` | | `value`를 true로 설정하면 비공개 마켓플레이스가 활성화되어, Docker Desktop이 공개 Docker 마켓플레이스 대신 관리자가 정의하고 제어하는 콘텐츠에 연결됩니다. | |
| `extensionsPrivateMarketplaceAdminContactURL` | | 개발자가 비공개 마켓플레이스에 새 확장을 요청할 수 있는 연락처 링크를 정의합니다. | |

### 파일 공유 및 에뮬레이션

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `filesharingAllowedDirectories` | | 개발자가 파일 공유를 추가할 수 있는 경로를 지정합니다. `path` 변수로 `$HOME`, `$TMP` 또는 `$TEMP`도 사용할 수 있습니다. 경로를 추가하면 하위 디렉터리도 허용됩니다. `sharedByDefault`를 `true`로 설정하면 공장 초기화 시 또는 Docker Desktop을 처음 시작할 때 해당 경로가 추가됩니다. | |
| `useVirtualizationFrameworkVirtioFS` | macOS 전용 | `value`를 `true`로 설정하면 VirtioFS가 파일 공유 메커니즘으로 설정됩니다. 참고: `useVirtualizationFrameworkVirtioFS`와 `useGrpcfuse`의 `value`가 모두 `true`로 설정되면 VirtioFS가 우선합니다. 둘 다 `false`로 설정되면 하나 이상의 파일 공유 메커니즘이 활성화되어야 하므로 Docker Desktop이 오류와 함께 시작되지 않습니다. | |
| `useGrpcfuse` | macOS 전용 | `value`를 `true`로 설정하면 gRPC Fuse가 파일 공유 메커니즘으로 설정됩니다. | |
| `useVirtualizationFrameworkRosetta` | macOS 전용 | `value`를 `true`로 설정하면 Docker Desktop이 Rosetta를 켜서 Apple Silicon에서 x86_64/amd64 바이너리 에뮬레이션을 가속합니다. 참고: 이 설정은 `Use Virtualization framework`도 자동으로 활성화합니다. | |

### Docker Scout

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `scout` | | `useBackgroundIndexing`을 `false`로 설정하면 이미지 저장소(image store)에 로드된 이미지의 자동 인덱싱이 비활성화됩니다. `sbomIndexing`을 `false`로 설정하면 사용자가 Docker Desktop에서 이미지를 검사하거나 `docker scout` CLI 명령을 사용하여 이미지를 인덱싱할 수 없습니다. | |

### 프록시 설정

Docker Desktop에는 적용 범위가 서로 다른 두 가지 프록시 설정이 있습니다.

- `proxy`(앱 프록시): Desktop 애플리케이션, Docker CLI, 확장 등 Docker Desktop의 호스트 수준 트래픽을 제어합니다. `containersProxy`가 명시적으로 구성되지 않은 경우 데몬의 대체 프록시 역할도 합니다. `containersProxy`가 설정되면 `proxy`는 데몬이나 컨테이너 트래픽에 아무런 역할을 하지 않습니다.
- [`containersProxy`](#container-proxy): 항상 `docker image pull`을 제어합니다. 모든 `docker image pull` 및 Compose 풀 작업은 PAC 파일 규칙을 포함하여 `containersProxy`를 거칩니다. `transparentPorts`가 구성된 경우 실행 중인 컨테이너의 아웃바운드 트래픽도 제어합니다.

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `proxy` | | `mode`가 `manual` 대신 `system`으로 설정되면 Docker Desktop은 시스템에서 프록시 값을 가져오고 `http`, `https`, `exclude`에 설정된 값을 무시합니다. 프록시 서버를 수동으로 구성하려면 `mode`를 `manual`로 변경하세요. 사용자 지정 프록시 포트를 사용하는 경우 `http` 또는 `https` 속성에 지정하세요(예: `"https": "http://myotherproxy.com:4321"`). `exclude` 속성은 프록시를 우회할 호스트와 도메인을 쉼표로 구분한 목록으로 지정합니다. | |
| `windowsDockerdPort` | Windows 전용 | Windows Docker 데몬이 연결할 수 있도록 Docker Desktop의 내부 프록시를 이 포트에 로컬로 노출합니다. 0으로 설정하면 임의의 사용 가능한 포트가 선택됩니다. 값이 0보다 크면 해당 값을 그대로 포트로 사용합니다. 기본값은 -1이며 이 옵션을 비활성화합니다. | |
| `enableKerberosNtlm` | | `true`로 설정하면 Kerberos 및 NTLM 인증이 활성화됩니다. 기본값은 `false`입니다. 자세한 내용은 설정 문서를 참고하세요. | |
| `pac` | | PAC 파일 URL을 지정합니다. 예: `"pac": "http://proxy/proxy.pac"`. | |
| `embeddedPac` | | 내장 PAC(프록시 자동 구성) 스크립트를 지정합니다. 예: `"embeddedPac": "function FindProxyForURL(url, host) { return \"DIRECT\"; }"`. 이 설정은 HTTP, HTTPS, 프록시 우회, PAC 서버 URL보다 우선합니다. | |

!!! note "Note"

    프록시 구성은 다음 두 곳에서 구성해야 하므로 특별한 경우입니다.

    1. 조직의 Docker Home
    2. Docker Desktop이 설치된 사용자의 시스템

    사용자의 머신에서는 `admin-settings.json` 파일을 사용하거나 Docker Desktop을 설치할 때 설치 프로그램 플래그를 사용하여 프록시를 구성합니다. 자세한 지침은 [설치 가이드](../../../setup/install/windows-install.md#proxy-configuration)를 참고하세요.

    Docker Desktop이 사용자 로그인을 완료하고 Docker Home에서 조직 설정을 가져오려면 먼저 어떤 프록시 서버를 사용할지 알아야 하므로 이 추가 구성이 필요합니다.

### 컨테이너 프록시

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `containersProxy` | | `docker image pull`(항상 강제)과 실행 중인 컨테이너의 아웃바운드 트래픽(`transparentPorts`가 설정된 경우 강제)에 대한 프록시를 구성합니다. 자세한 내용은 [에어갭 컨테이너](../air-gapped-containers.md)를 참고하세요. | |

`containersProxy` 설정은 다음과 같은 중첩 속성을 받습니다.

| 속성          | 설명 |
| :---------------- | :-----------|
| `locked`          | `true`로 설정하면 사용자가 이 설정을 수정할 수 없습니다. |
| `mode`            | 프록시 모드: `manual` 또는 `system`. |
| `http`            | HTTP 프록시 URL. 예: `"http": "http://proxy.example.com:8080"`. |
| `https`           | HTTPS 프록시 URL. 예: `"https": "https://proxy.example.com:8443"`. |
| `exclude`         | 프록시를 우회할 주소 목록. 예: `"exclude": ["localhost", "127.0.0.1"]`. |
| `pac`             | PAC 파일 URL을 지정합니다. 예: `"pac": "http://containerproxy/proxy.pac"`. |
| `embeddedPac`     | 내장 PAC(프록시 자동 구성) 스크립트를 지정합니다. 예: `"embeddedPac": "function FindProxyForURL(url, host) { return \"PROXY 192.168.92.1:2003\"; }"`. 이 설정은 HTTP, HTTPS, 프록시 우회, PAC 서버 URL보다 우선합니다. |
| `transparentPorts` | 투명 프록시를 사용할 포트를 지정합니다. |

구성 예시:

```json
"containersProxy": {
  "locked": true,
  "mode": "manual",
  "http": "",
  "https": "",
  "exclude": [],
  "pac": "",
  "embeddedPac": "",
  "transparentPorts": ""
}
```

### Linux VM 설정

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `linuxVM` | | Linux VM 옵션과 관련된 매개변수와 설정입니다. 편의를 위해 여기에 함께 묶었습니다. | |
| &nbsp; &nbsp; &nbsp; &nbsp;`wslEngineEnabled` | Windows 전용 | `value`를 true로 설정하면 Docker Desktop이 WSL 2 기반 엔진을 사용합니다. 설치 시 `--backend=<backend name>` 플래그로 설정한 내용을 재정의합니다. | |
| &nbsp; &nbsp; &nbsp; &nbsp;`dockerDaemonOptions` | | `value`의 JSON 문자열로 Docker Engine 구성 파일의 옵션을 재정의합니다. [Docker Engine 레퍼런스](../../../../reference/cli/dockerd.md#daemon-configuration-file)를 참고하세요. 보안 강화를 위해 Enhanced Container Isolation이 활성화되면 일부 구성 어트리뷰트가 재정의될 수 있습니다. | |
| &nbsp; &nbsp; &nbsp; &nbsp;`vpnkitCIDR` | | `*.docker.internal`에 대한 vpnkit DHCP/DNS에 사용되는 네트워크 범위를 재정의합니다. | |

### Windows 컨테이너

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `windowsContainers` | | `windowsContainers` 옵션과 관련된 매개변수와 설정입니다. 편의를 위해 여기에 함께 묶었습니다. | |
| &nbsp; &nbsp; &nbsp; &nbsp;`dockerDaemonOptions` | | Linux 데몬 구성 파일의 옵션을 재정의합니다. [Docker Engine 레퍼런스](../../../../reference/cli/dockerd.md#daemon-configuration-file)를 참고하세요. | |

!!! note "Note"

    이 설정은 Docker Home을 통해 구성할 수 없습니다.

### Kubernetes 설정

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `kubernetes` | | `enabled`를 true로 설정하면 Docker Desktop이 시작될 때 Kubernetes 단일 노드 클러스터가 시작됩니다. `showSystemContainers`를 true로 설정하면 Docker Desktop Dashboard와 `docker ps` 실행 결과에 Kubernetes 컨테이너가 표시됩니다. [imagesRepository](../../../use-desktop/kubernetes.md#configuring-a-custom-image-registry-for-kubernetes-control-plane-images) 설정을 사용하면 Docker Desktop이 컨트롤 플레인 Kubernetes 이미지를 풀할 저장소를 지정할 수 있습니다. | |

!!! note "Note"

    Enhanced Container Isolation(ECI)과 함께 `imagesRepository`를 사용하는 경우 다음 이미지를 [ECI Docker 소켓 마운트 이미지 목록](#enhanced-container-isolation)에 추가하세요.

    `[imagesRepository]/desktop-cloud-provider-kind:`
    `[imagesRepository]/desktop-containerd-registry-mirror:`

    이 컨테이너들은 Docker 소켓을 마운트하므로 ECI 이미지 목록에 추가해야 합니다. 그렇지 않으면 ECI가 마운트를 차단하여 Kubernetes가 시작되지 않습니다.

### 네트워킹 설정

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `defaultNetworkingMode` | Windows 및 Mac 전용 | 새 Docker 네트워크의 기본 IP 프로토콜을 정의합니다. `dual-stack`(IPv4 + IPv6, 기본값), `ipv4only` 또는 `ipv6only`를 사용할 수 있습니다. | |
| `dnsInhibition` | Windows 및 Mac 전용 | 컨테이너에 반환되는 DNS 레코드의 필터링을 제어합니다. 옵션: `auto`(권장), `ipv4`, `ipv6`, `none` | |
| `portBindingBehavior` | Linux 기반 컨테이너 전용 | 포트 바인딩 제한과 기본 동작을 정의하여, 사용자가 컨테이너에서 포트를 노출하는 방식을 관리자가 제어할 수 있게 합니다. 옵션: `default-port-binding`, `default-local-port-binding`, `local-only-port-binding` | Docker Desktop 4.52 이상 버전 |

자세한 내용은 [네트워킹](../../../features/networking/index.md#networking-mode-and-dns-behaviour-for-mac-and-windows)을 참고하세요.

### AI 설정

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `enableInference` | | `enableInference`를 `true`로 설정하면 [Docker Model Runner](../../../../ai/model-runner/index.md)가 활성화됩니다. | |
| `enableInferenceTCP` | | 호스트 측 TCP 지원을 활성화합니다. 이 설정을 사용하려면 먼저 Docker Model Runner 설정을 활성화해야 합니다. | |
| `enableInferenceTCPPort` | | 노출할 TCP 포트를 지정합니다. 이 설정을 사용하려면 먼저 Docker Model Runner 설정과 호스트 측 TCP 지원 활성화 설정을 활성화해야 합니다. | |
| `enableInferenceCORS` | | 허용되는 CORS 출처를 지정합니다. 모두 거부하려면 빈 문자열, 모두 허용하려면 `*`, 또는 쉼표로 구분한 값 목록을 사용합니다. 이 설정을 사용하려면 먼저 Docker Model Runner 설정과 호스트 측 TCP 지원 활성화 설정을 활성화해야 합니다. | |
| `enableInferenceGPUVariant` | Windows 전용 | `enableInferenceGPUVariant`를 `true`로 설정하면 GPU 기반 추론이 활성화됩니다. 이에 필요한 추가 구성 요소는 Docker Desktop에 기본으로 포함되어 있지 않으므로 `~/.docker/bin/inference`에 다운로드됩니다. | |

### 베타 기능

!!! important "Important"

    Docker Desktop 4.41 이하 버전에서는 이러한 설정 중 일부가 **Features in development** 페이지의 **Experimental features** 탭에 있었습니다.

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `allowBetaFeatures` | | `value`를 `true`로 설정하면 베타 기능이 활성화됩니다. | |
| `enableDockerAI` | | [Gordon](../../../../ai/gordon/index.md)의 활성화 여부를 제어합니다. `true`/`false` 또는 Business 등급 옵션(`"Disabled"`, `"Enabled"`, `"Always Enabled"`)을 받습니다. | |
| `enableDockerMCPToolkit` | | `allowBetaFeatures`가 true인 경우 `enableDockerMCPToolkit`을 `true`로 설정하면 [MCP Toolkit 기능](../../../features/mcp-catalog-and-toolkit/toolkit.md)이 기본적으로 활성화됩니다. 이 설정은 `allowBetaFeatures` 설정과 독립적으로 제어할 수 있습니다. | |
| `allowExperimentalFeatures` | | `value`를 `true`로 설정하면 실험적 기능이 활성화됩니다. | |

### Enhanced Container Isolation

| 매개변수 | OS | 설명 | 버전 |
| :--- | --- | :--- | --- |
| `enhancedContainerIsolation` | | `value`를 true로 설정하면 Docker Desktop은 Linux 사용자 네임스페이스를 통해 모든 컨테이너를 권한 없이 실행하고, 컨테이너가 Docker Desktop VM 내부의 민감한 구성을 수정하지 못하게 하며, 기타 고급 기술을 사용하여 컨테이너를 격리합니다. 자세한 내용은 [Enhanced Container Isolation](../enhanced-container-isolation/index.md)을 참고하세요. | |
| &nbsp; &nbsp; &nbsp; &nbsp;`dockerSocketMount` | | 기본적으로 Enhanced Container Isolation은 Docker Engine 소켓을 컨테이너에 바인드 마운트하는 것을 차단합니다(예: `docker run -v /var/run/docker.sock:/var/run/docker.sock ...`). 이 설정을 사용하면 통제된 방식으로 이를 완화할 수 있습니다. 자세한 내용은 [ECI 구성](../enhanced-container-isolation/config.md)을 참고하세요. | |
| &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; `imageList` | | Docker Engine 소켓을 바인드 마운트할 수 있는 컨테이너 이미지를 나타냅니다. | |
| &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; `commandList` | | 컨테이너가 바인드 마운트된 Docker Engine 소켓을 통해 실행할 수 있는 명령을 제한합니다. | |

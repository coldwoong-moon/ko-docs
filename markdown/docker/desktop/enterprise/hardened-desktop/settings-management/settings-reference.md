<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/settings-management/settings-reference/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설정 레퍼런스

이 레퍼런스에서는 관리자가 [Settings Management](index.md)를 사용하여 구성할 수 있는 Docker Desktop 설정을 설명합니다. 이 페이지에서 사용 가능한 설정, 허용되는 값, 플랫폼 호환성, 적용되는 구성 방법을 확인하세요.

!!! note "Note"

    이 페이지는 조직에 Docker Desktop을 배포하는 관리자를 위한 구성 가능한 설정만 다룹니다. 사용자에게 표시되는 Docker Desktop 설정의 전체 목록은 [설정 변경하기](../../../settings-and-maintenance/settings.md)를 참고하세요.

## 일반

### 사용 통계 전송

Docker Desktop이 로컬 사용 통계와 충돌 보고서를 수집하여 Docker에 전송할지를 제어합니다. 로그인 타임스탬프, 풀, 빌드처럼 Docker Hub나 다른 백엔드 서비스를 통해 수집되는 서버 측 텔레메트리에는 영향을 주지 않습니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `analyticsEnabled` |
| Docker Home | **Send usage statistics** |

!!! note "Note"

    Insights Dashboard를 사용하는 조직에서 개발자 활동을 완전히 파악하려면 이 설정을 활성화해야 할 수 있습니다. 사용자가 수집을 거부했고 설정이 잠겨 있지 않으면 해당 사용자의 활동이 분석 보기에서 제외될 수 있습니다.

### 업데이트 자동 확인

Docker Desktop이 사용 가능한 업데이트를 확인하고 사용자에게 알릴지를 제어합니다. `true`로 설정하면 업데이트 확인과 알림이 비활성화됩니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `disableUpdate` |
| Docker Home | **Disable update** |

!!! note "Note"

    보안이 강화된 환경에서는 이 설정을 활성화하고 잠그세요. 이렇게 하면 내부에서 검증된 버전만 설치되도록 보장합니다.

### 구성 요소 자동 업데이트

Docker Compose, Docker Scout, Docker CLI처럼 다시 시작할 필요가 없는 구성 요소를 Docker Desktop이 자동으로 업데이트하도록 허용합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `silentModulesUpdate` |
| Docker Home | **Automatically update components** |

### Gordon 활성화

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값(개인) | `true`, `false` |
| 허용되는 값(Business 등급) | `"Disabled"`, `"Enabled"`, `"Always Enabled"` |
| JSON 키 | `enableDockerAI` |
| Docker Home | **Enable Gordon** |

!!! important "Important"

    Docker Business 조직의 경우 Docker Desktop과 CLI의 Gordon은 기본적으로 비활성화되어 있습니다. 이 설정을 활성화하기 전에 Docker 지원팀에 문의하여 조직의 Gordon을 활성화하세요. 활성화된 후에는 Docker Home에서 **Enable Gordon**을 **Enabled** 또는 **Always enabled**로 설정하세요. **User-defined**로 두거나 Settings Management 정책이 없으면 Gordon이 활성화되지 않습니다. [Gordon 사전 요구 사항](../../../../ai/gordon/index.md#prerequisites)을 참고하세요.

### `docker load` 차단

사용자가 `docker load` 명령으로 로컬 Docker 이미지를 로드하지 못하게 하여, 모든 이미지가 레지스트리에서 오도록 요구함으로써 이미지 출처를 강제합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `blockDockerLoad` |
| Docker Home | **Block Docker Load** |

!!! note "Note"

    보안이 강화된 환경에서는 이 설정을 활성화하고 잠그세요. 이렇게 하면 모든 이미지를 스캔이 완료된 안전한 레지스트리에서만 가져오게 됩니다.

### 온보딩 설문 숨기기

새 사용자에게 온보딩 설문이 표시되지 않게 합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `displayedOnboarding` |
| Docker Home | **Hide onboarding survey** |

### Docker 터미널 활성화

호스트 시스템과 상호 작용하는 내장 터미널에 대한 접근을 허용하거나 제한합니다. `false`로 설정하면 사용자가 Docker 터미널을 사용하여 호스트 머신과 상호 작용하거나 Docker Desktop에서 직접 명령을 실행할 수 없습니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| Docker Desktop GUI | **General** 탭 |
| JSON 키 | `desktopTerminalEnabled` |
| Docker Home | 사용할 수 없음 |

### TCP 2375에 Docker API 노출(Windows 전용)

포트 2375의 인증되지 않은 TCP 소켓을 통해 Docker API를 노출합니다. 격리되고 보호된 환경에서만 권장합니다. TCP API 접근이 필요한 레거시 통합을 지원합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `exposeDockerAPIOnTCP2375` |
| Docker Home | **Expose Docker API** |

!!! note "Note"

    보안이 강화된 환경에서는 이 설정을 비활성화하고 잠그세요. 이렇게 하면 안전한 내부 소켓을 통해서만 Docker API에 접근할 수 있습니다.

## 확장

### Docker 확장 활성화

사용자가 Docker Extensions를 설치하고 실행할 수 있는지를 제어합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `extensionsEnabled` |
| Docker Home | **Allow Extensions** |

!!! note "Note"

    보안이 강화된 환경에서는 이 설정을 비활성화하고 잠그세요. 이렇게 하면 서드파티 플러그인이나 검증되지 않은 플러그인의 설치를 방지합니다.

### Docker Marketplace를 통해 배포되는 확장만 허용

서드파티 확장이나 로컬에서 개발한 확장의 설치를 방지합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `onlyMarketplaceExtensions` |
| Docker Home | **Only marketplace extensions** |

### 비공개 마켓플레이스 활성화

Docker Desktop이 공개 Docker Marketplace 대신 관리자가 정의하고 제어하는 콘텐츠에 연결되도록 합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `extensionsPrivateMarketplace` |
| Docker Home | **Extensions private marketplace** |

## AI

### Docker Model Runner 활성화

컨테이너에서 AI 모델을 실행하는 Docker Model Runner 기능을 활성화합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `enableInference` |
| Docker Home | **Enable Docker Model Runner** |

#### 호스트 측 TCP 지원 활성화

Docker Model Runner 서비스에 대한 TCP 연결을 활성화하여 외부 애플리케이션이 TCP를 통해 Model Runner에 연결할 수 있게 합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `enableInferenceTCP` |
| Docker Home | **Host-side TCP support** |
| 요구 사항 | Docker Model Runner 활성화 |

##### 포트

Model Runner TCP 연결에 사용할 포트를 지정합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `12434` |
| 허용되는 값 | 정수 |
| 형식 | 정수 |
| JSON 키 | `enableInferenceTCPPort` |
| Docker Home | **Host-side TCP port** |
| 요구 사항 | Docker Model Runner 및 호스트 측 TCP 지원 활성화 |

##### CORS 허용 출처

Model Runner 웹 통합을 위한 교차 출처 리소스 공유를 제어합니다.

| 속성 | 값 |
|---|---|
| 기본값 | 빈 문자열 |
| 허용되는 값 | 빈 문자열(모두 거부), `*`(모두 허용) 또는 쉼표로 구분한 출처 목록 |
| 형식 | 문자열 |
| JSON 키 | `enableInferenceCORS` |
| Docker Home | **CORS Allowed Origins** |
| 요구 사항 | Docker Model Runner 및 호스트 측 TCP 지원 활성화 |

### GPU 기반 추론 활성화(Windows 전용)

GPU 기반 추론을 활성화합니다. 추가 구성 요소가 `~/.docker/bin/inference`에 다운로드됩니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `enableInferenceGPUVariant` |
| Docker Home | **Enable GPU-backed inference** |

## 파일 공유 및 에뮬레이션

### 파일 공유 디렉터리

개발 워크플로를 위해 컨테이너가 접근할 수 있는 호스트 디렉터리를 정의합니다.

| 속성 | 값 |
|---|---|
| 기본값 | OS에 따라 다름 |
| 허용되는 값 | 파일 경로 목록 |
| 형식 | 문자열 배열 |
| JSON 키 | `filesharingAllowedDirectories` |
| Docker Home | 예, **Allowed file sharing directories** |

### VirtioFS(Mac 전용)

호스트와 컨테이너 간의 빠른 네이티브 파일 공유를 위해 VirtioFS를 사용합니다. VirtioFS와 gRPC FUSE가 모두 `true`로 설정되면 VirtioFS가 우선합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `useVirtualizationFrameworkVirtioFS` |
| Docker Home | **Use VirtioFS for file sharing** 탭 |

### gRPC FUSE(Mac 전용)

macOS 파일 공유에 gRPC FUSE를 활성화합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `useGrpcfuse` |
| Docker Home | **Use gRPC FUSE for file sharing** |

### Rosetta(Mac 전용)

Apple Silicon에서 x86_64/amd64 에뮬레이션에 Rosetta를 사용합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `useVirtualizationFrameworkRosetta` |
| Docker Home | **Use Rosetta for x86_64/amd64 emulation on Apple Silicon** |

## Scout

### Scout 이미지 분석 활성화

컨테이너 이미지의 취약점 스캔과 소프트웨어 자재 명세서(SBOM) 분석을 켭니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `sbomIndexing` |
| Docker Home | **SBOM indexing** |

### 백그라운드 Scout SBOM 인덱싱 활성화

유휴 시간이나 이미지 작업 후에 인덱싱하여 이미지 메타데이터를 최신 상태로 유지합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `useBackgroundIndexing` |
| Docker Home | **Background indexing** |

## 프록시

!!! note "Note"

    프록시 구성은 다음 두 곳에서 구성해야 하므로 특별한 경우입니다.

    1. 조직의 Docker Home
    2. Docker Desktop이 설치된 사용자의 시스템

    사용자의 머신에서는 `admin-settings.json` 파일을 사용하거나 Docker Desktop을 설치할 때 설치 프로그램 플래그를 사용하여 프록시를 구성합니다. 자세한 지침은 [설치 가이드](../../../setup/install/windows-install.md#proxy-configuration)를 참고하세요.

    Docker Desktop이 사용자 로그인을 완료하고 Docker Home에서 조직 설정을 가져오려면 먼저 어떤 프록시 서버를 사용할지 알아야 하므로 이 추가 구성이 필요합니다.

### 내장 PAC 스크립트

내장 프록시 자동 구성(PAC) 스크립트를 지정합니다. 예: `"embeddedPac": "function FindProxyForURL(url, host) { return \"DIRECT\"; }"`.

| 속성 | 값 |
|---|---|
| 기본값 | `""` |
| 허용되는 값 | 내장 PAC 스크립트 내용 |
| 형식 | 문자열 |
| JSON 키 | `embeddedPac` |
| Docker Home | 예, **Embedded PAC script** |

### PAC 파일 URL

Docker Desktop이 네트워크 트래픽을 라우팅할 때 사용할 PAC 파일 URL을 지정합니다. 예: `"pac": "http://proxy/proxy.pac"`.

| 속성 | 값 |
|---|---|
| 기본값 | `""` |
| 허용되는 값 | PAC 파일 URL |
| 형식 | 문자열 |
| JSON 키 | `pac` |
| Docker Home | **PAC file** |

### Windows "dockerd" 포트 재정의(Windows 전용)

Windows Docker 데몬이 연결할 수 있도록 Docker Desktop의 내부 프록시를 이 포트에 로컬로 노출합니다. 0으로 설정하면 임의의 사용 가능한 포트가 선택됩니다. 값이 0보다 크면 해당 값을 그대로 포트로 사용합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `-1` |
| 허용되는 값 | `-1` `0` |
| 형식 | 문자열 |
| JSON 키 | `windowsDockerdPort` |
| Docker Home | **Override Windows “dockerd” port** |

### Kerberos 및 NTLM 인증 활성화

Kerberos 및 NTLM 프로토콜에 대한 엔터프라이즈 프록시 인증 지원을 활성화합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `proxy.enableKerberosNtlm` |
| Docker Home | **Kerberos NTLM** |

### 프록시 우회

프록시 설정을 사용할 때 컨테이너가 우회해야 하는 네트워크 주소를 정의합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `""` |
| 허용되는 값 | 주소 목록 |
| 형식 | 문자열 |
| Docker Desktop GUI | **Proxies** 탭 |
| JSON 키 | `proxy`(`manual` 및 `exclude` 모드 사용) |
| Docker Home | 예, **Proxy** 섹션 |

## 컨테이너 프록시

### 에어갭 컨테이너 프록시

서로 다른 두 가지 트래픽 경로를 제어하는 HTTP/HTTPS 프록시를 구성합니다.

- 데몬 이미지 풀(항상 강제): Docker Desktop은 VM이 시작될 때 항상 `daemon.json`에 데몬의 프록시로 `http.docker.internal:3128`을 주입합니다. 모든 `docker pull` 및 Compose 풀 작업은 PAC 파일 규칙을 포함하여 `containersProxy`를 통해 라우팅됩니다. 이는 `transparentPorts`의 구성 여부와 관계없이 적용됩니다.
- 실행 중인 컨테이너의 아웃바운드 트래픽(명시적으로 활성화): 컨테이너 TCP 트래픽에는 `transparentPorts`가 구성된 경우에만 `containersProxy` 규칙이 적용됩니다. 이 설정이 없으면 실행 중인 컨테이너는 직접 연결하며 아웃바운드 트래픽에 PAC 파일 규칙이 적용되지 않습니다.

!!! important "Important"

    `containersProxy` 아래에 PAC 파일을 구성하는 경우, PAC 파일은 이미지가 호스팅되는 레지스트리에 연결할 수 있는 적절한 프록시 서버를 반환해야 합니다.

[`proxy`](#proxy) 설정은 Desktop 애플리케이션, Docker CLI, 확장 등 Docker Desktop의 호스트 수준 트래픽을 제어합니다. `containersProxy`가 명시적으로 구성되지 않은 경우에만 데몬의 대체 프록시 역할을 합니다. `containersProxy`가 설정되면 `proxy`는 데몬이나 컨테이너 트래픽에 아무런 역할을 하지 않습니다.

| 속성 | 값 |
|---|---|
| 기본값 | 아래 예시 참고 |
| 허용되는 값 | JSON 객체 |
| 형식 | JSON 객체 |
| JSON 키 | `containersProxy` |
| Docker Home | **Containers proxy** 섹션 |

```json
"containersProxy": {
  "locked": true,
  "mode": "manual",
  "http": "",
  "https": "",
  "exclude": [],
  "pac": "",
  "transparentPorts": ""
}
```

자세한 내용은 [에어갭 컨테이너](../air-gapped-containers.md)를 참고하세요.

## LinuxVM

### WSL 엔진 활성화(Windows 전용)

`true`로 설정하면 Docker Desktop이 WSL 2 기반 엔진을 사용합니다. 설치 시 `--backend=<backend name>`으로 설정한 백엔드 플래그를 재정의합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `wslEngineEnabled` |
| Docker Home | **Windows Subsystem for Linux (WSL) Engine** |

### Docker 데몬 옵션

로컬 구성 파일을 수정하지 않고 컨테이너에서 사용되는 Docker 데몬 구성을 재정의합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `{}` |
| 허용되는 값 | JSON 객체 |
| 형식 | 문자열로 변환한 JSON |
| JSON 키 | `linuxVM.dockerDaemonOptions` |
| Docker Home | LinuxVM 드롭다운의 **Docker Daemon options** |

### VPNKit CIDR(Mac 전용)

Docker Desktop의 내부 VPNKit DHCP/DNS 서비스에 사용되는 네트워크 서브넷을 설정합니다. 네트워크 서브넷이 겹치는 환경에서 IP 주소 충돌을 방지합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `192.168.65.0/24` |
| 허용되는 값 | CIDR 표기법 |
| 형식 | 문자열 |
| JSON 키 | `vpnkitCIDR` |
| Docker Home | **VPNKit CIDR** |

## Windows 컨테이너

### Docker 데몬 옵션

로컬 구성 파일을 수정하지 않고 Windows 컨테이너에서 사용되는 Docker 데몬 구성을 재정의합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `{}` |
| 허용되는 값 | JSON 객체 |
| 형식 | 문자열로 변환한 JSON |
| JSON 키 | `windowsContainers.dockerDaemonOptions` |
| Docker Home | **Windows containers** 드롭다운의 **Docker Daemon options** |

## Kubernetes

### Kubernetes 활성화

Docker Desktop과 로컬 Kubernetes 클러스터의 통합을 활성화합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `kubernetes` |
| Docker Home | **Enable Kubernetes** |

### 시스템 컨테이너 표시

Docker Desktop Dashboard에서 Kubernetes 시스템 컨테이너의 표시 여부를 제어합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| Docker Home | **Show system containers** |

### Kubernetes 이미지 저장소

Docker Hub 대신 Kubernetes 컨트롤 플레인 이미지에 사용할 레지스트리를 지정합니다. 이미지 이름의 `[registry[:port]/](../../../../../python/library/argparse.md#namespace)` 부분을 재정의합니다. 이미지는 Docker Hub에서 일치하는 태그로 미러링되어야 합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `""` |
| 허용되는 값 | 레지스트리 URL |
| 형식 | 문자열 |
| JSON 키 | `KubernetesImagesRepository` |
| Docker Home | **Kubernetes Images Repository** |

!!! note "Note"

    이미지는 Docker Hub에서 일치하는 태그로 미러링되어야 합니다. 필요한 이미지는 클러스터 프로비저닝 방법에 따라 다릅니다.

!!! important "Important"

    Enhanced Container Isolation과 함께 사용자 지정 이미지 저장소를 사용하는 경우 `[imagesRepository]/desktop-cloud-provider-kind:*` 및 `[imagesRepository]/desktop-containerd-registry-mirror:*` 이미지를 ECI 허용 목록에 추가하세요.

### 클러스터 프로비저닝 방법

Kubernetes 클러스터 토폴로지와 노드 구성을 제어합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `kubeadm` |
| 허용되는 값 | `kubeadm`, `kind` |
| 형식 | 문자열 |
| Docker Home | **Kubernetes mode** |

### 노드 버전

클러스터 노드에 사용할 Kubernetes 버전을 고정합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `1.31.1` |
| 허용되는 값 | 시맨틱 버전(예: `1.29.1`) |
| 형식 | 문자열 |
| Docker Home | **Node version** 탭 |

### 노드 수

다중 노드 Kubernetes 클러스터의 노드 수를 설정합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `1` |
| 허용되는 값 | 정수 |
| 형식 | 정수 |
| Docker Home | **Nodes count** |

## 개발 중인 기능

### 베타 기능 사용

사용자가 공개 베타 상태의 모든 Docker Desktop 기능을 사용할 수 있는지를 제어합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `allowBetaFeatures` |
| Docker Home | **Access beta features** |

### Docker MCP Toolkit 활성화(베타)

AI 모델 개발 워크플로를 위해 Docker Desktop에서 [Docker MCP Toolkit](../../../features/mcp-catalog-and-toolkit/index.md)을 활성화합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `true` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `enableDockerMCPToolkit` |
| Docker Home | 사용할 수 없음 |

## Enhanced Container Isolation

### Enhanced Container Isolation 활성화

컨테이너가 Docker Desktop VM 구성을 수정하거나 민감한 호스트 영역에 접근하지 못하게 합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `enhancedContainerIsolation` |
| Docker Home | **Enable enhanced container isolation** |

### Docker 소켓 접근 제어(ECI 예외)

Enhanced Container Isolation이 활성화된 경우 Docker 소켓을 사용할 수 있는 특정 이미지와 명령을 정의합니다. 보안을 유지하면서 Docker 소켓 접근이 필요한 Testcontainers, LocalStack 또는 CI 시스템과 같은 도구를 지원합니다.

| 속성 | 값 |
|---|---|
| 허용되는 값 | JSON 객체 |
| 형식 | JSON 객체 |
| JSON 키 | ``dockerSocketMount` |
| Docker Home | **Image list**, **Command list** |

```json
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
}
```

## 네트워크

### 네트워킹 모드

Docker가 새 네트워크를 만들 때 사용할 기본 IP 프로토콜을 설정합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `dual-stack` |
| 허용되는 값 | `ipv4only`, `ipv6only` |
| 형식 | 문자열 |
| JSON 키 | `defaultNetworkingMode` |
| Docker Home | **Default network IP mode** |

자세한 내용은 [네트워킹](../../../features/networking/index.md#networking-mode-and-dns-behaviour-for-mac-and-windows)을 참고하세요.

### IPv4/IPv6의 DNS 확인 억제

IPv4 또는 IPv6만 지원되는 환경에서 안정성을 높이기 위해 지원되지 않는 DNS 레코드 유형을 필터링합니다. Docker Desktop 4.43 이상이 필요합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `auto` |
| 허용되는 값 | `ipv4`, `ipv6`, `none` |
| 형식 | 문자열 |
| JSON 키 | `dnsInhibition` |
| Docker Home | **DNS filtering behavior** |

자세한 내용은 [네트워킹](../../../features/networking/index.md#networking-mode-and-dns-behaviour-for-mac-and-windows)을 참고하세요.

### 포트 바인딩 동작

새 컨테이너의 포트 바인딩을 처리하는 방법을 지정합니다.

| 속성 | 값 |
|---|---|
| 기본값 | `default-port-binding` |
| 허용되는 값 | `default-local-port-binding`, `local-only-port-binding`, `default-port-binding` |
| 형식 | 문자열 |
| JSON 키 | `portBindingBehavior` |
| Docker Home | **Port binding behavior** |

## 기타

### Docker Offload 활성화

[Docker Offload v1](../../../../offload/v1/index.md)의 사용 가능 여부를 제어합니다. 활성화하면 Docker Desktop 헤더에 Docker Offload 토글이 표시됩니다.

| 속성 | 값 |
|---|---|
| 기본값 | `false` |
| 허용되는 값 | `true`, `false` |
| 형식 | 불리언 |
| JSON 키 | `enableCloud` |
| Docker Home | **Enable Docker Offload** |

!!! note "Note"

    이 설정은 조직에 Docker Offload 기능이 활성화된 경우에만 사용할 수 있습니다.

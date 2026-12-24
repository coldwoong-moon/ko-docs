<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/upstream-proxy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 업스트림 프록시 구성하기

이 페이지에서는 로컬 샌드박스, 로컬 데몬, 클라우드 샌드박스에 대한 호스트 CLI 연결의 프록시 설정을 설명합니다. 이러한 설정은 클라우드 샌드박스 내부에서 발생하는 트래픽을 구성하지 않습니다. 클라우드 샌드박스의 송신 제어는 [클라우드 네트워크 정책](../cloud/network-policy.md)을 참고하세요.

!!! important "Important"

    업스트림 프록시 지원은 실험적 기능입니다. 프록시 URL, PAC 파일, SOCKS5, OS 시스템 프록시 사용, 프록시 인증, 이를 구성하는 설정 등 이 페이지에서 설명하는 모든 내용은 변경될 수 있습니다. 피드백과 버그 보고는 [docker/sbx-releases](https://github.com/docker/sbx-releases) 저장소에 남겨 주세요.

업스트림 프록시는 Docker Sandboxes가 인터넷으로 나가는 아웃바운드 트래픽을 전달할 때 거치는 회사 또는 네트워크 프록시입니다. 이는 *어떤* 대상이 허용되는지를 결정하는 네트워크 정책과는 별개입니다. 업스트림 프록시는 허용된 트래픽이 대상에 *어떻게* 도달하는지를 결정합니다. 네트워크 정책을 설정하는 방법은 [샌드박스 거버넌스](../../ai-governance/index.md)를 참고하세요.

Docker Sandboxes는 두 종류의 아웃바운드 트래픽을 보내며, 각각 독립적으로 프록시를 적용할 수 있습니다.

- 샌드박스 트래픽: 로컬 샌드박스 내부에서의 네트워크 액세스입니다.
- 데몬 및 호스트 CLI 트래픽: 이미지 풀, 텔레메트리, 기능 플래그를 포함한 데몬 자체의 액세스와, `sbx login`, `sbx diagnose --upload`, 클라우드 명령, `sbx move`, TUI, 클라우드 SSH를 포함한 호스트 CLI 요청입니다.

## 기본 동작

기본적으로 두 종류의 트래픽 모두 운영 체제의 프록시 설정을 사용하며, 여기에는 운영 체제에 구성된 PAC URL도 포함됩니다. 아무것도 구성할 필요가 없습니다. macOS와 Windows에서는 `sbx`가 실행되는 동안 OS 프록시 설정을 추적하므로 네트워크, VPN 또는 PAC 구성의 변경 사항이 재시작 없이 반영됩니다. OS에 프록시가 구성되어 있지 않으면 트래픽은 직접 연결됩니다.

## 수동으로 프록시 설정하기

한 종류 또는 두 종류의 트래픽에 대해 기본값을 재정의하려면 [`sbx settings set`](settings.md#change-a-setting)을 사용합니다.

```console
$ sbx settings set proxy http://proxy.corp:3128          # both kinds of traffic
$ sbx settings set proxy.sandbox socks5://proxy.corp:1080 # sandbox traffic only
$ sbx settings set proxy.daemon direct                    # daemon traffic only
```

프록시 값은 다음 중 하나일 수 있습니다.

| 값                                                                                     | 의미                                                                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| *(설정되지 않음)*                                                                      | 더 넓은 범위, 환경 변수, OS 시스템 프록시 순으로 대체(기본값)                                    |
| `http://host:port` 또는 `https://host:port`                                            | HTTP 또는 HTTPS 프록시                                                                           |
| `socks5://host:port` 또는 `socks5h://host:port`                                        | SOCKS5 프록시                                                                                    |
| `pac+http://host/proxy.pac`, `pac+https://host/proxy.pac` 또는 `file:///path/proxy.pac` | PAC(프록시 자동 구성) 파일                                                                      |
| `system`                                                                               | OS 시스템 프록시를 강제로 사용                                                                   |
| `direct`                                                                               | 프록시 없이 강제로 직접 연결                                                                     |

`socks5://`를 사용하면 연결을 프록시에 넘기기 전에 DNS가 로컬에서 확인됩니다. `socks5h://`를 사용하면 DNS 확인이 프록시에 위임됩니다.

### 프록시에서 대상 제외하기

제외 목록에도 같은 범위가 적용됩니다. 각 목록에는 호스트, 도메인 접미사, IP 주소 또는 CIDR 범위를 쉼표로 구분하여 지정하거나, 프록시를 완전히 우회하는 `*`를 지정합니다.

```console
$ sbx settings set no_proxy "*.internal.corp,10.0.0.0/8"    # both kinds of traffic
$ sbx settings set no_proxy.sandbox "*.svc.cluster.local"   # sandbox traffic only
$ sbx settings set no_proxy.daemon "registry.internal"      # daemon traffic only
```

## 환경 변수

`sbx`는 셸에서 실행되므로 표준 프록시 환경 변수와 레거시 프록시 환경 변수도 따릅니다. 따라서 기존 설정이 마이그레이션 없이 계속 작동합니다.

- `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`(및 소문자 형식): 표준 변수입니다. `proxy`나 `no_proxy` 설정이 구성되지 않은 경우 두 종류의 트래픽 모두에 적용됩니다.
- `DOCKER_SANDBOXES_PROXY`와 `DOCKER_SANDBOXES_NO_PROXY`: `proxy.sandbox`와 `no_proxy.sandbox`의 환경 변수 형식입니다. 샌드박스 트래픽에만 적용되며 데몬 트래픽에는 영향을 주지 않습니다.

환경 변수 변경을 CLI와 데몬에 적용하는 방법은 [설정 환경 변수](settings.md#environment-variables)를 참고하세요.

## 우선순위

트래픽 종류별로 처음 일치하는 항목이 적용됩니다.

1. 범위별 값:

    - 샌드박스 트래픽의 경우 `proxy.sandbox` 또는 `DOCKER_SANDBOXES_PROXY`
    - 데몬 트래픽의 경우 `proxy.daemon`

2. `proxy` 설정
3. 셸의 `HTTP_PROXY` 또는 `HTTPS_PROXY`
4. OS 시스템 프록시(기본값)
5. 직접 연결

선택된 프록시에는 해당하는 제외 목록(`no_proxy.<scope>`, 그다음 `no_proxy`)이 적용되며, 환경 변수 경로에서는 표준 `NO_PROXY` 변수가 여전히 적용됩니다.

예를 들어 `proxy`가 공유 프록시를 지정하고 `proxy.sandbox`가 `direct`로 설정된 경우, 샌드박스 트래픽은 직접 연결되고 데몬 트래픽은 공유 프록시를 사용합니다. 프록시 설정이 구성되지 않은 경우 `HTTP_PROXY`가 OS 시스템 프록시보다 우선합니다.

## 변경 사항이 적용되는 시점

프록시 설정은 이를 사용하는 주체에 따라 서로 다른 시점에 적용됩니다.

- 샌드박스 범위(`proxy.sandbox`, `no_proxy.sandbox`, 그리고 `proxy`와 `no_proxy`의 샌드박스 측)는 샌드박스 네트워크 프록시가 생성될 때 확인됩니다. 변경 후 생성하는 샌드박스는 업데이트된 설정을 사용합니다. 기존 샌드박스는 `sbx daemon restart`가 네트워크 프록시를 다시 빌드할 때까지 선택된 업스트림 프록시를 유지합니다. 샌드박스만 재시작하는 것으로는 충분하지 않습니다.
- 데몬 범위(`proxy.daemon`, `no_proxy.daemon`, 그리고 `proxy`와 `no_proxy`의 데몬 측)는 데몬이 시작될 때 한 번 확인됩니다. 데몬 자체 트래픽에 대한 변경 사항을 적용하려면 `sbx daemon restart`가 필요합니다.
- 호스트 CLI 클라이언트는 호출할 때마다 데몬 범위 설정을 읽습니다. 변경 사항은 데몬 재시작 없이 다음 호출에 적용됩니다.

`DOCKER_SANDBOXES_*` 환경 변수는 별도의 경우입니다. [환경 변수](#environment-variables)에서 설명한 대로 샌드박스 트래픽만 제어하지만, `sbx`는 데몬이 시작될 때 데몬의 환경에서 이 변수를 읽으므로 변경하려면 역시 데몬을 재시작해야 합니다. 이러한 변수 중 하나가 저장된 설정을 재정의하고 있다면, 저장된 설정이 적용되도록 변수를 해제하고 데몬을 재시작하세요.

`system` 또는 PAC 프록시를 사용 중일 때도 `sbx`는 네트워크 전환, VPN 연결, PAC 내용 업데이트 같은 OS 수준의 프록시 변경을 실시간으로 추적합니다.

호스트 네트워크가 변경되면 이미 설정된 샌드박스 연결이 멈출 수도 있습니다. 이러한 연결을 닫는 타임아웃을 조정하거나 비활성화하려면 [`egress.stalledConnectionTimeoutSeconds`](settings.md#egressstalledconnectiontimeoutseconds)를 참고하세요.

## 클라우드 SSH

클라우드 SSH는 구성된 호스트 프록시를 사용하여 SSH 게이트웨이에 연결합니다. 일부 프록시는 게이트웨이의 SSH 포트에 대한 연결을 거부합니다. 네트워크에서 직접 SSH 연결을 허용한다면 클라우드 SSH에 대해 프록시를 우회하세요.

```console
$ sbx settings set proxy.sshDirect true
```

이 설정을 사용하면 클라우드 SSH에서 프록시를 먼저 시도하지 않고 완전히 건너뜁니다. 다른 호스트 CLI 요청은 구성된 프록시를 계속 사용합니다. 변경 사항은 데몬 재시작 없이 다음 SSH 연결에 적용됩니다. 프록시를 다시 사용하려면 `false`로 설정하세요.

## 인증

업스트림 프록시가 인증을 요구하는 경우 `sbx`는 두 가지 메커니즘을 지원합니다.

### 프록시 URL의 자격 증명

프록시 URL에 자격 증명을 넣습니다. HTTP 또는 HTTPS 프록시에는 `http://user:pass@host:port`, SOCKS5에는 `socks5://user:pass@host:port`를 사용합니다. 이 방법은 모든 플랫폼에서 작동하며 Basic 인증을 요구하는 프록시에 사용할 수 있습니다.

### Windows 통합 인증

`CONNECT`에 `407` 챌린지로 응답하고 통합 방식(NTLM 또는 Kerberos/Negotiate)만 허용하는 프록시는 대신 Windows 로그인 ID로 사용자를 인증할 수 있습니다. 이 기능은 직접 켜야 하며 기본적으로 꺼져 있습니다.

```console
$ sbx settings set proxy.integratedAuth true
```

이 설정에는 범위가 없으며 샌드박스 트래픽과 데몬 트래픽 모두에 적용됩니다. 프록시가 여러 방식을 제공하면 가장 강력한 방식을 사용하며, NTLM보다 Negotiate를 선호합니다. 변경 사항은 [다른 프록시 설정과 같은 시점](#when-changes-take-effect)에 적용됩니다. 지원되는 CLI 클라이언트는 다음 호출 시, 새 샌드박스는 생성 시, 데몬 트래픽과 기존 샌드박스 프록시는 `sbx daemon restart` 이후에 적용됩니다.

사용자의 ID는 호스트에 유지됩니다. 업스트림 프록시에 대한 인증은 네트워크 정책이 이미 적용된 후 샌드박스 경계의 호스트 측에서 이루어지므로, 자격 증명이 샌드박스에 들어가지 않으며 샌드박스가 도달할 수 있는 대상도 전혀 바뀌지 않습니다.

이 기능은 Windows SSPI에 의존하므로 macOS나 Linux에서는 효과가 없습니다. 이러한 플랫폼에서는 프록시 URL의 자격 증명이 유일한 방법입니다.

## 관련 페이지

- [네트워크 격리](../../sandboxes/security/isolation.md): 트래픽이 샌드박스를 나가는 방식과 통과하는 네트워크 정책
- [문제 해결: 인증서 오류로 API 호출이 실패하는 경우](../troubleshooting.md#api-calls-fail-with-a-certificate-error): 프록시가 HTTPS 트래픽을 검사할 때 내부 루트 CA 설치하기

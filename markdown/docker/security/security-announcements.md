<!-- 원문: https://docs.docker.com/security/security-announcements/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 보안 공지

[보안 RSS 피드 구독하기](https://docs.docker.com/security/security-announcements/index.xml)

## Docker Sandboxes 0.55.0 보안 업데이트: CVE-2026-136998

Docker Sandboxes 0.55.0은 0.43.0부터 0.55.0 미만까지의 버전에 영향을 주는 자격 증명 노출 취약점을 수정합니다.

수정된 서드파티 키트가 자격 증명 주입 대상을 변경하면서 이전에 승인된 서비스 바인딩을 재사용할 수 있었고, 그 결과 호스트 프록시가 저장된 제공업체 자격 증명을 공격자가 제어하는 호스트로 보낼 수 있었습니다. 악용하려면 사용자가 이전에 해당 서비스를 승인했고 그 후 수정된 키트를 실행해야 했습니다.

Docker Sandboxes [0.55.0](https://docs.docker.com/sandboxes-cli/release-notes/#0550) 이상으로 업그레이드하세요.

## Docker Desktop 4.97.0 보안 업데이트: CVE-2026-114409

Docker Desktop의 취약점이 10월 26일 [4.97.0](https://docs.docker.com/desktop/release-notes/#4970) 릴리스에서 수정되었습니다.

- [CVE-2026-114409](https://www.cve.org/cverecord?id=CVE-2026-114409)를 해결했습니다. Docker Desktop이 서드파티 API 키와 OAuth 액세스 토큰을 로컬 애플리케이션 로그와 진단 번들에 평문으로 기록할 수 있는 취약점이었습니다. 이 문제는 4.97.0 이전의 Docker Desktop 버전에 영향을 주었으며, IPC 페이로드의 민감 정보를 충분히 가리지 않은 것이 원인이었습니다. 이 파일에 대한 읽기 권한이 있는 공격자가 자격 증명을 얻을 수 있었습니다. 이 OAuth 토큰은 Docker 계정 토큰이 아닙니다.

    Docker Desktop 4.94.0과 4.95.0에서 알려진 로깅 경로를 해결했지만, 업그레이드한 뒤에도 자격 증명이 포함된 로그가 남아 있을 수 있습니다. Docker Desktop 4.97.0은 이 문제를 수정하며 기존 호스트 로그와 크래시 덤프를 정리하는 기능을 포함합니다.

    Docker Desktop 4.96.x 이하에서 진단 번들을 생성하거나 공유했거나 Docker Desktop 로그의 사본을 다른 곳에 보관했다면, 이를 삭제하거나 민감 정보를 제거하세요.

Docker Desktop [4.97.0](https://docs.docker.com/desktop/release-notes/#4970)으로 업데이트하세요.

## Docker Desktop 4.97.0 보안 업데이트: CVE-2026-99999

Docker Desktop의 취약점이 10월 26일 [4.97.0](https://docs.docker.com/desktop/release-notes/#4970) 릴리스에서 수정되었습니다.

- [CVE-2026-99999](https://www.cve.org/cverecord?id=CVE-2026-99999)를 해결했습니다. 컨테이너가 TUN 또는 `AF_PACKET`을 통해 잘못된 IPv4 체크섬 메타데이터를 악용하여 VM의 네트워크 스택을 손상시킬 수 있는 커널 취약점이었습니다.

## eMudhra CA 침해에 대한 Docker Sandboxes의 대응

*최종 업데이트: 2026년 10월 21일*

eMudhra 인증 기관 침해 이후 Docker는 모든 내장 키트의 샌드박스 템플릿 이미지를 업데이트된 CA 인증서로 다시 빌드했습니다. 이 보호를 적용하려면 캐시된 이미지를 새로 고치고 기존 샌드박스를 업데이트하세요.

2026년 10월 20일, 연구자들이 eMudhra 중간 인증 기관 8곳의 개인 키가 침해되었다고 공개했습니다. 이 키를 가진 공격자는 침해된 인증서를 여전히 신뢰하는 클라이언트에 대해 웹사이트나 서비스를 사칭할 수 있습니다. 자세한 내용은 [사고 보고서](https://emudhra.we-have-a-problem.com/)를 참고하세요.

`sbx` CLI만 업데이트해서는 기존 샌드박스가 업데이트되지 않습니다.

### 업데이트된 이미지로 샌드박스 다시 생성하기

캐시된 사본을 재사용하지 않고 업데이트된 이미지를 가져오도록 `--pull always`를 사용하여 각 샌드박스를 다시 생성하세요. 예를 들어 Codex 샌드박스라면 호스트에서 다음 명령을 실행합니다.

```console
$ sbx stop <sandbox-name>
$ sbx rm <sandbox-name>
$ sbx create --name <sandbox-name> --pull always codex <workspace-path>
```

`codex`를 사용 중인 에이전트로 바꾸고, `--clone`이나 추가 키트처럼 샌드박스를 생성할 때 사용한 옵션을 다시 지정하세요. 샌드박스를 제거하기 전에 클론 모드에서 푸시하지 않은 커밋을 포함해 샌드박스 안에서 필요한 파일을 모두 저장하세요. 샌드박스를 제거하면 해당 파일 시스템이 삭제됩니다.

내장 키트로 샌드박스를 추가로 생성할 때는 `--pull always`를 사용하세요. 업데이트된 이미지를 풀해도 이미 있는 샌드박스는 변경되지 않습니다.

### 기존 샌드박스의 CA 인증서 업데이트하기

기존 샌드박스를 유지해야 한다면 `ca-certificates` 패키지를 업데이트하세요. Ubuntu 기반 Docker 템플릿의 경우 샌드박스가 실행 중일 때 호스트에서 다음 명령을 실행합니다.

```console
$ sbx exec <sandbox-name> -- sudo apt-get update
$ sbx exec <sandbox-name> -- sudo apt-get install --only-upgrade -y ca-certificates
```

업데이트한 뒤 샌드박스 안의 애플리케이션을 다시 시작하세요. 자체 CA 인증서를 번들로 포함하는 도구도 업데이트가 필요할 수 있습니다. 사고 보고서의 [패치된 소프트웨어 버전](https://emudhra.we-have-a-problem.com/#developers)을 참고하세요. 사용자 지정 템플릿의 경우 샌드박스를 더 생성하기 전에 기반 배포판의 보안 업데이트로 신뢰 저장소를 업데이트하고 이미지를 다시 빌드하세요.

## Docker Sandboxes 0.42.0 보안 업데이트: CVE-2026-77179 및 CVE-2026-79994

Docker Sandboxes의 취약점 두 개가 9월 7일 [0.42.0](https://github.com/docker/sbx-releases/releases/tag/v0.42.0) 릴리스에서 수정되었습니다.

- [CVE-2026-77179](https://www.cve.org/cverecord?id=CVE-2026-77179)를 해결했습니다. macOS의 virtio-fs 호스트 서버가 링크 해제된 파일을 저장된 경로로 다시 열 때 심볼릭 링크를 따라가는 취약점이었습니다. 악의적인 게스트가 상위 디렉터리를 심볼릭 링크로 바꾸어 공유 작업 공간을 벗어나고, VMM 사용자 권한으로 임의의 호스트 파일을 읽거나 수정할 수 있었으며, 이는 호스트에서의 코드 실행으로 이어질 수 있었습니다. macOS의 0.28.0부터 0.42.0 미만까지의 버전이 영향을 받습니다. [Critical]
- [CVE-2026-79994](https://www.cve.org/cverecord?id=CVE-2026-79994)를 해결했습니다. 게스트에서 호스트로 연결하는 Unix 도메인 소켓 릴레이가 소켓 경로가 승인된 작업 공간 안에 있는지 검사하면서도 경로 이름을 사용해 다시 연결하는 취약점이었습니다. 악의적인 게스트가 검사와 연결 사이에 중간 디렉터리를 심볼릭 링크로 바꾸어 호스트가 공유 작업 공간 밖의 임의의 `AF_UNIX` 소켓에 연결하게 할 수 있었고, 그 소켓이 제공하는 데이터나 호스트 측 기능이 노출될 수 있었습니다. 0.37.0부터 0.42.0 미만까지의 버전이 영향을 받습니다. [High]

[0.42.0](https://github.com/docker/sbx-releases/releases/tag/v0.42.0) 이상으로 업데이트할 수 없다면 [클론 모드](../sandboxes-cli/usage.md#clone-mode)를 사용하고 읽기/쓰기 호스트 마운트를 추가하지 마세요.

## Docker Desktop 4.86.0 보안 업데이트: CVE-2026-17106

Docker Desktop의 취약점이 8월 10일 [4.86.0](https://docs.docker.com/desktop/release-notes/#4860) 릴리스에서 수정되었습니다.

- `docker container cp`에서 대상 경로를 벗어날 수 있는 결함인 CVE-2026-17106을 해결했습니다.

## Docker Desktop 4.71.0 보안 업데이트: CVE-2026-5843

Docker Desktop의 취약점이 4월 27일 [4.71.0](https://docs.docker.com/desktop/release-notes/#4710) 릴리스에서 수정되었습니다.

- Docker Model Runner MLX 추론 백엔드에서 컨테이너가 호스트의 코드를 실행할 수 있는 취약점인 [CVE-2026-5843](https://www.cve.org/cverecord?id=CVE-2026-5843)을 해결했습니다.

## Docker Desktop 4.68.0 보안 업데이트: CVE-2026-5817

Docker Desktop의 취약점이 4월 7일 [4.68.0](https://docs.docker.com/desktop/release-notes/#4680) 릴리스에서 수정되었습니다.

- Docker Model Runner vllm-metal 추론 백엔드에서 컨테이너가 호스트의 코드를 실행할 수 있는 취약점인 [CVE-2026-5817](https://www.cve.org/cverecord?id=CVE-2026-5817)을 해결했습니다.

## Docker Desktop 4.67.0 보안 업데이트: CVE-2026-33990

Docker Desktop의 취약점이 3월 30일 [4.67.0](https://docs.docker.com/desktop/release-notes/#4670) 릴리스에서 수정되었습니다.

- Docker Model Runner OCI 레지스트리 클라이언트의 SSRF 취약점인 [CVE-2026-33990](https://www.cve.org/cverecord?id=CVE-2026-33990)을 해결했습니다.

## Docker Desktop 4.62.0 보안 업데이트: CVE-2026-28400

Docker Desktop의 취약점이 2월 23일 [4.62.0](https://docs.docker.com/desktop/release-notes/#4620) 릴리스에서 수정되었습니다.

- Docker Model Runner의 런타임 플래그 주입 취약점인 [CVE-2026-28400](https://www.cve.org/cverecord?id=CVE-2026-28400)을 해결했습니다.

## Docker Desktop 4.62.0 보안 업데이트: CVE-2026-2664

Docker Desktop의 취약점이 2월 23일 [4.62.0](https://docs.docker.com/desktop/release-notes/#4620) 릴리스에서 수정되었습니다.

- gRPC-FUSE 커널 모듈의 범위를 벗어난 읽기 취약점인 [CVE-2026-2664](https://www.cve.org/cverecord?id=CVE-2026-2664)를 수정했습니다.

## Docker Desktop 4.54.0 보안 업데이트: CVE-2025-13743

Docker Desktop의 취약점이 12월 4일 [4.54.0](https://docs.docker.com/desktop/release-notes/#4540) 릴리스에서 수정되었습니다.

- [CVE-2025-13743](https://www.cve.org/cverecord?id=CVE-2025-13743)을 수정했습니다. 오류 객체 직렬화로 인해 Docker Desktop 진단 번들의 로그 출력에 만료된 Hub PAT가 포함되는 취약점이었습니다.

## Docker Desktop 4.49.0 보안 업데이트: CVE-2025-9164

Docker Desktop for Windows의 취약점이 10월 23일 [4.49.0](https://docs.docker.com/desktop/release-notes/#4490) 릴리스에서 수정되었습니다.

- [CVE-2025-9164](https://www.cve.org/cverecord?id=CVE-2025-9164)를 수정했습니다. 안전하지 않은 DLL 검색 순서 때문에 Docker Desktop for Windows 설치 프로그램이 DLL 하이재킹에 취약했습니다. 설치 프로그램은 필요한 DLL을 시스템 디렉터리보다 사용자의 Downloads 폴더에서 먼저 검색하므로, 악성 DLL을 배치하여 로컬 권한을 상승시킬 수 있었습니다.

## Docker Desktop 4.47.0 보안 업데이트: CVE-2025-10657

Docker Desktop의 취약점이 9월 25일 [4.47.0](https://docs.docker.com/desktop/release-notes/#4470) 릴리스에서 수정되었습니다.

- [CVE-2025-10657](https://www.cve.org/CVERecord?id=CVE-2025-10657)을 수정했습니다. Docker Desktop 4.46.0에서만 Enhanced Container Isolation의 [Docker 소켓 명령 제한](../desktop/enterprise/hardened-desktop/enhanced-container-isolation/config.md#command-restrictions) 기능이 제대로 작동하지 않는 문제였습니다(해당 구성이 무시되었습니다).

## Docker Desktop 4.44.3 보안 업데이트: CVE-2025-9074

*최종 업데이트: 2025년 8월 20일*

Docker Desktop의 취약점이 8월 20일 [4.44.3](https://docs.docker.com/desktop/release-notes/#4443) 릴리스에서 수정되었습니다.

- [CVE-2025-9074](https://www.cve.org/CVERecord?id=CVE-2025-9074)를 수정했습니다. Docker Desktop에서 실행되는 악성 컨테이너가 Docker 소켓을 마운트하지 않고도 Docker Engine에 접근하여 추가 컨테이너를 실행할 수 있는 취약점이었습니다. 이로 인해 호스트 시스템의 사용자 파일에 무단으로 접근할 수 있었습니다. Enhanced Container Isolation(ECI)은 이 취약점을 완화하지 못합니다.

## Docker Desktop 4.44.0 보안 업데이트: CVE-2025-23266

*최종 업데이트: 2025년 7월 31일*

Docker는 CDI 모드의 NVIDIA Container Toolkit 1.17.7 이하 버전에 영향을 주는 심각한 취약점인 [CVE-2025-23266](https://nvd.nist.gov/vuln/detail/CVE-2025-23266)을 인지하고 있습니다. Docker Desktop에는 영향을 받지 않는 1.17.8 버전이 포함되어 있습니다. 하지만 이전 툴킷 버전을 번들로 포함한 구버전 Docker Desktop은 CDI 모드를 수동으로 활성화한 경우 영향을 받을 수 있습니다. 패치된 버전을 사용하려면 Docker Desktop 4.44 이상으로 업그레이드하세요.

## Docker Desktop 4.43.0 보안 업데이트: CVE-2025-6587

*최종 업데이트: 2025년 7월 3일*

Docker Desktop의 취약점이 7월 3일 [4.43.0](https://docs.docker.com/desktop/release-notes/#4430) 릴리스에서 수정되었습니다.

- [CVE-2025-6587](https://www.cve.org/CVERecord?id=CVE-2025-6587)을 수정했습니다. 민감한 시스템 환경 변수가 Docker Desktop 진단 로그에 포함되어 시크릿이 노출될 수 있는 취약점이었습니다.

## Docker Desktop 4.41.0 보안 업데이트: CVE-2025-3224, CVE-2025-4095, CVE-2025-3911

*최종 업데이트: 2025년 5월 15일*

Docker Desktop의 취약점 세 개가 4월 28일 [4.41.0](https://docs.docker.com/desktop/release-notes/#4410) 릴리스에서 수정되었습니다.

- 사용자 컴퓨터에 접근할 수 있는 공격자가 Docker Desktop이 업데이트될 때 권한을 상승시킬 수 있는 [CVE-2025-3224](https://www.cve.org/CVERecord?id=CVE-2025-3224)를 수정했습니다.
- macOS 구성 프로필을 사용할 때 Registry Access Management(RAM) 정책이 강제 적용되지 않아 사용자가 승인되지 않은 레지스트리에서 이미지를 풀할 수 있는 [CVE-2025-4095](https://www.cve.org/CVERecord?id=CVE-2025-4095)를 수정했습니다.
- 사용자 컴퓨터에 대한 읽기 권한이 있는 공격자가 실행 중인 컨테이너에 구성된 환경 변수를 비롯한 민감한 정보를 Docker Desktop 로그 파일에서 얻을 수 있는 [CVE-2025-3911](https://www.cve.org/CVERecord?id=CVE-2025-3911)을 수정했습니다.

Docker Desktop [4.41.0](https://docs.docker.com/desktop/release-notes/#4410)으로 업데이트하세요.

## Docker Desktop 4.34.2 보안 업데이트: CVE-2024-8695 및 CVE-2024-8696

*최종 업데이트: 2024년 9월 13일*

Docker Extensions와 관련된 Docker Desktop의 원격 코드 실행(RCE) 취약점 두 개를 [Cure53](https://cure53.de/)이 보고했으며, 이 취약점은 9월 12일 [4.34.2](https://docs.docker.com/desktop/release-notes/#4342) 릴리스에서 수정되었습니다.

- [CVE-2024-8695](https://www.cve.org/cverecord?id=CVE-2024-8695): 4.34.2 이전의 Docker Desktop에서 악성 확장이 조작된 확장 설명이나 변경 로그를 통한 원격 코드 실행(RCE) 취약점을 악용할 수 있었습니다. [Critical]
- [CVE-2024-8696](https://www.cve.org/cverecord?id=CVE-2024-8696): 4.34.2 이전의 Docker Desktop에서 악성 확장이 조작된 확장 publisher-url/additional-urls를 통한 원격 코드 실행(RCE) 취약점을 악용할 수 있었습니다. [High]

Extensions Marketplace에서 이 취약점을 악용하는 기존 확장은 발견되지 않았습니다. Docker 팀은 새 확장 게시 요청을 면밀히 모니터링하고 철저히 검토할 것입니다.

Docker Desktop [4.34.2](https://docs.docker.com/desktop/release-notes/#4342)로 업데이트하세요. 바로 업데이트할 수 없다면 임시 해결 방법으로 [Docker Extensions를 비활성화](../extensions/settings-feedback.md#turn-on-or-turn-off-extensions)할 수 있습니다.

## SSO 강제 시 CLI 비밀번호 로그인 사용 중단

*최종 업데이트: 2024년 7월*

[SSO 강제](authentication/single-sign-on/connect.md)를 처음 도입했을 때 Docker는 Docker CLI에서 Docker Hub에 인증할 때 비밀번호를 계속 사용할 수 있도록 유예 기간을 제공했습니다. 이는 조직이 SSO 강제를 도입할 수 있도록 허용한 것입니다. SSO를 구성하는 관리자는 유예 기간 종료에 대비하여 CLI 사용자에게 [개인 액세스 토큰으로 전환](authentication/single-sign-on/index.md#prerequisites)하도록 권장하는 것이 좋습니다.

2024년 9월 16일에 유예 기간이 끝났으며, SSO가 강제되면 더 이상 Docker CLI를 통해 비밀번호로 Docker Hub에 인증할 수 없습니다. 영향을 받는 사용자가 계속 로그인하려면 PAT로 전환해야 합니다.

이 사용 중단은 개발자와 조직에 안전한 환경을 제공하기 위한 조치입니다.

## SOC 2 Type 2 증명과 ISO 27001 인증

*최종 업데이트: 2024년 6월*

Docker는 예외 사항이나 중대한 부적합 사항 없이 SOC 2 Type 2 증명과 ISO 27001 인증을 받았습니다.

보안은 Docker의 운영, 사명, 회사 전략의 일부입니다. Docker의 제품은 사용자 커뮤니티의 핵심이며, SOC 2 Type 2 증명과 ISO 27001 인증은 보안에 대한 Docker의 지속적인 노력을 보여 줍니다.

자세한 내용은 [블로그 공지](https://www.docker.com/blog/docker-announces-soc-2-type-2-attestation-iso-27001-certification/)를 참고하세요.

## Docker 보안 권고: runc, BuildKit, Moby의 여러 취약점

*최종 업데이트: 2024년 2월 2일*

Docker는 소프트웨어의 보안과 무결성, 사용자의 신뢰를 우선시합니다. Snyk Labs의 보안 연구원들이 컨테이너 생태계에서 보안 취약점 네 개를 발견하여 보고했습니다. 그중 하나인 [CVE-2024-21626](https://scout.docker.com/v/CVE-2024-21626)은 runc 컨테이너 런타임에 관한 것이고, 나머지 세 개는 BuildKit에 영향을 줍니다([CVE-2024-23651](https://scout.docker.com/v/CVE-2024-23651), [CVE-2024-23652](https://scout.docker.com/v/CVE-2024-23652), [CVE-2024-23653](https://scout.docker.com/v/CVE-2024-23653)). Docker는 보고자 및 오픈 소스 메인테이너와 협력하여 조치를 조율하고 구현했습니다.

Docker는 이 취약점을 해결하기 위해 1월 31일에 runc, BuildKit, Moby의 패치된 버전을 게시하고 2월 1일에 Docker Desktop 업데이트를 릴리스했습니다. 최신 BuildKit과 Moby 릴리스에는 독립 연구자가 발견한 [CVE-2024-23650](https://scout.docker.com/v/CVE-2024-23650)과 Docker의 내부 연구 활동으로 발견한 [CVE-2024-24557](https://scout.docker.com/v/CVE-2024-24557)의 수정 사항도 포함되었습니다.

|                        | 영향을 받는 버전       |
| :--------------------- | :---------------------- |
| `runc`                 | <= 1.1.11               |
| `BuildKit`             | <= 0.12.4               |
| `Moby (Docker Engine)` | <= 25.0.1 및 <= 24.0.8 |
| `Docker Desktop`       | <= 4.27.0               |

### 영향을 받는 버전을 사용 중이라면 어떻게 해야 하나요?

영향을 받는 버전의 runc, BuildKit, Moby, Docker Desktop을 사용 중이라면 다음 표에 링크된 최신 버전으로 업데이트하세요.

|                        | 패치된 버전                                                                                                                  |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| `runc`                 | >= [1.1.12](https://github.com/opencontainers/runc/releases/tag/v1.1.12)                                                          |
| `BuildKit`             | >= [0.12.5](https://github.com/moby/buildkit/releases/tag/v0.12.5)                                                                |
| `Moby (Docker Engine)` | >= [25.0.2](https://github.com/moby/moby/releases/tag/v25.0.2) 및 >= [24.0.9](https://github.com/moby/moby/releases/tag/v24.0.9) |
| `Docker Desktop`       | >= [4.27.1](https://docs.docker.com/desktop/release-notes/#4271)                                                                               |

영향을 받지 않는 버전으로 바로 업데이트할 수 없다면 다음 모범 사례에 따라 위험을 완화하세요.

- 신뢰할 수 있는 Docker 이미지만 사용하세요(예: [Docker 공식 이미지](../docker-hub/image-library/trusted-content.md#docker-official-images)).
- 신뢰할 수 없는 소스나 신뢰할 수 없는 Dockerfile로 Docker 이미지를 빌드하지 마세요.
- Docker Desktop을 사용하는 Docker Business 고객이고 v4.27.1로 업데이트할 수 없다면 다음과 같은 [Hardened Docker Desktop](../desktop/enterprise/hardened-desktop/index.md) 기능을 활성화하세요.

    - [Enhanced Container Isolation](../desktop/enterprise/hardened-desktop/enhanced-container-isolation/index.md)은 악성 이미지로 컨테이너를 실행하는 경우 CVE-2024-21626의 영향을 완화합니다.
    - [Image Access Management](../desktop/enterprise/hardened-desktop/image-access-management.md)와 [Registry Access Management](../desktop/enterprise/hardened-desktop/registry-access-management.md)를 사용하면 조직이 사용자가 접근할 수 있는 이미지와 저장소를 제어할 수 있습니다.

- CVE-2024-23650, CVE-2024-23651, CVE-2024-23652, CVE-2024-23653의 경우 신뢰할 수 없는 소스의 BuildKit 프런트엔드를 사용하지 마세요. 프런트엔드 이미지는 보통 Dockerfile의 #syntax 줄이나 `buildctl build` 명령을 사용할 때 `--frontend` 플래그로 지정합니다.
- CVE-2024-24557을 완화하려면 이미지를 빌드할 때 BuildKit을 사용하거나 캐싱을 비활성화하세요. CLI에서는 `DOCKER_BUILDKIT=1` 환경 변수(Buildx 플러그인이 설치된 경우 Moby >= v23.0의 기본값) 또는 `--no-cache flag`로 설정할 수 있습니다. HTTP API를 직접 또는 클라이언트를 통해 사용한다면 [/build API 엔드포인트](https://docs.docker.com/reference/api/engine/version/v1.44/#tag/Image/operation/ImageBuild)에서 `nocache`를 `true`로 또는 `version`을 `2`로 설정하면 됩니다.

### 기술적 세부 정보와 영향

#### CVE-2024-21626 (High)

runc v1.1.11 이하에서는 누출된 특정 파일 디스크립터로 인해 공격자가 호스트 파일 시스템에 접근할 수 있습니다. 공격자는 새로 생성된 컨테이너 프로세스(`runc exec`로 실행)의 작업 디렉터리가 호스트 파일 시스템 네임스페이스에 있게 만들거나, 사용자가 악성 이미지를 실행하도록 속여 컨테이너 프로세스가 `runc run`을 통해 호스트 파일 시스템에 접근하게 할 수 있습니다. 이 공격을 응용하면 어느 정도 임의로 고른 호스트 바이너리를 덮어써 컨테이너에서 완전히 탈출할 수도 있습니다. Docker나 Kubernetes 같은 상위 수준 런타임을 사용하는 경우, 추가 구성 없이 악성 컨테이너 이미지를 실행하거나 컨테이너를 시작할 때 특정 workdir 옵션을 전달하는 것만으로도 이 취약점을 악용할 수 있다는 점에 유의하세요. Docker의 경우 Dockerfile 안에서도 이 취약점을 악용할 수 있습니다.

*이 문제는 runc v1.1.12에서 수정되었습니다.*

#### CVE-2024-23651 (High)

BuildKit <= v0.12.4에서는 하위 경로가 있는 같은 캐시 마운트를 공유하며 병렬로 실행되는 두 개의 악성 빌드 단계가 경쟁 상태를 일으켜, 빌드 컨테이너가 호스트 시스템의 파일에 접근할 수 있습니다. 이 문제는 사용자가 악성 프로젝트의 Dockerfile을 빌드하려고 할 때만 발생합니다.

*이 문제는 BuildKit v0.12.5에서 수정되었습니다.*

#### CVE-2024-23652 (High)

BuildKit <= v0.12.4에서는 `RUN --mount`를 사용하는 악성 BuildKit 프런트엔드나 Dockerfile이 마운트 지점용으로 생성된 빈 파일을 제거하는 기능을 속여, 컨테이너 밖의 호스트 시스템 파일을 제거하게 할 수 있습니다. 이 문제는 사용자가 악성 Dockerfile을 사용할 때만 발생합니다.

*이 문제는 BuildKit v0.12.5에서 수정되었습니다.*

#### CVE-2024-23653 (High)

BuildKit은 컨테이너를 빌드 단계로 실행하는 것 외에도, 빌드된 이미지를 기반으로 대화형 컨테이너를 실행하는 API를 제공합니다. BuildKit <= v0.12.4에서는 이 API를 사용하여 상승된 권한으로 컨테이너를 실행하도록 BuildKit에 요청할 수 있습니다. 일반적으로 이러한 컨테이너는 특별한 `security.insecure` 권한이 buildkitd 구성에서 활성화되어 있고 빌드 요청을 시작한 사용자도 이를 허용한 경우에만 실행할 수 있습니다.

*이 문제는 BuildKit v0.12.5에서 수정되었습니다.*

#### CVE-2024-23650 (Medium)

BuildKit <= v0.12.4에서는 악성 BuildKit 클라이언트나 프런트엔드가 BuildKit 데몬을 패닉으로 중단시킬 수 있는 요청을 만들 수 있습니다.

*이 문제는 BuildKit v0.12.5에서 수정되었습니다.*

#### CVE-2024-24557 (Medium)

Moby <= v25.0.1 및 <= v24.0.8에서는 이미지를 FROM scratch로 빌드하는 경우 클래식 빌더 캐시 시스템이 캐시 포이즈닝에 취약합니다. 또한 일부 명령어(가장 중요한 것은 `HEALTHCHECK`와 `ONBUILD`)를 변경해도 캐시 미스가 발생하지 않습니다. 누군가가 사용하는 Dockerfile을 아는 공격자는 일부 빌드 단계에서 유효한 캐시 후보로 간주될 특수하게 조작된 이미지를 풀하게 하여 그 사람의 캐시를 오염시킬 수 있습니다.

*이 문제는 Moby >= v25.0.2 및 >= v24.0.9에서 수정되었습니다.*

### Docker 제품에 어떤 영향이 있나요?

#### Docker Desktop

Docker Desktop v4.27.0 이하가 영향을 받습니다. Docker Desktop v4.27.1은 2월 1일에 릴리스되었으며 runc, BuildKit, dockerd 바이너리 패치를 포함합니다. 이 새 버전으로 업데이트하는 것과 함께, 빌드에는 신뢰할 수 있는 Docker 이미지와 Dockerfile만 사용하세요.

항상 그렇듯이 완전한 호환성을 보장하려면 업데이트하기 전에 운영 체제별 Docker Desktop 시스템 요구 사항([Windows](../desktop/setup/install/windows-install.md#system-requirements), [Linux](../desktop/setup/install/linux/index.md#general-system-requirements), [Mac](../desktop/setup/install/mac-install.md#system-requirements))을 확인해야 합니다.

#### Docker Build Cloud

새 Docker Build Cloud 빌더 인스턴스는 모두 최신 Docker Engine과 BuildKit 버전으로 프로비저닝되므로 이 CVE의 영향을 받지 않습니다. 기존 Docker Build Cloud 빌더에도 업데이트가 배포되었습니다.

*그 밖의 Docker 제품은 이 취약점의 영향을 받지 않습니다.*

### 권고 링크

- Runc

    - [CVE-2024-21626](https://github.com/opencontainers/runc/security/advisories/GHSA-xr7r-f8xq-vfvv)

- BuildKit

    - [CVE-2024-23650](https://github.com/moby/buildkit/security/advisories/GHSA-9p26-698r-w4hx)
    - [CVE-2024-23651](https://github.com/moby/buildkit/security/advisories/GHSA-m3r6-h7wv-7xxv)
    - [CVE-2024-23652](https://github.com/moby/buildkit/security/advisories/GHSA-4v98-7qmw-rqr8)
    - [CVE-2024-23653](https://github.com/moby/buildkit/security/advisories/GHSA-wr6v-9f75-vh2g)

- Moby

    - [CVE-2024-24557](https://github.com/moby/moby/security/advisories/GHSA-xw73-rw38-6vjc)

## Text4Shell CVE-2022-42889

*최종 업데이트: 2022년 10월*

널리 쓰이는 Apache Commons Text 라이브러리에서 [CVE-2022-42889](https://nvd.nist.gov/vuln/detail/CVE-2022-42889)가 발견되었습니다. 이 라이브러리의 1.10.0 미만 버전이 이 취약점의 영향을 받습니다.

[Apache Commons Text](https://commons.apache.org/proper/commons-text/download_text.cgi)의 최신 버전으로 업데이트하세요.

### Docker Hub에서 이미지 스캔하기

2021년 10월 21일 12:00 UTC 이후에 시작된 Docker Hub 보안 스캔은 이제 Text4Shell CVE를 올바르게 식별합니다. 이 날짜 이전의 스캔에는 현재 이 취약점의 상태가 반영되어 있지 않습니다. 취약점 보고서에서 Text4Shell CVE의 상태를 보려면 Docker Hub에 새 이미지를 푸시하여 스캔을 시작하세요. 자세한 방법은 [Docker Hub에서 이미지 스캔하기](../docker-hub/repos/manage/vulnerability-scanning.md)를 참고하세요.

### CVE-2022-42889의 영향을 받는 Docker 공식 이미지

여러 [Docker 공식 이미지](../docker-hub/image-library/trusted-content.md#docker-official-images)에 취약한 버전의 Apache Commons Text가 포함되어 있습니다. 취약한 버전의 Apache Commons Text가 포함되어 있을 수 있는 Docker 공식 이미지는 다음과 같습니다.

- [bonita](https://hub.docker.com/_/bonita)
- [Couchbase](https://hub.docker.com/_/couchbase)
- [Geonetwork](https://hub.docker.com/_/geonetwork)
- [neo4j](https://hub.docker.com/_/neo4j)
- [sliverpeas](https://hub.docker.com/_/sliverpeas)
- [solr](https://hub.docker.com/_/solr)
- [xwiki](https://hub.docker.com/_/xwiki)

Docker는 이 이미지의 Apache Commons Text를 최신 버전으로 업데이트했습니다. 이 이미지 중 일부는 다른 이유로 취약하지 않을 수 있습니다. 업스트림 웹사이트에 게시된 지침도 검토하세요.

## Log4j 2 CVE-2021-44228

*최종 업데이트: 2021년 12월*

널리 쓰이는 Java 로깅 라이브러리인 Log4j 2의 [Log4j 2 CVE-2021-44228](https://nvd.nist.gov/vuln/detail/CVE-2021-44228) 취약점은 원격 코드 실행을 허용하며, 공격자가 접근할 수 있는 컨텍스트에서 실행되는 경우가 많습니다. 예를 들어 Minecraft 서버에서는 채팅 로그가 로거로 전달되기 때문에 채팅에 명령을 입력하는 방식으로 이 취약점을 악용할 수 있다는 사실이 발견되었습니다. 이 로깅 라이브러리는 매우 널리 사용되고 악용하기도 쉬울 수 있으므로 심각한 취약점입니다. 많은 오픈 소스 메인테이너가 소프트웨어 생태계의 수정과 업데이트를 위해 애쓰고 있습니다.

취약한 Log4j 2 버전은 2.0부터 2.14.1까지입니다. 처음으로 수정된 버전은 2.15.0입니다. 가능하면 [최신 버전](https://logging.apache.org/log4j/2.x/download.html)으로 업데이트하세요. 2.0 이전 버전을 사용하는 경우에도 취약하지 않습니다.

구성으로 이미 완화되어 있거나 로그로 남기는 내용에 사용자 입력이 포함되지 않을 수 있으므로, 이 버전을 사용하더라도 취약하지 않을 수 있습니다. 하지만 로그를 남길 수 있는 모든 코드 경로와 그 입력의 출처를 자세히 이해하지 않으면 이를 확인하기 어려울 수 있습니다. 따라서 취약한 버전을 사용하는 모든 코드를 업그레이드하는 것이 좋습니다.

> CVE-2021-45046
>
> [CVE-2021-44228](https://nvd.nist.gov/vuln/detail/CVE-2021-44228)에 대한 추가 소식입니다. 2.15.0 버전의 수정은 불완전했습니다. 추가 문제가 확인되었으며 [CVE-2021-45046](https://nvd.nist.gov/vuln/detail/CVE-2021-45046)과 [CVE-2021-45105](https://nvd.nist.gov/vuln/detail/CVE-2021-45105)로 추적되고 있습니다. 이 취약점을 더 완전하게 수정하려면 가능한 경우 2.17.0으로 업데이트하세요.

### Docker Hub에서 이미지 스캔하기

2021년 12월 13일 17:00 UTC 이후에 시작된 Docker Hub 보안 스캔은 이제 Log4j 2 CVE를 올바르게 식별합니다. 이 날짜 이전의 스캔에는 현재 이 취약점의 상태가 반영되어 있지 않습니다. 취약점 보고서에서 Log4j 2 CVE의 상태를 보려면 Docker Hub에 새 이미지를 푸시하여 스캔을 시작하세요. 자세한 방법은 [Docker Hub에서 이미지 스캔하기](../docker-hub/repos/manage/vulnerability-scanning.md)를 참고하세요.

## Log4j 2 CVE의 영향을 받는 Docker 공식 이미지

*최종 업데이트: 2021년 12월*

여러 [Docker 공식 이미지](../docker-hub/image-library/trusted-content.md#docker-official-images)에 Log4j 2 CVE-2021-44228에 취약한 버전이 포함되어 있습니다. 다음 표는 취약한 버전의 Log4j 2가 포함되어 있을 수 있는 Docker 공식 이미지를 정리한 것입니다. Docker는 이 이미지의 Log4j 2를 최신 버전으로 업데이트했습니다. 이 이미지 중 일부는 다른 이유로 취약하지 않을 수 있습니다. 업스트림 웹사이트에 게시된 지침도 검토하세요.

| 저장소                                              | 패치된 버전                | 추가 문서                                                                                                |
| :------------------------------------------------------ | :----------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| [couchbase](https://hub.docker.com/_/couchbase)         | 7.0.3                          | [Couchbase 블로그](https://blog.couchbase.com/what-to-know-about-the-log4j-vulnerability-cve-2021-44228/)                 |
| [Elasticsearch](https://hub.docker.com/_/elasticsearch) | 6.8.22, 7.16.2                 | [Elasticsearch 공지](https://www.elastic.co/blog/new-elasticsearch-and-logstash-releases-upgrade-apache-log4j2) |
| [Flink](https://hub.docker.com/_/flink)                 | 1.11.6, 1.12.7, 1.13.5, 1.14.2 | [Log4j CVE에 관한 Flink의 권고](https://flink.apache.org/2021/12/10/log4j-cve.html)                                         |
| [Geonetwork](https://hub.docker.com/_/geonetwork)       | 3.10.10                        | [Geonetwork GitHub 토론](https://github.com/geonetwork/core-geonetwork/issues/6076)                               |
| [lightstreamer](https://hub.docker.com/_/lightstreamer) | 정보 대기 중                  | 정보 대기 중                                                                                                           |
| [logstash](https://hub.docker.com/_/logstash)           | 6.8.22, 7.16.2                 | [Elasticsearch 공지](https://www.elastic.co/blog/new-elasticsearch-and-logstash-releases-upgrade-apache-log4j2) |
| [neo4j](https://hub.docker.com/_/neo4j)                 | 4.4.2                          | [Neo4j 공지](https://community.neo4j.com/t/log4j-cve-mitigation-for-neo4j/48856)                                |
| [solr](https://hub.docker.com/_/solr)                   | 8.11.1                         | [Solr 보안 소식](https://solr.apache.org/security.html#apache-solr-affected-by-apache-log4j-cve-2021-44228)         |
| [sonarqube](https://hub.docker.com/_/sonarqube)         | 8.9.5, 9.2.2                   | [SonarQube 공지](https://community.sonarsource.com/t/sonarqube-sonarcloud-and-the-log4j-vulnerability/54721)    |
| [storm](https://hub.docker.com/_/storm)                 | 정보 대기 중                  | 정보 대기 중                                                                                                           |

!!! note "Note"

    일부 스캐너가 [xwiki](https://hub.docker.com/_/xwiki) 이미지를 취약한 것으로 탐지할 수 있지만, 제작자들은 API jar에 취약점이 포함되어 있지 않으므로 이 이미지가 Log4j 2 CVE에 취약하지 않다고 봅니다. [Nuxeo](https://hub.docker.com/_/nuxeo) 이미지는 사용 중단되었으며 업데이트되지 않습니다.

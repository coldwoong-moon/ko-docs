<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/faqs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP Toolkit FAQ

Docker MCP Catalog and Toolkit은 MCP 도구를 안전하게 빌드, 공유, 실행하기 위한 솔루션입니다. 이 페이지에서는 MCP Catalog and Toolkit의 보안에 관해 자주 묻는 질문에 답합니다.

### Docker는 어떤 절차를 거쳐 카탈로그에 새 MCP 서버를 추가하나요?

개발자는 [Docker MCP Registry](https://github.com/docker/mcp-registry)에 풀 리퀘스트를 제출하여 새 서버를 제안할 수 있습니다. Docker는 개발자가 필요한 기준을 충족할 수 있도록 상세한 [기여 가이드라인](https://github.com/docker/mcp-registry/blob/main/CONTRIBUTING.md)을 제공합니다.

현재 카탈로그에 있는 서버의 대부분은 Docker가 직접 빌드합니다. 각 서버에는 다음과 같은 증명(attestation)이 포함됩니다.

- 빌드 증명: 서버는 Docker Build Cloud에서 빌드됩니다.
- 소스 출처: 검증 가능한 소스 코드 출처를 제공합니다.
- 서명된 SBOM: 암호화 서명이 포함된 소프트웨어 자재 명세서(Software Bill of Materials)를 제공합니다.

!!! note "Note"

    [Docker MCP Gateway](mcp-gateway.md)에서 이미지를 사용할 때는 `docker mcp gateway run --verify-signatures` CLI 명령을 사용하여 런타임에 증명을 검증할 수 있습니다.

카탈로그에는 Docker가 빌드한 서버 외에도 GitHub, HashiCorp와 같은 신뢰할 수 있는 레지스트리에서 선별한 서버가 포함됩니다. 각 서드파티 서버는 다음을 포함한 검증 절차를 거칩니다.

- 임시 빌드 환경에서 코드를 풀하고 빌드합니다.
- 초기화와 기능을 테스트합니다.
- 도구 목록을 성공적으로 표시할 수 있는지 확인합니다.

### Docker는 어떤 경우에 MCP 서버 제출을 거부하나요?

Docker는 풀 리퀘스트 검토 중에 자동화된 테스트와 검증 절차를 통과하지 못한 MCP 서버 제출을 거부합니다. 또한 Docker 검토자는 제출물을 특정 요구 사항에 따라 평가하고, 이 기준을 충족하지 못하는 MCP 서버를 거부합니다.

### Docker는 Toolkit에 포함된 악성 MCP 서버에 대해 책임을 지나요?

Docker의 보안 조치는 현재 최선의 노력을 기울이는 수준입니다. Docker는 카탈로그의 각 서버에 대해 자동화된 테스트, 스캔, 메타데이터 추출을 구현하고 있지만, 이러한 보안 조치가 아직 모든 경우를 포괄하지는 않습니다. Docker는 보안 절차를 강화하고 테스트 범위를 확대하기 위해 적극적으로 노력하고 있습니다. 엔터프라이즈 고객은 구체적인 보안 요구 사항과 구현 세부 정보에 대해 Docker 계정 관리자에게 문의할 수 있습니다.

### MCP 서버의 자격 증명은 어떻게 관리되나요?

Docker Desktop 4.43.0 버전부터 자격 증명은 Docker Desktop VM에 안전하게 저장됩니다. 저장 방식의 구현은 플랫폼(예: macOS, WSL2)에 따라 다릅니다. 다음 CLI 명령을 사용하여 자격 증명을 관리할 수 있습니다.

- `docker mcp secret ls` - 저장된 자격 증명 목록 표시
- `docker mcp secret rm` - 특정 자격 증명 제거
- `docker mcp oauth revoke` - OAuth 기반 자격 증명 취소

Docker는 향후 Docker Desktop 버전에서 사용자가 자격 증명을 더 유연하게 관리할 수 있도록, 이러한 시크릿에 대한 플러그형 스토리지와 즉시 사용할 수 있는 추가 스토리지 제공자를 지원할 계획입니다.

### MCP 서버를 제거하면 자격 증명도 제거되나요?

아니요. MCP 서버는 로컬 Docker Desktop으로 풀한 Docker 컨테이너로 존재하므로 기술적으로 제거(uninstall)되는 것이 아닙니다. MCP 서버를 제거하면 컨테이너는 중지되지만 이미지는 시스템에 남아 있습니다. 컨테이너가 삭제되더라도 자격 증명은 직접 제거할 때까지 저장된 상태로 유지됩니다.

### 카탈로그에 원격 MCP 서버가 보이지 않는 이유는 무엇인가요?

Docker Desktop 카탈로그에 원격 MCP 서버가 표시되지 않는다면 로컬 카탈로그가 오래된 것일 수 있습니다. 원격 서버는 구름 아이콘으로 표시되며 GitHub, Notion, Linear와 같은 서비스를 포함합니다.

다음을 실행하여 카탈로그를 업데이트하세요.

```console
$ docker mcp catalog update
```

업데이트가 완료되면 Docker Desktop에서 **Catalog** 탭을 새로 고치세요.

### 프로필과 카탈로그의 차이점은 무엇인가요?

[카탈로그](catalog.md)는 사용 가능한 MCP 서버의 출처, 즉 선택할 수 있는 도구의 라이브러리입니다. [프로필](profiles.md)은 작업을 정리하기 위해 추가한 서버의 모음입니다. 카탈로그는 도서관이고, 프로필은 여러 목적에 맞게 고른 책을 꽂아 둔 개인 책장이라고 생각하면 됩니다.

### 프로필을 팀과 공유할 수 있나요?

예. `docker mcp profile push my-profile registry.example.com/profiles/my-profile:v1`을 사용하여 OCI 호환 레지스트리에 프로필을 푸시할 수 있습니다. 팀원은 `docker mcp profile pull registry.example.com/profiles/my-profile:v1`로 프로필을 풀할 수 있습니다. 보안상의 이유로 공유된 프로필에는 자격 증명이 포함되지 않으므로, 팀원은 OAuth 및 기타 자격 증명을 별도로 구성해야 합니다.

### MCP Toolkit을 사용하려면 프로필을 만들어야 하나요?

예. MCP Toolkit에서 서버를 실행하려면 프로필이 필요합니다. 프로필이 도입되기 전 버전에서 업그레이드하는 경우, 기존 서버 구성이 포함된 기본 프로필이 자동으로 생성됩니다. 서로 다른 프로젝트나 환경에 맞게 서버를 정리하기 위해 이름이 지정된 프로필을 추가로 만들 수 있습니다.

### 프로필을 전환하면 서버는 어떻게 되나요?

각 프로필에는 고유한 서버와 구성 집합이 있습니다. `--profile profile-name`으로 게이트웨이를 실행하면 클라이언트는 해당 프로필의 서버만 사용할 수 있습니다. 프로필을 지정하지 않으면 기본 프로필이 사용됩니다. 프로필을 전환하면 AI 애플리케이션이 접근할 수 있는 서버가 바뀝니다.

### 여러 프로필에서 같은 서버를 사용할 수 있나요?

예. 같은 MCP 서버를 여러 프로필에 추가할 수 있으며, 필요하면 프로필마다 다르게 구성할 수 있습니다. 이는 서로 다른 프로젝트나 환경에서 같은 서버를 다른 설정으로 사용해야 할 때 유용합니다.

## 관련 페이지

- [MCP Toolkit 시작하기](get-started.md)
- [오픈 소스 MCP Gateway](mcp-gateway.md)

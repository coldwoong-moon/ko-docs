<!-- 원문: https://docs.docker.com/sandboxes-cli/faq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes CLI FAQ

요금제, 계정, 조직 거버넌스에 관한 질문은 [Docker Sandboxes FAQ](../sandboxes/faq.md)를 참고하세요.

## Docker Sandboxes가 작동하려면 어떤 도메인을 허용해야 하나요?

호스트가 방화벽이나 프록시 뒤에 있으면 로그인, 이미지 풀, 진단을 위해 [CLI가 사용하는 도메인](install.md#network-requirements)을 허용하세요. 클라우드 CLI 작업에는 해당 목록에 있는 클라우드 API 엔드포인트도 필요합니다.

## CLI와 로컬 데몬은 어떤 텔레메트리를 수집하나요?

`sbx` CLI는 CLI 호출에 관한 기본 사용 데이터를 수집합니다.

- 실행한 명령
- 성공 또는 실패 여부
- 소요 시간
- macOS 버전 또는 Windows 버전과 빌드 번호를 포함한 호스트 운영 체제. Linux OS 버전은 수집되지 않습니다.
- 로그인되어 있고 ID를 사용할 수 있는 경우 Docker 계정 ID

CLI 사용 텔레메트리에는 프롬프트나 코드가 포함되지 않습니다.

로컬 데몬은 MCP 게이트웨이의 사용 이벤트도 수집합니다. 이러한 이벤트는 UUID로 샌드박스를 식별하며 에이전트 범주를 포함합니다. 데몬이 이벤트를 기록할 때 식별한 로그인된 Docker 계정과 이벤트를 연결할 수 있습니다. 그 외 필드는 이벤트 유형에 따라 다릅니다.

- 게이트웨이 시작 시도에는 정적 또는 동적 도구 모드, 결과, 소요 시간, 구성된 서버 수가 포함될 수 있습니다. 연결된 서버, 연결에 실패한 서버, 권한 부여를 기다리던 서버의 수도 포함될 수 있습니다.
- 클라이언트 연결에는 클라이언트 범주와 프로토콜 리비전이 포함될 수 있습니다.
- 서버 연결 시도에는 서버 유형, 전송 방식, 소스, 인증 방법, 결과, 소요 시간이 포함될 수 있습니다.
- 도구 호출, 리소스 읽기, 프롬프트 요청에는 작업, 소요 시간, 정책 거부를 포함한 결과가 포함될 수 있습니다.

게이트웨이 사용 이벤트에는 샌드박스 이름, 사용자가 정의한 서버 및 도구 이름, 원시 클라이언트 이름과 버전, 엔드포인트 URL, 리소스 URI, 명령, 헤더, 자격 증명, 도구 인수, 프롬프트 텍스트, 요청 및 응답 내용, 원시 오류 메시지가 포함되지 않습니다. 이러한 이벤트에는 `mcp-find` 같은 고정된 게이트웨이 도구 이름이 포함될 수 있습니다.

MCP 게이트웨이를 포함하여 로컬 CLI와 데몬의 사용 분석을 끄려면 [`telemetry.disabled`](configuration/settings.md#telemetrydisabled) 기본 설정을 저장하세요. CLI는 다음 호출부터 이를 사용합니다. 데몬에 설정을 적용하려면 데몬을 재시작하세요.

```console
$ sbx settings set telemetry.disabled true
$ sbx daemon restart
```

AI Governance 감사 기록은 거버넌스가 적용되는 사용자의 정책 결정과 샌드박스 세션 수명 주기 이벤트를 기록합니다. 사용 분석을 거부하더라도 감사 기록은 조직의 [감사 구성](../ai-governance/organization/audit/index.md)을 계속 따릅니다.

## 셸에서 로컬 샌드박스를 어떻게 식별할 수 있나요?

에이전트가 실행되는 셸에서 `printenv IS_SANDBOX`를 사용하여 로컬 샌드박스 런타임의 표시를 확인합니다. 샌드박스 내부에서는 값이 `1`입니다. 어떤 샌드박스에서 작업 중인지 보려면 `printenv SANDBOX_NAME`을 사용합니다.

## 샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?

로컬 샌드박스는 사용자 수준 에이전트 구성 전체를 가져오지 않습니다. `~/.claude` 같은 디렉터리 아래의 훅, 설정, 기타 파일은 호스트에 남습니다. 작업 디렉터리의 프로젝트 수준 구성은 샌드박스 내부에서 계속 사용할 수 있습니다.

공유 에이전트 스킬은 예외입니다. Git 저장소에서 스킬을 설치하려면 `sbx skills add`를 사용하고, 지원되는 호스트 디렉터리에서 스킬을 복사하려면 `sbx skills import`를 실행합니다. `sbx`는 샌드박스와 공유하는 영구 저장소에 스킬을 보관합니다. 저장소 관리, 지원되는 호스트 디렉터리, 마운트 동작, 샌드박스별 사용 해제는 [에이전트 스킬 공유하기](workflows/agent-skills.md)를 참고하세요.

프로젝트별 스킬과 기타 에이전트 구성은 프로젝트 자체에 두세요. 그러면 구성이 코드와 함께 버전 관리됩니다. 샌드박스의 에이전트는 샌드박스 외부로 심볼릭 링크를 따라갈 수 없으므로 호스트 경로에 대한 심볼릭 링크를 사용하지 마세요. [작업 공간 격리](../sandboxes/security/isolation.md#workspace-isolation)를 참고하세요.

## 에이전트에 이미지를 붙여 넣을 수 있나요?

로컬 샌드박스에서 이미지 붙여넣기는 기본적으로 꺼져 있습니다. `Ctrl+V`로 Claude Code나 Codex에 스크린샷을 붙여 넣으려면 호스트에서 [`clipboard.imagePaste`](configuration/settings.md#clipboardimagepaste)를 켭니다.

```console
$ sbx settings set clipboard.imagePaste true
```

## root로 실행할 때 어떤 스토리지 경로가 사용되나요?

Unix에서 `sbx`를 root로 실행하면 운영 체제에 root용으로 등록된 홈 디렉터리와 그 홈 아래의 기본 스토리지, 자격 증명, 데몬 엔드포인트 위치를 사용합니다. `HOME`, `XDG_CONFIG_HOME`, `XDG_STATE_HOME`, `XDG_CACHE_HOME`, `SANDBOXES_STORAGE_ROOT`, `DOCKER_SANDBOXES_API`를 포함하여 이러한 위치에 대해 상속된 재정의는 무시됩니다. 일반 사용자로 실행한 명령은 기존 경로와 환경 재정의를 유지합니다.

업그레이드하기 전에 사용자 지정 스토리지를 사용하는 이전 root 데몬을 모두 중지하세요. 사용자 지정 스토리지 데이터는 그대로 유지됩니다.

## 헤드리스 Linux에서 Docker Sandboxes를 사용할 수 있나요?

네. 헤드리스 Linux 호스트나 WSL 세션에 실행 중인 Secret Service가 없으면 CLI는 파일 시스템 권한으로 보호되는 파일을 사용합니다. 스토리지 경로와 대신 키링을 사용하는 방법은 [로컬 시크릿 저장소 찾기](configuration/credentials/local-secret-store.md)를 참고하세요.

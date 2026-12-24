<!-- 원문: https://docs.docker.com/dhi/tools/mcp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DHI MCP 서버 사용하기

Docker Hardened Images(DHI) MCP 서버는 Model Context Protocol(MCP)을 통해 DHI 카탈로그를 제공하므로, AI 어시스턴트에서 일상 언어로 직접 저장소를 조회하고, 이미지 메타데이터를 검사하고, SBOM을 가져오고, CVE를 확인할 수 있습니다.

이 MCP 서버의 특징은 다음과 같습니다.

- 원격입니다. 설치할 로컬 바이너리가 없습니다. AI 어시스턴트가 `https://dhi.io/mcp`에 직접 연결합니다.
- Claude, Cursor 등 MCP를 지원하는 모든 AI 어시스턴트와 호환됩니다.

대부분의 도구는 공개되어 있어 자격 증명이 필요하지 않습니다. 미러 관리 도구(`dhi_list_mirrors`, `dhi_create_mirror`, `dhi_remove_mirror`)에는 Docker Hub 사용자 이름과 대상 조직에 대한 소유자 권한이 있는 개인 액세스 토큰(PAT)이 필요합니다. 자격 증명은 MCP 클라이언트 구성에서 HTTP Basic 인증 헤더로 전달되며, 도구 인수로는 절대 전달되지 않습니다.

## AI 어시스턴트 연결하기

구성은 클라이언트마다 다릅니다. 사용하는 AI 어시스턴트의 탭을 선택하세요.

=== "Claude Desktop"

    Claude Desktop 구성 파일에 다음을 추가합니다.

    ```json
    {
      "mcpServers": {
        "dhi": {
          "url": "https://dhi.io/mcp"
        }
      }
    }
    ```

    구성 파일의 위치는 다음과 같습니다.

    - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
    - Windows: `%APPDATA%\Claude\claude_desktop_config.json`

=== "Cursor"

    프로젝트의 `.cursor/mcp.json`이나 전역 `~/.cursor/mcp.json`에 다음을 추가합니다.

    ```json
    {
      "mcpServers": {
        "dhi": {
          "url": "https://dhi.io/mcp"
        }
      }
    }
    ```

=== "Claude Code"

    다음 명령을 실행해 DHI MCP 서버를 추가합니다.

    ```console
    $ claude mcp add dhi --url https://dhi.io/mcp
    ```

    또는 프로젝트의 `.claude/mcp.json`에 직접 추가합니다.

    ```json
    {
      "mcpServers": {
        "dhi": {
          "url": "https://dhi.io/mcp"
        }
      }
    }
    ```

=== "Docker Agent"

    [Docker Agent](../../ai/docker-agent/index.md) YAML 구성에서 DHI MCP 서버를 원격 도구 세트로 추가합니다.

    ```yaml
    toolsets:
      - type: mcp
        remote:
          url: "https://dhi.io/mcp"
          transport_type: streamable
    ```

    예를 들어 DHI 카탈로그에 대한 질문에 답할 수 있는 에이전트를 만들려면 다음과 같이 합니다.

    ```yaml
    agents:
      root:
        model: anthropic/claude-sonnet-4-5
        description: DHI catalog assistant
        instruction: |
          Help me find and evaluate Docker Hardened Images.
          Search the DHI catalog, inspect image details, check CVEs,
          and retrieve SBOMs and attestations as needed.
        toolsets:
          - type: mcp
            remote:
              url: "https://dhi.io/mcp"
              transport_type: streamable
    ```

    다음과 같이 에이전트를 실행합니다.

    ```console
    $ docker agent run dhi-agent.yaml
    ```

## 사용할 수 있는 도구

DHI MCP 서버는 AI 어시스턴트가 질문 내용에 따라 자동으로 호출하는 도구 열 개를 제공합니다.

| 도구 | 기능 |
|------|-------------|
| `dhi_list_repositories` | 이름, 유형, 카테고리, FIPS 또는 STIG 준수 여부로 DHI 카탈로그 검색 및 필터링 |
| `dhi_get_repository` | 저장소의 전체 세부 정보 가져오기: 태그 정의, 빌드 구성, 플랫폼, 매니페스트별 취약점 수 |
| `dhi_get_tag_definition` | 단일 태그 정의의 상세 보기 가져오기 |
| `dhi_get_image_details` | 다이제스트별 세부 정보 가져오기: 태그, 플랫폼, 크기, 레이어 및 패키지 수, 심각도별 취약점 수, 증명 유형 |
| `dhi_get_image_packages` | 전체 소프트웨어 자재 명세서(SBOM) 가져오기: 패키지 이름, 버전, 유형, purl, 라이선스, 파일 위치 |
| `dhi_get_image_cves` | 심각도, CVSS 점수, 수정 버전, EPSS 점수, CISA 악용 플래그와 함께 CVE 나열. 최소 심각도나 수정 가능 여부로 필터링 |
| `dhi_get_image_attestations` | 특정 이미지 다이제스트의 SBOM, 출처 증명, 서명 및 기타 증명 나열 |
| `dhi_list_mirrors` | Docker Hub 조직의 미러링된 DHI 저장소 나열(인증 필요) |
| `dhi_create_mirror` | DHI 저장소를 Docker Hub 조직으로 미러링 시작(인증 필요) |
| `dhi_remove_mirror` | 미러 ID로 저장소 미러링 중지(인증 필요) |

## 미러 도구 인증하기

미러 도구에는 Docker Hub 사용자 이름과 대상 조직에 대한 소유자 권한이 있는 [개인 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md)이 필요하며, HTTP Basic 인증 헤더로 전달합니다. 다음과 같이 값을 생성합니다.

```console
$ printf 'USERNAME:dckr_pat_...' | base64 | tr -d '\n'
```

그런 다음 MCP 클라이언트 구성에 추가합니다.

!!! warning "Warning"

    Base64 인코딩은 암호화가 아닙니다. 구성 파일에 있는 값은 사실상 일반 텍스트 비밀번호입니다. 이 파일을 버전 관리에 커밋하거나 공유하지 마세요.

```json
{
  "mcpServers": {
    "dhi": {
      "url": "https://dhi.io/mcp",
      "headers": {
        "Authorization": "Basic <base64-value>"
      }
    }
  }
}
```

자격 증명이 없어도 읽기 전용 카탈로그 도구는 정상적으로 작동하며, 미러 도구는 인증 오류를 반환합니다.

## 도구가 반환하는 내용

각 도구는 AI 어시스턴트가 요약하고, 비교하고, 그에 따라 작업할 수 있는 구조화된 데이터를 반환합니다.

- `dhi_list_repositories`는 표시 이름, 배포판, 플랫폼, FIPS/STIG 플래그, 포함된 도구, 카테고리가 담긴 저장소 목록을 반환합니다.
- `dhi_get_repository`는 모든 태그 정의와 그 태그, 빌드 구성, 이미지 인덱스, 취약점 수가 포함된 플랫폼별 매니페스트 다이제스트를 포함한 전체 저장소 레코드를 반환합니다.
- `dhi_get_tag_definition`은 단일 태그 정의의 태그, 빌드 매개변수, 엔트리포인트, 환경 변수, 실행 사용자, 플랫폼별 매니페스트를 반환합니다.
- `dhi_get_image_details`는 이미지 플랫폼, 압축된 크기, 레이어 수, 패키지 수, 심각도별 취약점 수, 레이블, 증명 predicate 유형 목록을 반환합니다.
- `dhi_get_image_packages`는 이미지의 각 패키지를 이름, 버전, 유형(`deb`, `rpm`, `apk` 등), purl, 라이선스, 패키지가 발견된 파일 경로와 함께 반환합니다.
- `dhi_get_image_cves`는 이미지에 영향을 주는 각 CVE를 심각도, CVSS 점수 및 벡터, 영향받는 패키지, 수정 버전(있는 경우), EPSS 확률 점수, CISA가 실제로 악용되고 있는 것으로 등재했는지를 나타내는 플래그와 함께 반환합니다.
- `dhi_get_image_attestations`는 이미지 다이제스트에 첨부된 각 증명의 predicate 유형과 OCI 참조를 반환합니다.
- `dhi_list_mirrors`는 지정한 조직에 있는 각 미러의 ID, 원본 DHI 저장소, 대상 저장소, 미러링 상태를 반환합니다.
- `dhi_create_mirror`는 DHI 원본 저장소를 지정한 조직과 대상 저장소 이름으로 미러링하기 시작합니다.
- `dhi_remove_mirror`는 지정한 미러 ID의 미러링을 중지합니다. 대상 저장소를 삭제하지는 않으며 새 이미지가 동기화되는 것만 중지합니다.

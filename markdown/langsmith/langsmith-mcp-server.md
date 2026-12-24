<!-- 원문: https://docs.langchain.com/langsmith/langsmith-mcp-server | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith MCP Server

Model Context Protocol(MCP) 서버를 사용해 언어 모델이 LangSmith에서 대화 기록, 프롬프트, 실행, 데이터셋, 실험, 요금 정보를 가져오게 합니다.

!!! warning

    **사용 중단됨. 대신 [LangSmith Remote MCP](langsmith-remote-mcp.md)를 사용하세요.**

    LangSmith는 LangSmith Cloud, [BYOC](https://docs.langchain.com/langsmith/byoc) 데이터 플레인, [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted) v0.16 이상에서 OAuth로 인증하는 원격 MCP 서버를 호스팅합니다.

    Cloud 엔드포인트:

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com/mcp` |
    | GCP EU | `https://eu.api.smith.langchain.com/mcp` |
    | GCP APAC | `https://apac.api.smith.langchain.com/mcp` |
    | AWS US | `https://aws.api.smith.langchain.com/mcp` |
    | Azure US | `https://azure.api.smith.langchain.com/mcp` |

    BYOC 엔드포인트: `https://<data_plane_url>/api/mcp`. 여기서 `<data_plane_url>`은 [BYOC](https://docs.langchain.com/langsmith/byoc) 데이터 플레인의 URL입니다.

    셀프 호스팅 엔드포인트: `https://<your-langsmith-host>/api/mcp`.

    여기에는 별도 배포 없이 이 페이지에 설명된 도구가 포함되어 있습니다. 추가 도구는 설치된 릴리스에 따라 다릅니다. 사용할 수 있는 이름과 스키마는 서버의 MCP `tools/list` 응답을 확인하세요. 대화형 클라이언트는 동적 클라이언트 등록을 사용하는 OAuth 2.1로 인증하고, 프로그래밍 방식 클라이언트는 `X-Api-Key` 헤더에 LangSmith API 키를 보낼 수 있습니다.

    아래에 설명된 독립 실행형 서버는 v0.16 이전 버전의 셀프 호스팅 배포와 서버를 직접 실행하려는 사용자를 위해 계속 지원됩니다.

LangSmith MCP Server는 [LangSmith](https://smith.langchain.com)와 통합되는 [Model Context Protocol](https://modelcontextprotocol.io/introduction)(MCP) 서버입니다. MCP 호환 클라이언트(예: AI 코딩 어시스턴트)가 LangSmith 워크스페이스에서 [대화 기록](observability-concepts.md#threads), [프롬프트](manage-prompts-programmatically.md), [실행과 트레이스](observability-concepts.md#runs), [데이터셋](evaluation-concepts.md#datasets), [실험](evaluation-concepts.md#experiment), 요금 사용량을 읽을 수 있게 합니다.

## 사용 사례 예

- **대화 기록**: "'my-chatbot' 프로젝트의 'thread-123' 스레드에서 내 대화 기록을 가져와 줘"
- **프롬프트 관리**: "모든 공개 프롬프트를 가져와 줘" 또는 "'legal-case-summarizer' 프롬프트의 템플릿을 가져와 줘"
- **트레이스와 실행**: "'alpha' 프로젝트에서 최근 루트 실행 10개를 가져와 줘" 또는 "UUID로 트레이스의 모든 실행을 가져와 줘"
- **데이터셋**: "chat 타입의 데이터셋을 나열해 줘" 또는 "'customer-support-qa' 데이터셋의 예제를 읽어 줘"
- **실험**: "'my-eval-set' 데이터셋의 실험을 지연 시간 및 비용 지표와 함께 나열해 줘"
- **요금**: "2025년 9월의 요금 사용량을 가져와 줘"

!!! tip

    **코드나 Fleet에서 서버 사용하기**

    - Python 애플리케이션에서 (이 서버를 포함한) 원격 MCP 서버에 연결해 사용하려면 [MCP(Model Context Protocol)](https://docs.langchain.com/oss/python/langchain/mcp)를 참고하세요.
    - Fleet에서 이 서버에 연결해 사용하려면 [원격 MCP 서버](https://docs.langchain.com/langsmith/fleet/remote-mcp-servers)를 참고하세요.

## 빠른 시작(호스팅)

[LangSmith Remote MCP](langsmith-remote-mcp.md)를 통해 호스팅된 버전의 LangSmith MCP Server를 사용할 수 있으므로 서버를 직접 실행하지 않고도 연결할 수 있습니다.

- **URL:** `https://api.smith.langchain.com/mcp`
- **인증:** 대화형 MCP 클라이언트는 OAuth 2.1을 사용합니다. 프로그래밍 방식의 API 키 접근은 [LangSmith Remote MCP 인증](langsmith-remote-mcp.md#authentication)을 참고하세요.

**예(Cursor `mcp.json`):**

```json
{
  "mcpServers": {
    "langsmith": {
      "url": "https://api.smith.langchain.com/mcp"
    }
  }
}
```

처음 연결할 때 MCP 클라이언트가 OAuth 흐름을 완료하기 위한 브라우저 창을 엽니다.

## 사용할 수 있는 도구

### 대화와 스레드

| 도구 | 설명 |
|------|-------------|
| `get_thread_history` | 대화 스레드의 메시지 기록을 가져옵니다. 문자 기반 페이지네이션을 사용합니다. `page_number`(1부터 시작)를 전달하고, 반환된 `total_pages`를 사용해 더 많은 페이지를 요청하세요. 선택 사항: `max_chars_per_page`, `preview_chars`. |

### 프롬프트 관리

| 도구 | 설명 |
|------|-------------|
| `list_prompts` | 공개 여부(공개/비공개)와 개수 제한으로 선택적으로 필터링해 프롬프트를 나열합니다. |
| `get_prompt_by_name` | 정확한 이름으로 단일 프롬프트(세부 정보와 템플릿)를 가져옵니다. |
| `push_prompt` | 문서 전용: 프롬프트를 만들어 LangSmith에 푸시하는 방법. |

### 트레이스와 실행

| 도구 | 설명 |
|------|-------------|
| `fetch_runs` | 하나 이상의 프로젝트에서 실행(트레이스, 도구, 체인 등)을 가져옵니다. 필터(`run_type`, `error`, `is_root`), FQL(`filter`, `trace_filter`, `tree_filter`), 정렬을 지원합니다. `trace_id`가 설정되면 결과가 문자 기반으로 페이지가 나뉘고, 그렇지 않으면 최대 `limit`개까지 한 묶음으로 반환됩니다. 항상 `limit`과 `page_number`를 전달하세요. |
| `list_projects` | 이름, 데이터셋, 상세 수준으로 선택적으로 필터링해 프로젝트를 나열합니다. |

### 데이터셋과 예제

| 도구 | 설명 |
|------|-------------|
| `list_datasets` | ID, 타입, 이름, 메타데이터로 필터링해 데이터셋을 나열합니다. |
| `list_examples` | 데이터셋 ID/이름이나 예제 ID로 데이터셋의 예제를 나열합니다. 필터, 메타데이터, 분할, 선택적 `as_of` 버전을 지원합니다. |
| `read_dataset` | ID나 이름으로 데이터셋 하나를 읽습니다. |
| `read_example` | ID로 예제 하나를 읽으며 선택적으로 `as_of` 버전을 지정합니다. |
| `create_dataset` | 문서 전용: 데이터셋을 만드는 방법. |
| `update_examples` | 문서 전용: 데이터셋 예제를 업데이트하는 방법. |

### 실험과 평가

| 도구 | 설명 |
|------|-------------|
| `list_experiments` | 데이터셋의 실험(참조) 프로젝트를 나열합니다. `reference_dataset_id` 또는 `reference_dataset_name`이 필요합니다. 지표(지연 시간, 비용, 피드백)를 반환합니다. |
| `run_experiment` | 문서 전용: 실험과 평가를 실행하는 방법. |

### 요금

| 도구 | 설명 |
|------|-------------|
| `get_billing_usage` | 날짜 범위의 조직 요금 사용량(예: 트레이스 수)을 가져옵니다. 선택적으로 워크스페이스로 필터링할 수 있습니다. |

### 페이지네이션(문자 기반)

큰 페이로드를 반환하는 도구는 응답이 크기 제한을 넘지 않도록 **문자 예산 페이지네이션**을 사용합니다.

- **사용하는 도구:** `get_thread_history`와 `fetch_runs`(`trace_id`가 설정된 경우).
- **매개변수:** 요청마다 `page_number`(1부터 시작)를 보냅니다. 선택 사항: `max_chars_per_page`(기본값 25000, 최대 30000), `preview_chars`(긴 문자열을 "... (+N chars)"로 잘라냄).
- **응답:** `page_number`, `total_pages`, 페이지 페이로드가 포함됩니다. `page_number = 2`, 그다음 `3`, `total_pages`까지 다시 호출해 더 요청하세요.
- **장점:** 페이지는 항목 수가 아니라 문자 수로 만들어지며, 커서나 서버 측 상태 없이 페이지 번호만 사용합니다.

## 설치(로컬 실행)

서버를 로컬에서 실행하거나 셀프 호스팅 LangSmith 엔드포인트를 사용하려면 서버를 설치하고 MCP 클라이언트를 설정하세요.

### 사전 준비

1. [uv](https://github.com/astral-sh/uv)(Python 패키지 설치 도구)를 설치합니다.

    ```bash
    curl -LsSf https://astral.sh/uv/install.sh | sh
    ```

2. 패키지를 설치합니다.

    ```bash
    uv run pip install --upgrade langsmith-mcp-server
    ```

### MCP 클라이언트 설정

MCP 클라이언트 설정에 서버를 추가합니다. `command` 값에는 `which uvx`로 얻은 경로를 사용하세요.

**PyPI / uvx:**

```json
{
  "mcpServers": {
    "LangSmith API MCP Server": {
      "command": "/path/to/uvx",
      "args": ["langsmith-mcp-server"],
      "env": {
        "LANGSMITH_API_KEY": "your_langsmith_api_key",
        "LANGSMITH_WORKSPACE_ID": "your_workspace_id",
        "LANGSMITH_ENDPOINT": "https://api.smith.langchain.com"
      }
    }
  }
}
```

**소스에서**(먼저 [langsmith-mcp-server](https://github.com/langchain-ai/langsmith-mcp-server)를 복제):

```json
{
  "mcpServers": {
    "LangSmith API MCP Server": {
      "command": "/path/to/uv",
      "args": [
        "--directory",
        "/path/to/langsmith-mcp-server",
        "run",
        "langsmith_mcp_server/server.py"
      ],
      "env": {
        "LANGSMITH_API_KEY": "your_langsmith_api_key",
        "LANGSMITH_WORKSPACE_ID": "your_workspace_id",
        "LANGSMITH_ENDPOINT": "https://api.smith.langchain.com"
      }
    }
  }
}
```

`/path/to/uv`, `/path/to/uvx`, `/path/to/langsmith-mcp-server`를 실제 경로로 바꾸세요.

## Docker 배포(HTTP-streamable)

Docker로 서버를 HTTP 서비스로 실행해 클라이언트가 HTTP-streamable 프로토콜로 연결하게 할 수 있습니다.

1. 빌드하고 실행합니다.

    ```bash
    docker build -t langsmith-mcp-server .
    docker run -p 8000:8000 langsmith-mcp-server
    ```

    Dockerfile과 컨텍스트는 [langsmith-mcp-server](https://github.com/langchain-ai/langsmith-mcp-server) 저장소를 사용하세요.

2. `LANGSMITH-API-KEY` 헤더(및 선택적으로 `LANGSMITH-WORKSPACE-ID`, `LANGSMITH-ENDPOINT`)를 사용해 MCP 클라이언트를 `http://localhost:8000/mcp`에 연결합니다.

3. 상태를 확인합니다(인증 불필요).

    ```bash
    curl http://localhost:8000/health
    ```

Docker와 HTTP-streamable에 대한 전체 내용은 [LangSmith MCP Server 저장소](https://github.com/langchain-ai/langsmith-mcp-server)를 참고하세요.

## 배포 개요

[LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)(`smith.langchain.com`, `eu.smith.langchain.com`, `apac.smith.langchain.com`, `aws.smith.langchain.com`)에 연결하려면 **호스팅된** MCP 서버를 사용하세요. Cloud나 [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)에 연결하려면 서버를 [로컬에서](#installation-run-locally) 실행하고 `LANGSMITH_ENDPOINT`를 설정합니다. 셀프 호스팅 배포에서는 VPC 안에서 [Docker 이미지](#docker-deployment-http-streamable)로 서버를 실행할 수도 있습니다.

```mermaid
flowchart LR
  subgraph Client["MCP client"]
    C[Cursor / Claude Code / etc.]
  end

  subgraph CloudPath["Cloud"]
    H[Hosted MCP server]
    LSCloud[LangSmith Cloud]
  end

  subgraph LocalPath["Local"]
    LocalServer[Local MCP server]
  end

  subgraph SelfHostedPath["Self-hosted"]
    D[Docker MCP server]
    LSSelf[Self-hosted LangSmith]
  end

  C --> H
  H --> LSCloud
  C --> LocalServer
  LocalServer --> LSCloud
  LocalServer --> LSSelf
  C --> D
  D --> LSSelf
```

## 환경 변수

| 변수 | 필수 | 설명 |
|----------|----------|-------------|
| `LANGSMITH_API_KEY` | 예 | 인증에 사용하는 [LangSmith API 키](create-account-api-key.md). |
| `LANGSMITH_WORKSPACE_ID` | 아니요 | API 키가 여러 워크스페이스에 접근할 수 있을 때의 워크스페이스 ID. |
| `LANGSMITH_ENDPOINT` | 아니요 | API 엔드포인트 URL([셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)이나 사용자 지정 리전용). 기본값: `https://api.smith.langchain.com`. |

**호스팅된** 서버에는 같은 이름을 **헤더**로 사용하세요. `LANGSMITH-API-KEY`, `LANGSMITH-WORKSPACE-ID`, `LANGSMITH-ENDPOINT`.

## TypeScript 구현

공식 Python 서버를 커뮤니티가 유지 관리하는 TypeScript/Node.js로 이식한 버전을 사용할 수 있습니다. 실행하려면 `LANGSMITH_API_KEY=your-key npx langsmith-mcp-server`를 사용하세요.

소스와 패키지: [GitHub](https://github.com/amitrechavia/langsmith-mcp-server-js) · [npm](https://www.npmjs.com/package/langsmith-mcp-server). [amitrechavia](https://github.com/amitrechavia)가 유지 관리합니다.

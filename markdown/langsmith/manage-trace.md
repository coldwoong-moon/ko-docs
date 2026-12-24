<!-- 원문: https://docs.langchain.com/langsmith/manage-trace | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 관리하기

LangSmith의 Details 보기에서 트레이스를 공개로 공유하고 서버 로그를 봅니다.

[트레이스를 공개로 공유](#share-a-trace)하고, 트레이스 실행과 연결된 [서버 로그를 볼](#view-server-logs) 수 있습니다.

## 트레이스 공유하기

!!! warning

    **트레이스를 공개로 공유하면 링크가 있는 누구나 접근할 수 있습니다. 민감한 정보를 공유하고 있지 않은지 확인하세요.**

    [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) LangSmith 배포가 VPC 안에 있다면 공개 링크는 VPC 안에서 인증된 구성원만 접근할 수 있습니다. 보안을 강화하려면 네트워크에 접근할 수 있는 사용자만 접근할 수 있는 비공개 URL로 인스턴스를 설정하는 것이 좋습니다.

트레이스를 공개로 공유하려면 다음과 같이 합니다.

1. [UI](https://smith.langchain.com)에서 아무 트레이스나 엽니다.
1. Details 보기 위쪽의 더 보기 메뉴에서 **Share** 버튼을 클릭합니다.
1. 나타나는 대화 상자에서 공개 링크를 복사합니다.

공유된 트레이스는 LangSmith 계정이 없어도 링크가 있는 누구나 접근할 수 있습니다. 트레이스를 볼 수는 있지만 편집할 수는 없습니다.

트레이스 공유를 해제하려면 다음 방법 중 하나를 사용하세요.

1. 공유된 트레이스를 열고 Details 보기 위쪽 도구 모음에서 **Public**을 클릭한 다음 대화 상자에서 **Unshare**를 클릭합니다.
1. **Settings** > **Shared URLs**로 이동해 선택한 워크스페이스에서 공개로 공유된 모든 트레이스를 봅니다. 공유를 해제할 트레이스 옆의 **Unshare**를 클릭합니다.

## 서버 로그 보기

!!! note

    트레이스의 서버 로그 보기는 [Cloud SaaS](https://docs.langchain.com/langsmith/cloud)와 [완전 셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 배포 옵션에서만 동작합니다.

LangSmith의 실행이 생성한 트레이스를 볼 때 Details 보기에서 관련 서버 로그에 직접 접근할 수 있습니다.

Details 보기에서 오른쪽 위 **Run in Studio** 버튼 옆의 **See Logs** 버튼을 사용합니다.

이 버튼을 클릭하면 LangSmith에서 관련 배포의 서버 로그 보기로 이동합니다.

서버 로그 보기에는 다음 두 가지 로그가 모두 표시됩니다.

- **Agent Server 자체의 운영 로그**: 내부 서버 작업, API 호출, 시스템 이벤트
- **사용자 애플리케이션 로그**: 다음을 사용해 그래프에서 작성한 로그

    - Python: `logging`이나 `structlog` 라이브러리를 사용합니다.
    - JavaScript: `@langchain/langgraph-sdk/logging`에서 다시 내보낸 Winston 로거를 사용합니다.

        ```javascript
        import { getLogger } from "@langchain/langgraph-sdk/logging";

        const logger = getLogger();
        logger.info("Your log message");
        ```

Details 보기에서 이동하면 **Filters** 상자에 방금 본 트레이스의 Trace ID가 자동으로 채워지므로, 특정 트레이스 실행과 관련된 로그만 빠르게 필터링할 수 있습니다.

![배포 서버 로그 필터](../../langsmith/img/lgp-server-logs-filters.png.webp)

## 트레이스 삭제하기

만료일 전에 LangSmith에서 트레이스를 제거해야 한다면 프로젝트 전체를 삭제하거나 특정 트레이스를 삭제할 수 있습니다.

### 프로젝트 전체 삭제하기

- [LangSmith UI](https://smith.langchain.com)에서 프로젝트의 더 보기 메뉴에 있는 **Delete** 옵션을 선택합니다.
- [`delete_tracer_sessions`](https://docs.langchain.com/langsmith/smith-api/tracer-sessions/delete-tracer-session) API 엔드포인트를 사용합니다.
- LangSmith SDK의 `delete_project()`([Python](https://reference.langchain.com/python/langsmith/observability/sdk/)) 또는 `deleteProject()`([JS/TS](https://reference.langchain.com/javascript/modules/langsmith.html))를 사용합니다.

### 특정 트레이스 삭제하기:

[`delete_runs`](https://docs.langchain.com/langsmith/smith-api/run/delete-runs) API 엔드포인트를 사용해 트레이스 ID나 메타데이터 키-값 쌍으로 실행을 삭제합니다. 요청 본문은 다음을 받습니다.

- `session_id`: 삭제 범위를 특정 프로젝트로 한정합니다.
- `trace_ids`: 삭제할 트레이스 ID의 리스트입니다.
- `metadata`: 주어진 메타데이터 키-값 쌍과 일치하는 모든 실행을 삭제합니다.

코드 예제, 요청당 트레이스 1000개 한도, 삭제 일정, 메타데이터 일치 동작을 포함한 전체 API 사용법은 [규정 준수를 위한 데이터 제거](https://docs.langchain.com/langsmith/data-purging-compliance#trace-deletes)를 참고하세요.

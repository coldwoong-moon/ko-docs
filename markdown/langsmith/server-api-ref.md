<!-- 원문: https://docs.langchain.com/langsmith/server-api-ref | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server API 레퍼런스

각 Agent Server의 /docs 엔드포인트에서 제공되는 Agent Server API 레퍼런스를 살펴봅니다.

Agent Server API 레퍼런스는 각 [배포](deploy-overview.md)의 `/docs` 엔드포인트(예: `http://localhost:8124/docs`)에서 볼 수 있습니다.

사이드바의 **Agent Server API** 섹션에서 전체 API 레퍼런스를 살펴보거나 아래의 엔드포인트 그룹을 참고하세요.

- [Assistants](https://docs.langchain.com/langsmith/agent-server-api/assistants) - 그래프의 구성된 인스턴스
- [Threads](https://docs.langchain.com/langsmith/agent-server-api/threads) - 실행 그룹의 누적된 출력
- [Thread Runs](https://docs.langchain.com/langsmith/agent-server-api/thread-runs) - 스레드에서 그래프/어시스턴트 호출
- [Stateless Runs](https://docs.langchain.com/langsmith/agent-server-api/stateless-runs) - 상태를 유지하지 않는 호출
- [Crons](https://docs.langchain.com/langsmith/agent-server-api/crons) - 스케줄에 따른 주기적 실행
- [Store](https://docs.langchain.com/langsmith/agent-server-api/store) - 장기 메모리를 위한 영구 키-값 저장소
- [A2A](https://docs.langchain.com/langsmith/agent-server-api/a2a) - Agent-to-Agent Protocol 엔드포인트
- [MCP](https://docs.langchain.com/langsmith/agent-server-api/mcp) - Model Context Protocol 엔드포인트
- [System](https://docs.langchain.com/langsmith/agent-server-api/system) - 상태 점검 및 서버 정보

## 인증

LangSmith에 대한 배포에는 인증이 필요합니다. Agent Server에 보내는 각 요청에 `X-Api-Key` 헤더를 전달하세요. 헤더의 값은 Agent Server가 배포된 조직의 유효한 LangSmith API 키로 설정해야 합니다.

`curl` 명령 예시는 다음과 같습니다.

```shell
curl --request POST \
  --url http://localhost:8124/assistants/search \
  --header 'Content-Type: application/json' \
  --header 'X-Api-Key: LANGSMITH_API_KEY' \
  --data '{
  "metadata": {},
  "limit": 10,
  "offset": 0
}'
```

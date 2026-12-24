<!-- 원문: https://docs.langchain.com/langsmith/configurable-logs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 서버 로그에 HTTP 헤더 포함하기

기본적으로 [Agent Server](agent-server.md)는 개인정보 보호를 위해 서버 로그에서 HTTP 헤더를 생략합니다. 하지만 요청 ID와 상관관계 ID를 로깅하면 문제를 디버깅하고 분산 시스템 전체에서 요청을 추적하는 데 도움이 될 수 있습니다. [`langgraph.json`](application-structure.md#configuration-file) 파일의 `logging_headers` 섹션을 수정하면 모든 API 호출의 헤더를 로깅하도록 설정할 수 있습니다.

```json
{
  "$schema": "https://langgra.ph/schema.json",
  "http": {
    "logging_headers": {
      "includes": ["request-id", "x-purchase-id", "*-trace-*"],
      "excludes": ["authorization", "x-api-key", "x-organization-id", "x-user-id"]
    }
  }
}
```

`includes`와 `excludes` 목록에는 정확한 헤더 이름이나, 임의 개수의 문자와 일치하는 와일드카드 `*`를 사용한 glob 패턴을 지정할 수 있습니다(대소문자 구분 안 함). 보안을 위해 다른 패턴 유형은 지원하지 않습니다.

제외가 포함보다 우선한다는 점에 유의하세요. 예를 들어 `*-id`를 포함하고 `x-user-id`를 제외하면 `x-user-id` 헤더는 로깅되지 않습니다.

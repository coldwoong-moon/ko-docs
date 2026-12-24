<!-- 원문: https://docs.langchain.com/langsmith/fleet/auth-format | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 인증을 인식하는 도구 응답

OAuth 흐름을 시작하고 실행을 자동으로 재개하도록 도구 응답의 형식을 지정합니다.

일부 [도구](tools.md)는 사용자 인가가 필요합니다(예: Google, Slack, GitHub). LangSmith Fleet에는 도구에 인가가 필요한 시점을 감지하고, 사용자에게 명확한 안내를 표시하면서 실행을 일시 중지하는 미들웨어가 포함되어 있습니다. 사용자가 인증을 완료하면 같은 도구 호출이 자동으로 다시 시도됩니다.

## 인증을 요청하는 반환 형태

도구가 인가가 없음을 감지하면 다음 필드가 포함된 JSON 문자열을 반환합니다.

```json
{
  "auth_required": true,
  "auth_url": "https://auth.example.com/start",
  "auth_id": "opaque-tracking-id"
}
```

- `auth_required`: 인터럽트가 필요함을 알리려면 `true`로 설정합니다.
- `auth_url`: 인가를 위해 사용자를 리디렉션할 위치입니다.
- `auth_id`: 인증 세션을 추적하기 위한 선택적 상관관계 ID입니다.

Fleet은 이 응답을 감지하면 실행을 인터럽트하고, 사용자에게 인증 UI를 표시하며, 인가가 완료되면 도구 호출을 자동으로 다시 시도합니다.

사용자 지정 도구에서도 같은 인증 필요 인터럽트와 UI를 재사용하려면 도구가 같은 형태의 JSON을 반환하도록 하세요.

!!! note

    도구의 출력으로 이 JSON만 반환하세요. 추가 텍스트나 콘텐츠를 포함하지 마세요. Fleet은 응답을 파싱하여 인증 흐름을 시작합니다.

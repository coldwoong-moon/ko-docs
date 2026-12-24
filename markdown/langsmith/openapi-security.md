<!-- 원문: https://docs.langchain.com/langsmith/openapi-security | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAPI에서 API 인증 문서화하기

이 안내에서는 LangSmith API 문서의 OpenAPI 보안 스키마를 사용자 지정하는 방법을 설명합니다. 보안 스키마를 잘 문서화하면 API 사용자가 API에 인증하는 방법을 이해하는 데 도움이 되고 클라이언트 자동 생성도 가능해집니다. LangGraph의 인증 시스템에 관한 자세한 내용은 [인증과 접근 제어 개념 안내](auth.md)를 참고하세요.

!!! note

    **구현과 문서화의 차이**
    이 안내는 OpenAPI에서 보안 요구 사항을 문서화하는 방법만 다룹니다. 실제 인증 로직을 구현하려면 [사용자 지정 인증을 추가하는 방법](custom-auth.md)을 참고하세요.

이 안내는 모든 LangSmith 배포(Cloud 및 셀프 호스팅)에 적용됩니다. LangSmith를 사용하지 않고 LangGraph 오픈 소스 라이브러리만 사용하는 경우에는 적용되지 않습니다.

## 기본 스키마

기본 보안 체계는 배포 유형에 따라 다릅니다.

=== "LangSmith"

기본적으로 LangSmith는 `x-api-key` 헤더에 LangSmith API 키를 요구합니다.

```yaml
components:
  securitySchemes:
    apiKeyAuth:
      type: apiKey
      in: header
      name: x-api-key
security:
  - apiKeyAuth: []
```

LangGraph SDK 중 하나를 사용하면 환경 변수에서 이 값을 추론할 수 있습니다.

=== "Self-hosted"

기본적으로 셀프 호스팅 배포에는 보안 체계가 없습니다. 따라서 보안이 확보된 네트워크에만 배포하거나 인증과 함께 배포해야 합니다. 사용자 지정 인증을 추가하려면 [사용자 지정 인증을 추가하는 방법](custom-auth.md)을 참고하세요.

## 사용자 지정 보안 스키마

OpenAPI 문서의 보안 스키마를 사용자 지정하려면 `langgraph.json`의 `auth` 구성에 `openapi` 필드를 추가합니다. 이는 API 문서만 업데이트한다는 점을 기억하세요. [사용자 지정 인증을 추가하는 방법](custom-auth.md)에 나온 대로 해당하는 인증 로직도 구현해야 합니다.

LangSmith는 인증 엔드포인트를 제공하지 않습니다. 클라이언트 애플리케이션에서 사용자 인증을 처리하고 그 결과로 얻은 자격 증명을 LangGraph API에 전달해야 합니다.

=== "OAuth2 with Bearer Token"

    ```json
    {
      "auth": {
        "path": "./auth.py:my_auth",  // Implement auth logic here
        "openapi": {
          "securitySchemes": {
            "OAuth2": {
              "type": "oauth2",
              "flows": {
                "implicit": {
                  "authorizationUrl": "https://your-auth-server.com/oauth/authorize",
                  "scopes": {
                    "me": "Read information about the current user",
                    "threads": "Access to create and manage threads"
                  }
                }
              }
            }
          },
          "security": [
            {"OAuth2": ["me", "threads"]}
          ]
        }
      }
    }
    ```

=== "API Key"

    ```json
    {
      "auth": {
        "path": "./auth.py:my_auth",  // Implement auth logic here
        "openapi": {
          "securitySchemes": {
            "apiKeyAuth": {
              "type": "apiKey",
              "in": "header",
              "name": "X-API-Key"
            }
          },
          "security": [
            {"apiKeyAuth": []}
          ]
        }
      }
    }
    ```

## 테스트

구성을 업데이트한 뒤 다음과 같이 합니다.

1. 애플리케이션을 배포합니다
2. `/docs`를 방문해 업데이트된 OpenAPI 문서를 확인합니다
3. 인증 서버의 자격 증명으로 엔드포인트를 사용해 봅니다(먼저 인증 로직을 구현했는지 확인하세요)
